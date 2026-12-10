import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/analytics";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { pathname?: unknown };
    const pathname = typeof body.pathname === "string" ? body.pathname.slice(0, 200) : "/";
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
    const userAgent = req.headers.get("user-agent") || "";
    recordPageView({ pathname, ip, userAgent });
  } catch {
    // non-fatal analytics
  }
  return new NextResponse(null, { status: 204 });
}
