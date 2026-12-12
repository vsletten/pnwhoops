"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

const REGIONS = [
  "Eastside (Bellevue / Redmond / Newcastle / Issaquah)",
  "Greater Seattle",
  "South King (Auburn / Renton / Kent / Maple Valley)",
  "North Sound (Snohomish / Edmonds / Everett / Shoreline)",
  "South Sound (Tacoma / Puyallup / Olympia)",
  "Centralia / I-5 Corridor (NW Sports Hub)",
  "All Puget Sound & Washington State",
];

const TIERS = [
  "Founding Dual-Sport Bundle — $149/mo (PNW Hoops + PNW Soccer)",
  "Regional Hub Presenter (Tournament & Club Pages)",
  "Anchor Gym Guide Sponsor (Pacific Courts / EBC / Bellevue College / NW Sports Hub)",
  "Winter Feeder League Presenting Partner (ETL / WESCO / South End)",
  "Custom Local Partnership",
];

export function SponsorInquiryForm() {
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [region, setRegion] = useState(REGIONS[0]);
  const [tier, setTier] = useState(TIERS[0]);
  const [notes, setNotes] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/sponsors/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          contactName,
          contactEmail,
          contactPhone,
          region,
          tier,
          notes,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send inquiry. Please try again.");
      } else {
        setSubmittedId(data.id ?? 1);
      }
    } catch {
      setError("Network error while sending inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId !== null) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center border-amber-500/35 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
        </div>
        <h3 className="font-display italic font-extrabold text-3xl text-white">INQUIRY RECEIVED!</h3>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Thanks, <strong className="text-white">{contactName}</strong>! Your local partnership inquiry for{" "}
          <strong className="text-amber-300">{businessName}</strong> is logged as #{submittedId}. We&rsquo;ll follow up
          shortly to confirm category availability and get your placement live within 3 business days.
        </p>
      </div>
    );
  }

  return (
    <form
      id="inquire"
      onSubmit={handleSubmit}
      className="glass-panel rounded-2xl p-5 sm:p-7 border-amber-500/25 space-y-4 scroll-mt-24"
    >
      <div>
        <h2 className="font-display italic font-extrabold text-3xl text-white">INQUIRE ABOUT SPONSORSHIP</h2>
        <p className="text-sm text-slate-400 mt-1">
          Founding Dual-Sport Bundle is $149/mo across pnwhoops.ai + pnwsoccer.ai — one sponsor per category,
          month-to-month, 12-month rate lock, and monthly impression + click reports.
        </p>
      </div>

      <input
        type="text"
        name="website_url"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
            Business Name *
          </label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Eastside Sports PT or Cascade Orthodontics"
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">Email *</label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="you@yourbusiness.com"
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
            Phone <span className="text-slate-500 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="(425) 555-0199"
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
            Target Region
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
            Placement Interest
          </label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
          >
            {TIERS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
          Notes <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell us about your business, target gym hubs or cities, or if you're interested in bundling PNW Hoops + PNW Soccer..."
          className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting ? "Sending..." : "Request Sponsor Info"}
        </button>
      </div>
    </form>
  );
}
