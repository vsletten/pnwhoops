import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarDays, MapPin, Radio } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The PNW Hoops page you requested could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20">
      <div className="glass-panel court-grid rounded-2xl p-7 sm:p-10 text-center space-y-5 border-amber-500/25">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
          404 · Out of Bounds
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          PAGE NOT FOUND
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg mx-auto">
          That tournament, gym, or club link may have moved between seasons. Jump straight into the live 2026–27
          Washington youth basketball hubs below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition"
          >
            <CalendarDays className="w-4 h-4" /> Tournaments
          </Link>
          <Link
            href="/this-weekend"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 font-semibold text-sm transition"
          >
            <Radio className="w-4 h-4 text-emerald-400" /> This Weekend
          </Link>
          <Link
            href="/venues"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 font-semibold text-sm transition"
          >
            <MapPin className="w-4 h-4 text-cyan-400" /> Gym Guides
          </Link>
          <Link
            href="/guide"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300 font-semibold text-sm transition"
          >
            <BookOpen className="w-4 h-4 text-amber-400" /> WA Hoops 101
          </Link>
        </div>
      </div>
    </div>
  );
}
