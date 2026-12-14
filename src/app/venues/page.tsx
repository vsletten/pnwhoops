import { Building2 } from "lucide-react";
import { getAllVenues } from "@/lib/queries";
import { VenuesDirectoryClient } from "@/components/VenuesDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Puget Sound Basketball Gyms — Interactive Map, Drive Time & Survival Guides",
  description:
    "Interactive map and know-before-you-go survival guides for Pacific Courts (Newcastle), Eastside Basketball Club (Redmond), Bellevue College, NW Sports Hub (Centralia), Mount Si HS, Auburn Riverside HS, and more WA basketball venues.",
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
            Puget Sound &amp; I-5 Multi-Court Complexes · Interactive Map
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            WASHINGTON BASKETBALL <span className="text-amber-400">GYM GUIDES</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            The &ldquo;Starfire&rdquo; equivalents of WA youth basketball — explore the interactive map, calculate drive
            times from your city, and get Saturday-morning parking reality, spectator gate fees, and nearby coffee stops
            at every anchor gym.
          </p>
        </div>
      </section>

      <VenuesDirectoryClient venues={venues} />
    </div>
  );
}
