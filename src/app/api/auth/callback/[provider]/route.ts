import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createUserSession,
  getProviderConfig,
  getPublicOrigin,
  OAUTH_TX_COOKIE,
  SESSION_COOKIE,
  upsertOAuthUser,
  type OAuthProvider,
} from "@/lib/auth";

function decodeJwtPayload(jwt?: string): Record<string, unknown> {
  if (!jwt) return {};
  const parts = jwt.split(".");
  if (parts.length < 2) return {};
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return {};
  }
}

export async function GET(req: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const origin = getPublicOrigin(req);

  if (provider !== "google" && provider !== "microsoft") {
    return NextResponse.redirect(`${origin}/my-family?auth_error=invalid_provider`);
  }

  const reqUrl = new URL(req.url);
  const code = reqUrl.searchParams.get("code");
  const state = reqUrl.searchParams.get("state");
  const oauthErr = reqUrl.searchParams.get("error");

  if (oauthErr || !code || !state) {
    return NextResponse.redirect(`${origin}/my-family?auth_error=${encodeURIComponent(oauthErr || "cancelled")}`);
  }

  const store = await cookies();
  const rawTx = store.get(OAUTH_TX_COOKIE)?.value;
  if (!rawTx) {
    return NextResponse.redirect(`${origin}/my-family?auth_error=expired_session`);
  }

  let tx: { provider?: string; state?: string; verifier?: string; next?: string };
  try {
    tx = JSON.parse(rawTx);
  } catch {
    return NextResponse.redirect(`${origin}/my-family?auth_error=invalid_state`);
  }

  if (tx.provider !== provider || !tx.state || tx.state !== state || !tx.verifier) {
    return NextResponse.redirect(`${origin}/my-family?auth_error=state_mismatch`);
  }

  const cfg = getProviderConfig(provider as OAuthProvider, origin);
  if (!cfg.clientId || !cfg.clientSecret) {
    return NextResponse.redirect(`${origin}/my-family?auth_error=provider_not_configured`);
  }

  try {
    const tokenRes = await fetch(cfg.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        code_verifier: tx.verifier,
        grant_type: "authorization_code",
        redirect_uri: cfg.redirectUri,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/my-family?auth_error=token_exchange_failed`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string; id_token?: string };
    const idClaims = decodeJwtPayload(tokenJson.id_token);

    let userInfo: Record<string, unknown> = {};
    if (tokenJson.access_token) {
      try {
        const uiRes = await fetch(cfg.userInfoUrl, {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
          signal: AbortSignal.timeout(8000),
        });
        if (uiRes.ok) userInfo = (await uiRes.json()) as Record<string, unknown>;
      } catch {
        // fallback to id_token claims
      }
    }

    const sub = String(userInfo.sub || idClaims.sub || idClaims.oid || "").trim();
    if (!sub) {
      return NextResponse.redirect(`${origin}/my-family?auth_error=missing_identity`);
    }

    const email = String(userInfo.email || idClaims.email || idClaims.preferred_username || "").trim() || null;
    const displayName = String(
      userInfo.name ||
        idClaims.name ||
        userInfo.given_name ||
        idClaims.given_name ||
        (email ? email.split("@")[0] : "PNW Family")
    ).trim();

    const user = upsertOAuthUser({ provider: provider as OAuthProvider, sub, email, displayName });
    const { rawToken, expiresAt } = createUserSession(user.id);
    const nextPath = tx.next && tx.next.startsWith("/") && !tx.next.startsWith("//") ? tx.next : "/my-family";
    const sep = nextPath.includes("?") ? "&" : "?";

    const res = NextResponse.redirect(`${origin}${nextPath}${sep}signed_in=1`);
    res.cookies.delete({ name: OAUTH_TX_COOKIE, path: "/api/auth" });
    res.cookies.set(SESSION_COOKIE, rawToken, {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/my-family?auth_error=callback_error`);
  }
}
