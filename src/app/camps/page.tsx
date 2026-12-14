import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { getAllCamps } from "@/lib/queries";
import { CampsDirectoryClient } from "@/components/CampsDirectoryClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Washington Youth Basketball Camps, School-Break Clinics & Shooting Labs",
  description:
    "Find Puget Sound & Washington Girls and Boys youth basketball camps for Winter Break, Mid-Winter Break, Spring Break, Summer, and year-round shooting/skills clinics (Grades 2nd–12th).",
  alternates: { canonical: "/camps" },
};

export default function CampsPage() {
  const camps = getAllCamps();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Washington & Puget Sound Youth Basketball Camps & Clinics",
    itemListElement: camps.slice(0, 15).map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "SportsEvent",
        name: c.name,
        sport: "Basketball",
        url: `https://pnwhoops.ai/camps#${c.slug}`,
        startDate: c.start_date,
        endDate: c.end_date,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        image: ["https://pnwhoops.ai/opengraph-image"],
        description: `${c.genders} · Grades ${c.grades} · ${c.skill_level}. ${c.summary}`,
        performer: {
          "@type": "SportsOrganization",
          name: c.host_org,
          ...(c.program_slug
            ? { url: `https://pnwhoops.ai/programs/${c.program_slug}` }
            : c.website_url
              ? { url: c.website_url }
              : {}),
        },
        organizer: {
          "@type": "Organization",
          name: c.host_org,
          ...(c.website_url ? { url: c.website_url } : {}),
        },
        location: {
          "@type": "Place",
          name: c.venue_name,
          address: {
            "@type": "PostalAddress",
            addressLocality: c.city,
            addressRegion: c.state,
            addressCountry: "US",
          },
        },
      },
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5" />
              Winter Break · Mid-Winter · Spring Break · Summer · Skills Labs
            </div>
            <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
              WA YOUTH BASKETBALL <span className="text-emerald-400">CAMPS &amp; CLINICS</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              School-break basketball camps, shooting labs, and summer academies across the Eastside, Seattle, Snohomish
              County, South King, Centralia, and Spokane — for Girls &amp; Boys from beginners moving up from rec to
              select players prepping for tryouts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/guide"
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold transition"
            >
              New to WA Hoops? 101 Matcher →
            </Link>
            <Link
              href="/tryouts"
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400/50 text-xs sm:text-sm font-semibold transition"
            >
              Tryout Windows
            </Link>
          </div>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region="Eastside" />

      <CampsDirectoryClient camps={camps} />
    </div>
  );
}
