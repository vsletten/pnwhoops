import { getWeekendSlate } from "@/lib/queries";
import { ThisWeekendClient } from "@/components/ThisWeekendClient";
import { SponsorSlot } from "@/components/SponsorSlot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "This Weekend in Washington Youth Basketball",
  description:
    "Live game-day dashboard for Washington & Puget Sound youth basketball: this weekend's Tourney Machine & Exposure brackets, winter feeder league schedules, gym parking tips, and spectator gate fees.",
  alternates: { canonical: "/this-weekend" },
};

export default function ThisWeekendPage() {
  const slate = getWeekendSlate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <ThisWeekendClient slate={slate} />
      <SponsorSlot slot="hub_banner" region="Eastside" />
    </div>
  );
}
