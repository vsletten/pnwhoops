import { NextResponse } from "next/server";
import { recordSponsorClickBySlug } from "@/lib/analytics";
import { getPublicOrigin, isSafeHttpUrl } from "@/lib/auth";

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const target = recordSponsorClickBySlug(slug);
  if (!target || !isSafeHttpUrl(target)) {
    return NextResponse.redirect(`${getPublicOrigin()}/`, { status: 302 });
  }
  return NextResponse.redirect(target, { status: 302 });
}
