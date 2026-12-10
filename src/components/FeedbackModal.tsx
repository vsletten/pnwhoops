"use client";

import { useEffect, useState } from "react";
import { MessageSquarePlus, X, Send, CheckCircle2, AlertCircle } from "lucide-react";

const CATEGORIES = [
  "Tournament / Gym Update",
  "Missing Club / Feeder",
  "Feature Request",
  "Bug Report",
] as const;

export function FeedbackModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Tournament / Gym Update");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resetAndClose = () => {
    setSubmittedId(null);
    setError(null);
    setMessage("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (message.trim().length < 5) {
      setError("Please share at least a few words so we know what to add or fix.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message: message.trim(),
          name: name.trim(),
          contact: contact.trim(),
          website,
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit feedback. Please try again.");
      } else {
        setSubmittedId(data.id ?? 1);
      }
    } catch {
      setError("Network error while sending feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Submit Feedback"
        className="glass-panel rounded-2xl max-w-lg w-full p-5 sm:p-6 border-amber-500/35 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
              <MessageSquarePlus className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-display italic font-extrabold text-2xl text-white leading-none">
                SEND PNW HOOPS FEEDBACK
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Spot a gate fee change, missing feeder club, or new WA tournament? Let us know!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg bg-slate-800/90 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close feedback modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedId !== null ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="font-bold text-lg text-white">Thanks for helping WA hoop families!</h3>
            <p className="text-sm text-slate-300 max-w-sm mx-auto">
              Logged as <span className="text-amber-300 font-semibold">#{submittedId}</span> for review.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition cursor-pointer"
            >
              Back to PNW Hoops
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-2">Type</label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition cursor-pointer ${
                        active
                          ? "bg-amber-500/20 text-amber-300 border-amber-400/60"
                          : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="feedback-message" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">
                Details
              </label>
              <textarea
                id="feedback-message"
                rows={4}
                required
                maxLength={2500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. 'Add Puyallup Feeder Basketball tryouts' or 'Pacific Courts gate is $15 card-only this weekend...'"
                className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70 focus:ring-2 focus:ring-amber-500/20 resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="feedback-name" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                  Name <span className="text-slate-500 font-normal">(optional)</span>
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Coach or parent"
                  className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                />
              </div>
              <div>
                <label htmlFor="feedback-contact" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                  Email <span className="text-slate-500 font-normal">(optional)</span>
                </label>
                <input
                  id="feedback-contact"
                  type="text"
                  maxLength={120}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-slate-500">Includes current page URL automatically.</span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Sending..." : "Send Feedback"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
