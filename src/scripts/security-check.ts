import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getPublicOrigin, isSafeHttpUrl, sanitizeRelativeNext } from "@/lib/auth";
import { _resetRateLimitBucketsForTest, checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSyncSecretConfigured, verifyBearerSecret } from "@/lib/sync-auth";
import { POST as postSync } from "@/app/api/sync/route";
import { GET as getAuthProvider } from "@/app/api/auth/[provider]/route";

function parseSemver(v: string): [number, number, number] {
  const [maj = 0, min = 0, pat = 0] = v.split(".").map((n) => parseInt(n, 10) || 0);
  return [maj, min, pat];
}

function semverGte(a: string, b: string): boolean {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i];
  }
  return true;
}

async function run() {
  const origEnv = { ...process.env };

  try {
    // 1. Fail-closed /api/sync secret validation
    assert.equal(isSyncSecretConfigured(undefined), false, "unset secret must fail closed");
    assert.equal(isSyncSecretConfigured("short123"), false, "<16 char secret must fail closed");
    assert.equal(isSyncSecretConfigured("change-me-in-prod"), false, "placeholder secret must fail closed");
    assert.equal(isSyncSecretConfigured("pnwhoops-local-cron"), false, "local-cron default must fail closed");
    assert.equal(isSyncSecretConfigured("a-strong-random-32-char-secret-ok"), true, "strong secret should pass");

    process.env.SYNC_SECRET = "change-me-in-prod";
    const res503 = await postSync(
      new Request("http://localhost:3457/api/sync", {
        method: "POST",
        headers: { Authorization: "Bearer change-me-in-prod" },
      })
    );
    assert.equal(res503.status, 503, "placeholder SYNC_SECRET must return 503");

    process.env.SYNC_SECRET = "super-secret-token-for-regression-test-2026";
    assert.equal(verifyBearerSecret("Bearer wrong-token", process.env.SYNC_SECRET), false);
    assert.equal(verifyBearerSecret(`Bearer ${process.env.SYNC_SECRET}`, process.env.SYNC_SECRET), true);

    const res401 = await postSync(
      new Request("http://localhost:3457/api/sync", {
        method: "POST",
        headers: { Authorization: "Bearer totally-wrong" },
      })
    );
    assert.equal(res401.status, 401, "invalid bearer token must return 401");
    console.log("PASS [1/4] Fail-closed /api/sync auth (503 on unset/placeholder, 401 on bad token, timingSafeEqual)");

    // 2. Lockfile postcss CVE check (>= 8.5.23 everywhere)
    const lockPath = path.join(process.cwd(), "package-lock.json");
    const lock = JSON.parse(fs.readFileSync(lockPath, "utf8")) as {
      packages?: Record<string, { version?: string }>;
    };
    const postcssEntries = Object.entries(lock.packages || {}).filter(([k]) => k.endsWith("node_modules/postcss"));
    assert.ok(postcssEntries.length > 0, "expected at least one postcss entry in package-lock.json");
    for (const [pkgPath, meta] of postcssEntries) {
      assert.ok(
        meta.version && semverGte(meta.version, "8.5.23"),
        `vulnerable postcss at ${pkgPath}: ${meta.version}`
      );
    }
    console.log(
      `PASS [2/4] Lockfile postcss audit (${postcssEntries.map(([k, v]) => `${k}@${v.version}`).join(", ")})`
    );

    // 3. Open redirect & OAuth redirect_uri poisoning
    delete process.env.PUBLIC_ORIGIN;
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    assert.equal(getPublicOrigin(), "https://pnwhoops.ai");

    process.env.PUBLIC_ORIGIN = "javascript:alert(1)";
    assert.equal(getPublicOrigin(), "https://pnwhoops.ai", "non-http PUBLIC_ORIGIN must be ignored");

    process.env.PUBLIC_ORIGIN = "https://pnwhoops.ai";
    const poisonedReq = new Request("http://127.0.0.1:3457/api/auth/google?next=//evil.example.com", {
      headers: {
        host: "evil.example.com",
        "x-forwarded-host": "evil.example.com",
        "x-forwarded-proto": "https",
      },
    });
    const authRes = await getAuthProvider(poisonedReq, { params: Promise.resolve({ provider: "google" }) });
    const loc = authRes.headers.get("location") || "";
    assert.ok(loc.startsWith("https://pnwhoops.ai/"), `expected pnwhoops.ai redirect, got: ${loc}`);
    assert.ok(!loc.includes("evil.example.com"), `redirect leaked untrusted host: ${loc}`);

    assert.equal(sanitizeRelativeNext("//evil.com/phish"), "/my-family");
    assert.equal(sanitizeRelativeNext("https://evil.com"), "/my-family");
    assert.equal(sanitizeRelativeNext("/\\evil.com"), "/my-family");
    assert.equal(sanitizeRelativeNext("/my-family?tab=1"), "/my-family?tab=1");

    assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
    assert.equal(isSafeHttpUrl("data:text/html,hi"), false);
    assert.equal(isSafeHttpUrl("//evil.com"), false);
    assert.equal(isSafeHttpUrl("https://example.com/promo"), true);
    console.log("PASS [3/4] Host-header open redirect & OAuth redirect_uri poisoning blocked");

    // 4. Rate-limit spoofing resistance + global cap
    _resetRateLimitBucketsForTest();
    delete process.env.TRUST_PROXY;
    for (let i = 1; i <= 4; i++) {
      const spoofed = new Request("http://localhost:3457/api/feedback", {
        headers: { "x-forwarded-for": `203.0.113.${i}`, "x-real-ip": `198.51.100.${i}` },
      });
      assert.equal(getClientIp(spoofed), "direct", "must ignore forwarding headers when TRUST_PROXY != 1");
      const r = checkRateLimit("test-direct", spoofed, { windowMs: 60_000, maxPerIp: 3, maxGlobal: 10 });
      assert.equal(r.allowed, i <= 3, `attempt ${i} with spoofed XFF should block on 4th`);
    }

    _resetRateLimitBucketsForTest();
    process.env.TRUST_PROXY = "1";
    // Spoofed leftmost XFF must NOT bypass rightmost proxy-appended IP
    for (let i = 1; i <= 3; i++) {
      const r = checkRateLimit(
        "test-rightmost",
        new Request("http://localhost:3457/api/feedback", {
          headers: { "x-forwarded-for": `198.51.100.${i}, 203.0.113.99` },
        }),
        { windowMs: 60_000, maxPerIp: 2, maxGlobal: 10 }
      );
      assert.equal(r.ip, "203.0.113.99", "must use rightmost XFF hop when TRUST_PROXY=1");
      assert.equal(r.allowed, i <= 2, "varying leftmost XFF hop must not bypass limit");
    }

    // Global cap blocks even across genuinely distinct IPs
    _resetRateLimitBucketsForTest();
    for (let i = 1; i <= 5; i++) {
      const r = checkRateLimit(
        "test-global",
        new Request("http://localhost:3457/api/feedback", {
          headers: { "x-real-ip": `192.0.2.${i}` },
        }),
        { windowMs: 60_000, maxPerIp: 10, maxGlobal: 4 }
      );
      assert.equal(r.allowed, i <= 4, "global sliding-window cap must trigger on 5th unique IP");
    }
    console.log("PASS [4/4] Rate-limit XFF/X-Real-IP spoofing resistance + global cap verified");
  } finally {
    for (const k of Object.keys(process.env)) {
      if (!(k in origEnv)) delete process.env[k];
    }
    Object.assign(process.env, origEnv);
  }
}

run().catch((err) => {
  console.error("SECURITY CHECK FAILED:", err);
  process.exit(1);
});
