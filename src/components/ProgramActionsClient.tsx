"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Check, MapPin, Share2 } from "lucide-react";
import { getSavedProgramSlugs, toggleSavedProgram } from "@/lib/family-store";

interface ProgramActionsClientProps {
  slug: string;
  homeVenueSlug: string | null;
  homeVenueShortName: string | null;
}

export function ProgramActionsClient({
  slug,
  homeVenueSlug,
  homeVenueShortName,
}: ProgramActionsClientProps) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getSavedProgramSlugs().includes(slug));
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    return () => window.removeEventListener("pnw-hoops-family-updated", sync);
  }, [slug]);

  function handleFollow() {
    const next = toggleSavedProgram(slug);
    setSaved(next.includes(slug));
  }

  function handleShare() {
    const url = `${window.location.origin}/programs/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleFollow}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
          saved
            ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
            : "bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
        }`}
      >
        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        {saved ? "Following in My Family" : "Follow in My Family"}
      </button>

      {homeVenueSlug && homeVenueShortName && (
        <Link
          href={`/venues/${homeVenueSlug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-400/50 text-xs sm:text-sm font-semibold transition"
        >
          <MapPin className="w-4 h-4" />
          Home Gym: {homeVenueShortName}
        </Link>
      )}

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
        {copied ? "Link Copied!" : "Share Program"}
      </button>
    </div>
  );
}
