import Link from "next/link";
import { Award, BookOpen, Calendar, CheckCircle2, Compass, ShieldCheck, Ticket, Trophy } from "lucide-react";
import { getAllCamps, getAllLeagues, getAllPrograms, getAllTournaments } from "@/lib/queries";
import { HoopsGuideMatcherClient } from "@/components/HoopsGuideMatcherClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Washington Youth Basketball 101 & Find Your Path Guide",
  description:
    "Parent-friendly guide to Washington & Puget Sound youth basketball (Girls & Boys, Grades 3rd–12th): Rec vs. High School Feeder Select (ETL/WESCO) vs. Spring AAU clubs, tryout cycles, AAU cards, and the Road to WA State Championships in Spokane.",
  alternates: { canonical: "/guide" },
};

const FAQ_ITEMS = [
  {
    q: "What is the difference between HS Feeder Select and AAU basketball in Washington?",
    a: "In Washington, grades 3–8 typically play community High School Feeder Select from November through early March (Eastside Travel League, WESCO Youth Basketball League, South End Feeder, PEAK) with players from their future high school boundary. From April through July, players transition to open-boundary Spring/Summer AAU travel clubs (Northwest Blazers, Friends of Hoop, Seattle Rotary, WA Supreme, LocalHoops, Seattle Select, ECBA).",
  },
  {
    q: "When do youth basketball tryouts happen in the Puget Sound area?",
    a: "Tryouts run on two annual cycles: September–early October for Winter High School Feeder Select teams, and January–March for Spring/Summer AAU clubs and training academies.",
  },
  {
    q: "How do teams qualify for the WA State Middle School Basketball Championships in Spokane?",
    a: "4th–8th grade Girls and Boys teams earn bids by finishing near the top of their division at designated Washington State Qualifier tournaments (December–February) hosted by operators like HoopSource, 90TEN Training, SYB/NW All Stars, Premier Hoops, or through league championships like ETL and South End Feeder.",
  },
  {
    q: "Does my child need an AAU membership card to play tournaments in Washington?",
    a: "Not always. Many Puget Sound feeder leagues (like ETL and South End Feeder) and independent tournament operators (HoopSource, 90TEN, SYB/NW All Stars, Premier Hoops) do not require an AAU card. WESCO winter league and PNW AAU-sanctioned spring/summer events do require an annual AAU youth athlete card (~$20–$22/year).",
  },
];

export default function HoopsGuidePage() {
  const tournaments = getAllTournaments();
  const programs = getAllPrograms();
  const leagues = getAllLeagues();
  const camps = getAllCamps();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Hero */}
      <section className="glass-panel court-grid rounded-2xl p-5 sm:p-7 relative overflow-hidden border-amber-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400" />
        <div className="space-y-2.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            Parent Playbook · Washington &amp; Puget Sound · Girls &amp; Boys
          </div>
          <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white tracking-tight leading-[0.95]">
            WASHINGTON YOUTH <span className="text-amber-400">BASKETBALL 101</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            New to Puget Sound select or AAU hoops? Use the interactive matcher below to see your exact local feeder
            leagues, clubs, tryout windows, and camps — plus a plain-English breakdown of how WA basketball works from
            3rd grade through High School.
          </p>
        </div>
      </section>

      {/* Interactive Matcher */}
      <HoopsGuideMatcherClient tournaments={tournaments} programs={programs} leagues={leagues} camps={camps} />

      {/* Dual-Season Calendar Explainer */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Annual Rhythm
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            THE WASHINGTON DUAL-SEASON BASKETBALL CALENDAR
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-emerald-400">Sept – Oct</div>
            <h3 className="font-bold text-base text-white">Feeder Tryouts</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              High school boundary feeder programs (ETL, WESCO, South End, PEAK) hold tryouts for Grades 3rd–8th.
              Practices start in late October/November.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/80 border border-emerald-500/25 p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-emerald-400">Nov – Early Mar</div>
            <h3 className="font-bold text-base text-white">Winter Feeder &amp; Qualifiers</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Weekend league games + 2–4 WA State Qualifier tourneys (MLK &amp; Presidents&rsquo; Day are peak weekends),
              ending with WA State in Spokane every March.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/80 border border-amber-500/25 p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-amber-400">Feb – Mar</div>
            <h3 className="font-bold text-base text-white">Spring AAU Tryouts</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Open-boundary AAU clubs and training academies form spring/summer teams right as school and feeder seasons
              wrap up.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/80 border border-cyan-500/25 p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-cyan-400">Apr – Jul</div>
            <h3 className="font-bold text-base text-white">Spring/Summer AAU &amp; Camps</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Weekend tourneys across Puget Sound &amp; Centralia, regional invites (NPI), HS NCAA Live Periods, and
              June–August summer skill camps.
            </p>
          </div>
        </div>
      </section>

      {/* Track Comparison Table */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" /> Side-by-Side Comparison
          </div>
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
            REC VS. HS FEEDER SELECT VS. AAU CLUB VS. ACADEMY
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Track</th>
                <th className="py-2.5 px-3">Best For</th>
                <th className="py-2.5 px-3">Boundaries</th>
                <th className="py-2.5 px-3">Typical Schedule</th>
                <th className="py-2.5 pl-3">AAU Card?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              <tr>
                <td className="py-3 pr-4 font-bold text-white whitespace-nowrap">Community Rec</td>
                <td className="py-3 px-3">Grades K–8 beginners, multi-sport kids, fun equal play</td>
                <td className="py-3 px-3">YMCA / Boys &amp; Girls Club / City Parks</td>
                <td className="py-3 px-3">1 practice + 1 Saturday game/wk (Winter)</td>
                <td className="py-3 pl-3 text-emerald-300 font-semibold">No</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-emerald-300 whitespace-nowrap">HS Feeder Select</td>
                <td className="py-3 px-3">Grades 3–8 ready for competitive weekend play with future HS teammates</td>
                <td className="py-3 px-3">High School attendance boundary (ETL, WESCO, South End)</td>
                <td className="py-3 px-3">2 practices/wk + weekend league + 2–5 tourneys (Nov–Mar)</td>
                <td className="py-3 pl-3">ETL/South End: No · WESCO: Yes</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-amber-300 whitespace-nowrap">Spring/Summer AAU Club</td>
                <td className="py-3 px-3">Grades 4–12 competitive players seeking travel tourneys &amp; exposure</td>
                <td className="py-3 px-3">Open — any school or city</td>
                <td className="py-3 px-3">2 practices/wk + 4–8 weekend tourneys (Apr–Jul)</td>
                <td className="py-3 pl-3">Often Yes (varies by operator)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-cyan-300 whitespace-nowrap">Training Academy</td>
                <td className="py-3 px-3">Grades 2–12 skill building (shooting, handles) or flexible local leagues</td>
                <td className="py-3 px-3">Open — drop-in, pods, camps</td>
                <td className="py-3 px-3">Year-round weekly labs &amp; school-break camps</td>
                <td className="py-3 pl-3 text-emerald-300 font-semibold">No</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Road to WA State Section */}
      <section
        id="road-to-state"
        className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border-amber-500/30 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Grades 4th–8th · March in Spokane
            </div>
            <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white">
              ROAD TO WA STATE MIDDLE SCHOOL CHAMPIONSHIPS
            </h2>
          </div>
          <Link
            href="/?tab=qualifiers"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs font-extrabold transition"
          >
            <Trophy className="w-4 h-4" /> Browse All 2026–27 State Qualifiers →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm text-slate-300">
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 1. Play a Designated Qualifier
            </div>
            <p className="text-xs leading-relaxed">
              Between December and late February, teams enter approved WA State Qualifier tournaments (HoopSource, 90TEN
              Centralia, SYB/NW All Stars, Premier Hoops, King Holiday Hoopfest, or ETL/South End Championships).
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-amber-400" /> 2. Understand School vs. Club
            </div>
            <p className="text-xs leading-relaxed">
              The Washington Middle School Basketball Championship strictly verifies school-boundary roster eligibility
              for School/Feeder divisions — confirm your roster rules with your feeder coordinator early in the winter.
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-1.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> 3. Book Spokane Early
            </div>
            <p className="text-xs leading-relaxed">
              Girls Championships run mid-March and Boys Championships run the following weekend across Spokane gyms
              (HUB Sports Center, The Podium, and local high schools). Book refundable Spokane hotels once you target
              qualifying.
            </p>
          </div>
        </div>
      </section>

      <SponsorSlot slot="hub_banner" region="Eastside" />

      {/* Parent Cheat Sheet & FAQ */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display italic font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            FREQUENTLY ASKED PARENT QUESTIONS
          </h2>
          <span className="text-xs text-slate-400 inline-flex items-center gap-1">
            <Ticket className="w-3.5 h-3.5 text-amber-400" /> Built for Puget Sound families
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
              <h3 className="font-bold text-sm text-white">{item.q}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
