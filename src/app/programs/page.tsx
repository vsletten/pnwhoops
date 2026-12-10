import { Users } from "lucide-react";
import { getAllPrograms } from "@/lib/queries";
import { ProgramsDirectoryClient } from "@/components/ProgramsDirectoryClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "WA Youth Basketball Clubs, Academies & HS Feeders",
  description:
    "Verified directory of Washington Girls & Boys AAU travel clubs (NW Blazers, FOH Seattle, Seattle Rotary, WA Supreme, LocalHoops, Seattle Select), training academies, and KingCo/WESCO/South Sound HS feeder programs.",
  alternates: { canonical: "/programs" },
};

export default function ProgramsPage() {
  const programs = getAllPrograms();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            Girls &amp; Boys · Shoe Circuit · Academies · HS Feeders
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            CLUBS, ACADEMIES &amp; <span className="text-amber-400">HS FEEDERS</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Youth basketball clubs merge and rebrand often — every active WA shoe-circuit program, local academy, and
            high school feeder select club below carries a verified freshness badge, tryout window, and home gym guide.
          </p>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region="Eastside" />

      <ProgramsDirectoryClient programs={programs} />
    </div>
  );
}
