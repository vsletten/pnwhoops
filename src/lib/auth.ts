import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, type FamilyPreset } from "./db";
import { sanitizeFamilyPresets } from "./hoops-utils";

export type OAuthProvider = "google" | "microsoft";

export interface AuthUser {
  id: number;
  provider: OAuthProvider;
  email: string | null;
  displayName: string;
}

export const SESSION_COOKIE = "pnwhoops_session";
export const OAUTH_TX_COOKIE = "pnwhoops_oauth_tx";
const SESSION_TTL_DAYS = 30;

const PROD_FALLBACK_ORIGIN = "https://pnwhoops.ai";
const DEV_FALLBACK_ORIGIN = "http://localhost:3457";

/**
 * Returns the canonical public origin without ever trusting request Host or
 * X-Forwarded-* headers (preventing open redirect and OAuth redirect_uri poisoning).
 */
export function getPublicOrigin(): string {
  const configured = process.env.PUBLIC_ORIGIN?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed PUBLIC_ORIGIN and fall back to strict constant
    }
  }
  return process.env.NODE_ENV === "production" ? PROD_FALLBACK_ORIGIN : DEV_FALLBACK_ORIGIN;
}

/**
 * Strictly validates an internal post-login redirect path (relative single-slash only).
 */
export function sanitizeRelativeNext(raw: string | null | undefined, fallback = "/my-family"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /[\r\n\\]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Strictly validates an external http(s) redirect URL (used by /go/[slug] and sponsor CLI).
 */
export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getEnabledProviders(): { google: boolean; microsoft: boolean } {
  return {
    google: Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()),
    microsoft: Boolean(process.env.MICROSOFT_CLIENT_ID?.trim() && process.env.MICROSOFT_CLIENT_SECRET?.trim()),
  };
}

export function getProviderConfig(provider: OAuthProvider, origin: string) {
  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
    return {
      clientId,
      clientSecret,
      authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      userInfoUrl: "https://openidconnect.googleapis.com/v1/userinfo",
      scope: "openid email profile",
      redirectUri: `${origin}/api/auth/callback/google`,
    };
  }

  const clientId = process.env.MICROSOFT_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET?.trim() || "";
  const tenant = process.env.MICROSOFT_TENANT_ID?.trim() || "common";
  return {
    clientId,
    clientSecret,
    authUrl: `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize`,
    tokenUrl: `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
    userInfoUrl: "https://graph.microsoft.com/oidc/userinfo",
    scope: "openid email profile",
    redirectUri: `${origin}/api/auth/callback/microsoft`,
  };
}

export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function generateState(): string {
  return crypto.randomBytes(24).toString("base64url");
}

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function upsertOAuthUser(opts: {
  provider: OAuthProvider;
  sub: string;
  email: string | null;
  displayName: string;
}): AuthUser {
  const db = getDb();
  const now = new Date().toISOString();
  const cleanName = opts.displayName.trim().slice(0, 80) || (opts.email ? opts.email.split("@")[0] : "PNW Family");

  db.prepare(
    `INSERT INTO users (provider, provider_sub, email, display_name, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(provider, provider_sub) DO UPDATE SET
       email = COALESCE(excluded.email, users.email),
       display_name = excluded.display_name,
       last_login_at = excluded.last_login_at`
  ).run(opts.provider, opts.sub, opts.email, cleanName, now, now);

  const row = db
    .prepare("SELECT id, provider, email, display_name FROM users WHERE provider = ? AND provider_sub = ?")
    .get(opts.provider, opts.sub) as unknown as {
    id: number;
    provider: OAuthProvider;
    email: string | null;
    display_name: string;
  };

  return {
    id: Number(row.id),
    provider: row.provider,
    email: row.email,
    displayName: row.display_name,
  };
}

export function createUserSession(userId: number): { rawToken: string; expiresAt: Date } {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 86400_000);

  db.prepare("INSERT INTO user_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").run(
    tokenHash,
    userId,
    expiresAt.toISOString(),
    now.toISOString()
  );

  if (Math.random() < 0.1) {
    db.prepare("DELETE FROM user_sessions WHERE expires_at < ?").run(now.toISOString());
  }

  return { rawToken, expiresAt };
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT u.id, u.provider, u.email, u.display_name
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, nowIso) as unknown as
    | { id: number; provider: OAuthProvider; email: string | null; display_name: string }
    | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    provider: row.provider,
    email: row.email,
    displayName: row.display_name,
  };
}

export async function deleteCurrentSession(): Promise<void> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (!rawToken) return;
  const db = getDb();
  db.prepare("DELETE FROM user_sessions WHERE token_hash = ?").run(hashToken(rawToken));
}

export function getUserSavedFamily(userId: number): {
  eventSlugs: string[];
  programSlugs: string[];
  presets: FamilyPreset[];
} {
  const db = getDb();
  const events = db
    .prepare("SELECT tournament_slug FROM user_saved_events WHERE user_id = ? ORDER BY created_at ASC")
    .all(userId) as unknown as Array<{ tournament_slug: string }>;
  const programs = db
    .prepare("SELECT program_slug FROM user_saved_programs WHERE user_id = ? ORDER BY created_at ASC")
    .all(userId) as unknown as Array<{ program_slug: string }>;
  const presetRows = db
    .prepare(
      "SELECT preset_id, label, gender, grade, region FROM user_family_presets WHERE user_id = ? ORDER BY created_at ASC"
    )
    .all(userId) as unknown as Array<{
    preset_id: string;
    label: string;
    gender: string;
    grade: string;
    region: string;
  }>;

  return {
    eventSlugs: events.map((r) => String(r.tournament_slug)),
    programSlugs: programs.map((r) => String(r.program_slug)),
    presets: sanitizeFamilyPresets(
      presetRows.map((r) => ({
        id: r.preset_id,
        label: r.label,
        gender: r.gender,
        grade: r.grade,
        region: r.region,
      }))
    ),
  };
}

export function replaceUserSavedFamily(
  userId: number,
  eventSlugs: string[],
  programSlugs: string[],
  presets?: FamilyPreset[]
): { eventSlugs: string[]; programSlugs: string[]; presets: FamilyPreset[] } {
  const db = getDb();
  const cleanEvents = [...new Set(eventSlugs.map((s) => s.trim()).filter(Boolean))].slice(0, 60);
  const cleanPrograms = [...new Set(programSlugs.map((s) => s.trim()).filter(Boolean))].slice(0, 60);
  const now = new Date().toISOString();

  db.prepare("DELETE FROM user_saved_events WHERE user_id = ?").run(userId);
  const insE = db.prepare(
    "INSERT OR IGNORE INTO user_saved_events (user_id, tournament_slug, created_at) VALUES (?, ?, ?)"
  );
  for (const slug of cleanEvents) insE.run(userId, slug, now);

  db.prepare("DELETE FROM user_saved_programs WHERE user_id = ?").run(userId);
  const insP = db.prepare(
    "INSERT OR IGNORE INTO user_saved_programs (user_id, program_slug, created_at) VALUES (?, ?, ?)"
  );
  for (const slug of cleanPrograms) insP.run(userId, slug, now);

  if (presets !== undefined) {
    const cleanPresets = sanitizeFamilyPresets(presets);
    db.prepare("DELETE FROM user_family_presets WHERE user_id = ?").run(userId);
    const insPr = db.prepare(
      `INSERT OR IGNORE INTO user_family_presets
       (user_id, preset_id, label, gender, grade, region, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of cleanPresets) {
      insPr.run(userId, p.id, p.label, p.gender, p.grade, p.region, now);
    }
  }

  return getUserSavedFamily(userId);
}

export function mergeUserSavedFamily(
  userId: number,
  incomingEvents: string[],
  incomingPrograms: string[],
  incomingPresets?: FamilyPreset[]
): { eventSlugs: string[]; programSlugs: string[]; presets: FamilyPreset[] } {
  const cur = getUserSavedFamily(userId);
  const mergedPresets =
    incomingPresets !== undefined ? sanitizeFamilyPresets([...cur.presets, ...incomingPresets]) : undefined;
  return replaceUserSavedFamily(
    userId,
    [...cur.eventSlugs, ...incomingEvents],
    [...cur.programSlugs, ...incomingPrograms],
    mergedPresets
  );
}
