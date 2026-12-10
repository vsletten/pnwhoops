import Link from "next/link";
import { MapPin, Car, Ticket, Coffee, ArrowRight, Building2, ExternalLink } from "lucide-react";
import { getAllVenues } from "@/lib/queries";
import { googleMapsUrl } from "@/lib/venues";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Puget Sound Basketball Gyms & Multi-Court Guides",
  description:
    "Know-before-you-go guides for Pacific Courts (Newcastle), Eastside Basketball Club (Redmond), Bellevue College, NW Sports Hub (Centralia), Mount Si HS, Auburn Riverside HS, and more WA basketball venues.",
  alternates: { canonical: "/venues" },
};

export default function VenuesDirectoryPage() {
  const venues = getAllVenues();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400" />
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            Puget Sound &amp; I-5 Multi-Court Complexes
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            WASHINGTON BASKETBALL <span className="text-amber-400">GYM GUIDES</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            The &ldquo;Starfire&rdquo; equivalents of WA youth basketball — court counts, Saturday-morning parking
            reality, spectator gate fees (cash vs. card), nearby coffee &amp; lunch runs, and every tournament scheduled
            at each hub.
          </p>
        </div>
      </section>

      {/* Venue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {venues.map((v) => {
          const mapHref = googleMapsUrl(v.name, v.address, `${v.city}, ${v.state}`);
          return (
            <article
              key={v.slug}
              className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                v.is_featured ? "border-amber-500/25 hover:border-amber-400/55" : "hover:border-cyan-400/40"
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35 tabular-nums">
                      {v.court_count} Courts
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-700/80">
                      {v.region}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-cyan-300 tabular-nums">
                    {v.upcoming_tournaments} Upcoming {v.upcoming_tournaments === 1 ? "Event" : "Events"}
                  </span>
                </div>

                <div>
                  <Link href={`/venues/${v.slug}`} className="group">
                    <h2 className="font-display italic font-extrabold text-2xl text-white group-hover:text-amber-300 transition leading-tight">
                      {v.name}
                    </h2>
                  </Link>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>
                      {v.address}, {v.city}, {v.state}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <Ticket className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="line-clamp-2">{v.admission_notes}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Car className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <p className="line-clamp-2">{v.parking_notes}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Coffee className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="line-clamp-1 text-slate-400">{v.coffee_food_notes}</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/venues/${v.slug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
                >
                  Full Gym Survival Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <div className="flex items-center gap-3 text-xs">
                  {mapHref && (
                    <a href={mapHref} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline font-semibold">
                      Google Maps ↗
                    </a>
                  )}
                  {v.website_url && (
                    <a
                      href={v.website_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                    >
                      Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
