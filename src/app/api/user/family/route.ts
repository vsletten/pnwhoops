import { NextResponse } from "next/server";
import { getSessionUser, getUserSavedFamily, mergeUserSavedFamily, replaceUserSavedFamily } from "@/lib/auth";
import { sanitizeFamilyPresets } from "@/lib/hoops-utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json(getUserSavedFamily(user.id));
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  try {
    const body = (await req.json()) as { eventSlugs?: unknown; programSlugs?: unknown; presets?: unknown };
    const events = Array.isArray(body.eventSlugs) ? body.eventSlugs.map(String) : [];
    const programs = Array.isArray(body.programSlugs) ? body.programSlugs.map(String) : [];
    const presets = body.presets !== undefined ? sanitizeFamilyPresets(body.presets) : undefined;
    return NextResponse.json({ ok: true, ...replaceUserSavedFamily(user.id, events, programs, presets) });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  try {
    const body = (await req.json()) as { eventSlugs?: unknown; programSlugs?: unknown; presets?: unknown };
    const events = Array.isArray(body.eventSlugs) ? body.eventSlugs.map(String) : [];
    const programs = Array.isArray(body.programSlugs) ? body.programSlugs.map(String) : [];
    const presets = body.presets !== undefined ? sanitizeFamilyPresets(body.presets) : undefined;
    return NextResponse.json({ ok: true, ...mergeUserSavedFamily(user.id, events, programs, presets) });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
