import { NextResponse } from "next/server";
import { getEnabledProviders, getSessionUser, getUserSavedFamily } from "@/lib/auth";

export async function GET() {
  const providers = getEnabledProviders();
  const user = await getSessionUser();
  const saved = user ? getUserSavedFamily(user.id) : { eventSlugs: [], programSlugs: [], presets: [] };

  return NextResponse.json(
    {
      user,
      providers,
      eventSlugs: saved.eventSlugs,
      programSlugs: saved.programSlugs,
      presets: saved.presets,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
