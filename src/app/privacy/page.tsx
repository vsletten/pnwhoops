import Link from "next/link";
import { ShieldCheck, Lock, EyeOff, Trash2, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for PNW Hoops (pnwhoops.ai) — covering optional Google and Microsoft sign-in, youth privacy commitments, cookie-free analytics, and data deletion.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/" className="text-xs font-semibold text-slate-400 hover:text-amber-300 inline-flex items-center gap-1">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to PNW Hoops
      </Link>

      <section className="glass-panel court-grid rounded-2xl p-6 sm:p-8 relative overflow-hidden border-emerald-500/25">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Effective December 2026 · pnwhoops.ai
        </div>
        <h1 className="font-display italic font-extrabold text-4xl sm:text-5xl text-white leading-[0.95]">
          PRIVACY <span className="text-amber-400">POLICY</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
          PNW Hoops (<strong className="text-white">https://pnwhoops.ai</strong>) is an independent, family-built youth
          basketball directory for Washington &amp; the Pacific Northwest. We designed the site to collect as little
          personal data as possible.
        </p>
      </section>

      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            1. ZERO YOUTH PLAYER PERSONAL DATA
          </h2>
          <p>
            PNW Hoops never collects, stores, or publishes individual youth player names, rosters, ages/birthdates,
            photos, or individual player statistics. Our directory tracks public organizational data only: tournaments,
            grade brackets, gyms/venues, leagues, and clubs/feeders.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            2. OPTIONAL GOOGLE &amp; MICROSOFT SIGN-IN (MY FAMILY CLOUD SYNC)
          </h2>
          <p>
            You can browse PNW Hoops, pin tournaments, export <code>.ics</code> calendars, and share Family Sync Links
            completely anonymously without creating an account.
          </p>
          <p>
            If you optionally choose to sign in with <strong className="text-white">Google</strong> or{" "}
            <strong className="text-white">Microsoft</strong> on <code>/my-family</code> to sync your pinned
            tournaments and followed clubs across devices:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              We request only basic OpenID identity scopes (<code>openid</code>, <code>email</code>,{" "}
              <code>profile</code>) — never access to your Gmail, Drive, Calendar, or Contacts.
            </li>
            <li>
              We store only your provider user ID, display name, email address, an <code>HttpOnly</code> session cookie,
              and your saved tournament/program slugs plus anonymous grade/division/region filter presets in our
              self-hosted database.
            </li>
            <li>
              We <strong className="text-white">never sell, rent, or share</strong> your Google or Microsoft account
              information with advertisers, data brokers, or third parties.
            </li>
          </ul>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <EyeOff className="w-5 h-5 text-amber-400" />
            3. COOKIE-FREE ANALYTICS &amp; FORMS
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              <strong className="text-white">Zero ad trackers or third-party analytics:</strong> We do not load Google
              Analytics, Meta Pixel, or ad-network scripts. Aggregate pageview totals use a daily-rotated anonymous hash
              and no tracking cookies.
            </li>
            <li>
              <strong className="text-white">Voluntary submissions:</strong> If you submit a tournament, beta feedback,
              or a local sponsor inquiry, we store the fields you enter solely to review and respond to your submission.
            </li>
          </ul>
        </section>

        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display italic font-extrabold text-2xl text-white flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-rose-400" />
            4. YOUR CHOICES &amp; DATA DELETION
          </h2>
          <p>
            You can sign out at any time from{" "}
            <Link href="/my-family" className="text-amber-300 hover:underline font-semibold">
              My Family
            </Link>{" "}
            or remove any pinned items directly. To request permanent deletion of your sign-in account and synced data,
            use the <strong className="text-white">Feedback</strong> button in the top navigation bar (include the email
            address associated with your account) and we will delete it promptly.
          </p>
          <p className="text-xs text-slate-400 pt-1">
            Sister site:{" "}
            <a href="https://pnwsoccer.ai/privacy" className="text-cyan-400 hover:underline">
              PNW Soccer (pnwsoccer.ai/privacy)
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
