import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/analytics";
import { checkRateLimit } from "@/lib/rate-limit";

const METRICS_LIMIT = {
  windowMs: 60 * 1000,
  maxPerIp: 60,
  maxGlobal: 600,
};

export async function POST(req: Request) {
  try {
    const rl = checkRateLimit("metrics-hit", req, METRICS_LIMIT);
    if (!rl.allowed) {
      return new NextResponse(null, { status: 204 });
    }
    const body = (await req.json()) as { pathname?: unknown };
    const pathname = typeof body.pathname === "string" ? body.pathname.slice(0, 200) : "/";
    const userAgent = req.headers.get("user-agent") || "";
    recordPageView({ pathname, ip: rl.ip, userAgent });
  } catch {
    // non-fatal analytics
  }
  return new NextResponse(null, { status: 204 });
}
