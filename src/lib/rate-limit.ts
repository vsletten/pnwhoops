export interface RateLimitConfig {
  windowMs: number;
  maxPerIp: number;
  maxGlobal: number;
}

interface BucketState {
  perIp: Map<string, number[]>;
  global: number[];
}

const MAX_TRACKED_IPS = 2000;
const buckets = new Map<string, BucketState>();

function getBucket(name: string): BucketState {
  let state = buckets.get(name);
  if (!state) {
    state = { perIp: new Map(), global: [] };
    buckets.set(name, state);
  }
  return state;
}

/**
 * Extracts client IP safely. Only trusts reverse-proxy headers when TRUST_PROXY=1
 * is explicitly configured (behind hardened Caddy that strips/overwrites them).
 * Uses X-Real-IP or the rightmost X-Forwarded-For hop (never index 0).
 */
export function getClientIp(req: Request): string {
  if (process.env.TRUST_PROXY !== "1") {
    return "direct";
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) {
    return realIp;
  }

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const rightmost = parts[parts.length - 1];
    if (rightmost && rightmost.length <= 64) {
      return rightmost;
    }
  }

  return "direct";
}

/**
 * Enforces both per-IP and global sliding-window caps.
 * Returns { allowed: true, ip } or { allowed: false, ip, scope }.
 */
export function checkRateLimit(
  bucketName: string,
  req: Request,
  config: RateLimitConfig
): { allowed: boolean; ip: string; scope?: "ip" | "global" } {
  const ip = getClientIp(req);
  const now = Date.now();
  const state = getBucket(bucketName);

  // Prune global timestamps
  state.global = state.global.filter((ts) => now - ts < config.windowMs);
  if (state.global.length >= config.maxGlobal) {
    return { allowed: false, ip, scope: "global" };
  }

  // Opportunistic memory bound on per-IP map
  if (state.perIp.size > MAX_TRACKED_IPS) {
    for (const [k, hits] of state.perIp) {
      const fresh = hits.filter((ts) => now - ts < config.windowMs);
      if (fresh.length === 0) state.perIp.delete(k);
      else state.perIp.set(k, fresh);
    }
  }

  const prev = (state.perIp.get(ip) || []).filter((ts) => now - ts < config.windowMs);
  if (prev.length >= config.maxPerIp) {
    state.perIp.set(ip, prev);
    return { allowed: false, ip, scope: "ip" };
  }

  prev.push(now);
  state.perIp.set(ip, prev);
  state.global.push(now);
  return { allowed: true, ip };
}

/** Exposed for regression tests only. */
export function _resetRateLimitBucketsForTest() {
  buckets.clear();
}
