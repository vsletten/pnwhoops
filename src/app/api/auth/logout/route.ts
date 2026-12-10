import { NextResponse } from "next/server";
import { deleteCurrentSession, getPublicOrigin, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  await deleteCurrentSession();
  const origin = getPublicOrigin(req);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
