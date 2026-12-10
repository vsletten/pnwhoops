import crypto from "node:crypto";

const PLACEHOLDER_SECRETS = new Set([
  "change-me-in-prod",
  "changeme",
  "pnwhoops-local-cron",
  "pnwsoccer-local-cron",
  "secret",
  "replace-me",
  "your-secret-here",
]);

const MIN_SECRET_LENGTH = 16;

export function isSyncSecretConfigured(raw: string | undefined): raw is string {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (trimmed.length < MIN_SECRET_LENGTH) return false;
  if (PLACEHOLDER_SECRETS.has(trimmed.toLowerCase())) return false;
  return true;
}

export function verifyBearerSecret(authHeader: string | null, expectedSecret: string): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const provided = authHeader.slice("Bearer ".length).trim();
  if (!provided) return false;

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedSecret, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
