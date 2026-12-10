import { NextResponse } from "next/server";
import { recordSponsorClickBySlug } from "@/lib/analytics";

export async function GET(req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const target = recordSponsorClickBySlug(slug);
  if (!target) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.redirect(target, { status: 302 });
}
