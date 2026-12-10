"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Trophy,
  Users,
  Heart,
  Activity,
  MessageSquarePlus,
  Dribbble,
} from "lucide-react";
import {
  getSavedEventSlugs,
  getSavedProgramSlugs,
  getTotalSavedCount,
  setCloudSyncActive,
  setSavedEventSlugs,
  setSavedProgramSlugs,
} from "@/lib/family-store";
import { FeedbackModal } from "./FeedbackModal";

export function Navbar() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    const sync = () => setSavedCount(getTotalSavedCount());
    sync();
    window.addEventListener("pnw-hoops-family-updated", sync);
    window.addEventListener("storage", sync);

    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) {
          setCloudSyncActive(false);
          return;
        }
        setCloudSyncActive(true);
        const cloudEvents: string[] = Array.isArray(data.eventSlugs) ? data.eventSlugs : [];
        const cloudPrograms: string[] = Array.isArray(data.programSlugs) ? data.programSlugs : [];
        const localEvents = getSavedEventSlugs();
        const localPrograms = getSavedProgramSlugs();
        const localHasNew =
          localEvents.some((s) => !cloudEvents.includes(s)) ||
          localPrograms.some((s) => !cloudPrograms.includes(s));

        if (localHasNew) {
          setSavedEventSlugs([...cloudEvents, ...localEvents], { skipCloudPush: true });
          setSavedProgramSlugs([...cloudPrograms, ...localPrograms], { skipCloudPush: true });
          fetch("/api/user/family", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ eventSlugs: localEvents, programSlugs: localPrograms }),
          }).catch(() => {});
        } else {
          if (cloudEvents.length > 0 && cloudEvents.join(",") !== localEvents.join(",")) {
            setSavedEventSlugs(cloudEvents, { skipCloudPush: true });
          }
          if (cloudPrograms.length > 0 && cloudPrograms.join(",") !== localPrograms.join(",")) {
            setSavedProgramSlugs(cloudPrograms, { skipCloudPush: true });
          }
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("pnw-hoops-family-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const links = [
    { href: "/", label: "Tournaments", icon: CalendarDays },
    { href: "/leagues", label: "Leagues", icon: Trophy },
    { href: "/programs", label: "Clubs & Feeders", shortLabel: "Clubs", icon: Users },
    { href: "/venues", label: "Gyms", icon: MapPin },
    { href: "/my-family", label: "My Family", icon: Heart, badge: savedCount },
    { href: "/status", label: "Sync", xlLabel: "Data & Sync", icon: Activity },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070a12]/88 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 via-amber-400 to-cyan-400 p-[1.5px] shadow-lg shadow-amber-500/20">
              <div className="w-full h-full rounded-[10px] bg-[#080d18] flex items-center justify-center">
                <Dribbble className="w-5 h-5 text-amber-400 group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div className="leading-none">
              <div className="font-display italic font-extrabold text-xl tracking-wide text-white">
                PNW <span className="text-amber-400">HOOPS</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400 mt-0.5 hidden 2xl:block">
                pnwhoops.ai · Girls &amp; Boys · Grades 3–12
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {links.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 px-2 xl:px-2.5 py-2 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {"xlLabel" in item && item.xlLabel ? (
                    <>
                      <span className="hidden md:inline xl:hidden whitespace-nowrap">{item.label}</span>
                      <span className="hidden xl:inline whitespace-nowrap">{item.xlLabel}</span>
                    </>
                  ) : "shortLabel" in item && item.shortLabel ? (
                    <>
                      <span className="hidden md:inline xl:hidden whitespace-nowrap">{item.shortLabel}</span>
                      <span className="hidden xl:inline whitespace-nowrap">{item.label}</span>
                    </>
                  ) : (
                    <span className="hidden md:inline whitespace-nowrap">{item.label}</span>
                  )}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-amber-400 text-slate-950 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="ml-1 flex items-center gap-1.5 px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 hover:text-cyan-200 transition-colors cursor-pointer"
              title="Send Feedback"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">Feedback</span>
            </button>
          </nav>
        </div>
      </header>
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
