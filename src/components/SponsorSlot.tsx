import { ExternalLink, Sparkles } from "lucide-react";
import { getActiveSponsorForSlot, recordSponsorImpression } from "@/lib/analytics";

interface SponsorSlotProps {
  slot: "hub_banner" | "venue_strip" | "global_footer";
  region?: string | null;
}

export function SponsorSlot({ slot, region }: SponsorSlotProps) {
  const sponsor = getActiveSponsorForSlot(slot, region);
  if (!sponsor) return null;

  try {
    recordSponsorImpression(sponsor.id);
  } catch {
    // non-fatal
  }

  const label =
    slot === "venue_strip"
      ? `${region ? `${region} ` : "PNW "}Gym Partner`
      : `${region ? `${region} ` : "PNW "}Community Partner`;

  if (slot === "venue_strip") {
    return (
      <a
        href={`/go/${sponsor.slug}`}
        target="_blank"
        rel="noopener sponsored"
        className="glass-panel rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-slate-700/70 hover:border-amber-400/50 transition group"
      >
        <div className="flex items-center gap-3 min-w-0">
          {sponsor.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sponsor.logo_url}
              alt={sponsor.name}
              className="h-7 w-auto max-w-[100px] object-contain rounded bg-white/95 px-1.5 py-0.5 shrink-0"
            />
          ) : (
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold text-slate-950 shrink-0"
              style={{ backgroundColor: sponsor.accent_color || "#f59e0b" }}
            >
              {sponsor.name.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold text-slate-400">
              <span>{label}</span>
              <span>·</span>
              <span className="text-amber-300">{sponsor.name}</span>
            </div>
            <div className="text-xs text-slate-200 truncate">{sponsor.tagline}</div>
          </div>
        </div>
        <span className="text-xs font-semibold text-cyan-300 group-hover:text-cyan-200 inline-flex items-center gap-1 shrink-0">
          {sponsor.cta_label} <ExternalLink className="w-3 h-3" />
        </span>
      </a>
    );
  }

  return (
    <a
      href={`/go/${sponsor.slug}`}
      target="_blank"
      rel="noopener sponsored"
      className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-amber-500/25 hover:border-amber-400/55 transition group relative overflow-hidden"
    >
      <div className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: sponsor.accent_color || "#f59e0b" }} />
      <div className="flex items-center gap-3.5 min-w-0 pl-2">
        {sponsor.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={sponsor.logo_url}
            alt={sponsor.name}
            className="h-11 w-auto max-w-[140px] object-contain rounded-xl bg-white/95 px-2.5 py-1.5 shrink-0 shadow"
          />
        ) : (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-extrabold text-lg text-slate-950 shrink-0"
            style={{ backgroundColor: sponsor.accent_color || "#f59e0b" }}
          >
            {sponsor.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-amber-400">
            <Sparkles className="w-3 h-3" />
            {label}
          </div>
          <div className="font-bold text-base text-white group-hover:text-amber-300 transition truncate">
            {sponsor.name}
          </div>
          <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{sponsor.tagline}</p>
        </div>
      </div>
      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold group-hover:bg-amber-400 group-hover:text-slate-950 transition shrink-0">
        {sponsor.cta_label} <ExternalLink className="w-3.5 h-3.5" />
      </span>
    </a>
  );
}
