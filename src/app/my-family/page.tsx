import { Heart } from "lucide-react";
import { getAllCamps, getAllPrograms, getAllTournaments } from "@/lib/queries";
import { MyFamilyClient } from "@/components/MyFamilyClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Family Basketball Schedule & Live Calendar Feeds",
  description:
    "Save anonymous household grade/region presets, pin Girls & Boys tournaments and clubs, and subscribe to live auto-updating webcal:// feeds or export .ics files with optional Google/Microsoft cloud sync.",
  alternates: { canonical: "/my-family" },
};

export default function MyFamilyPage() {
  const tournaments = getAllTournaments();
  const programs = getAllPrograms();
  const camps = getAllCamps();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5" />
            Multi-Kid Household Presets &amp; Live Calendar Subscriptions
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            MY FAMILY <span className="text-amber-400">HOOPS HUB</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Save your household&rsquo;s grade &amp; region filters (zero player names), pin upcoming tournaments, and
            subscribe directly in Apple Calendar or Google Calendar via live <code>webcal://</code> feeds — or copy a
            Sync Link for another parent&rsquo;s phone.
          </p>
        </div>
      </section>

      <MyFamilyClient tournaments={tournaments} programs={programs} camps={camps} />
    </div>
  );
}
