"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, CalendarPlus, Check, ClipboardList, Share2 } from "lucide-react";
import { getSavedEventSlugs, toggleSavedEvent } from "@/lib/family-store";

interface TournamentActionsClientProps {
  slug: string;
}

export function TournamentActionsClient({ slug }: TournamentActionsClientProps) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getSavedEventSlugs().includes(slug));
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, [slug]);

  function handlePin() {
    const next = toggleSavedEvent(slug);
    setSaved(next.includes(slug));
  }

  function handleShare() {
    const url = `${window.location.origin}/tournaments/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handlePin}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
          saved
            ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
            : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
        }`}
      >
        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        {saved ? "Pinned in My Family" : "Pin to My Family"}
      </button>

      <a
        href={`/api/calendar/tournament/${slug}.ics`}
        download={`${slug}.ics`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs sm:text-sm font-semibold transition"
      >
        <CalendarPlus className="w-4 h-4" />
        Add to Calendar (.ics)
      </a>

      <Link
        href={`/season?events=${encodeURIComponent(slug)}&edit=1`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300 text-xs sm:text-sm font-semibold transition"
      >
        <ClipboardList className="w-4 h-4 text-amber-400" />
        Add to Season Plan
      </Link>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
        {copied ? "Link Copied!" : "Share Page"}
      </button>
    </div>
  );
}
