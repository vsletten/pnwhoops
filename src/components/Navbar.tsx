"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Compass,
  Dribbble,
  GraduationCap,
  Heart,
  MapPin,
  Megaphone,
  Menu,
  MessageSquarePlus,
  Radio,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  getFamilyPresets,
  getSavedEventSlugs,
  getSavedProgramSlugs,
  getTotalSavedCount,
  setCloudSyncActive,
  setFamilyPresets,
  setSavedEventSlugs,
  setSavedProgramSlugs,
} from "@/lib/family-store";
import type { FamilyPreset } from "@/lib/db";
import { FeedbackModal } from "./FeedbackModal";

const EXPLORE_ITEMS = [
  { href: "/guide", label: "WA Hoops 101 & Matcher", desc: "New parent guide & path finder", icon: BookOpen, tone: "text-amber-300" },
  { href: "/regions", label: "Regional & City Hubs", desc: "Eastside, Seattle, WESCO, South Sound & Spokane", icon: Compass, tone: "text-cyan-300" },
  { href: "/tryouts", label: "Tryout Windows", desc: "Spring AAU & Fall HS Feeder cycles", icon: Sparkles, tone: "text-emerald-300" },
  { href: "/programs", label: "Clubs & Feeders", desc: "Verified AAU clubs, academies & feeders", icon: Users, tone: "text-emerald-300" },
  { href: "/leagues", label: "Winter Feeder Leagues", desc: "ETL, WESCO, South End & PEAK", icon: Trophy, tone: "text-amber-300" },
  { href: "/status", label: "Data & Sync", desc: "Feed freshness & traffic snapshot", icon: Activity, tone: "text-slate-300" },
  { href: "/sponsors", label: "Local Sponsors", desc: "Partner with PNW Hoops", icon: Megaphone, tone: "text-cyan-300" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setExploreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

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
        const cloudPresets: FamilyPreset[] = Array.isArray(data.presets) ? data.presets : [];
        const localEvents = getSavedEventSlugs();
        const localPrograms = getSavedProgramSlugs();
        const localPresets = getFamilyPresets();

        const cloudPresetIds = new Set(cloudPresets.map((p) => p.id));
        const localHasNew =
          localEvents.some((s) => !cloudEvents.includes(s)) ||
          localPrograms.some((s) => !cloudPrograms.includes(s)) ||
          localPresets.some((p) => !cloudPresetIds.has(p.id));

        if (localHasNew) {
          setSavedEventSlugs([...cloudEvents, ...localEvents], { skipCloudPush: true });
          setSavedProgramSlugs([...cloudPrograms, ...localPrograms], { skipCloudPush: true });
          setFamilyPresets([...cloudPresets, ...localPresets], { skipCloudPush: true });
          fetch("/api/user/family", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventSlugs: localEvents,
              programSlugs: localPrograms,
              presets: localPresets,
            }),
          }).catch(() => {});
        } else {
          if (cloudEvents.length > 0 && cloudEvents.join(",") !== localEvents.join(",")) {
            setSavedEventSlugs(cloudEvents, { skipCloudPush: true });
          }
          if (cloudPrograms.length > 0 && cloudPrograms.join(",") !== localPrograms.join(",")) {
            setSavedProgramSlugs(cloudPrograms, { skipCloudPush: true });
          }
          if (cloudPresets.length > 0 && JSON.stringify(cloudPresets) !== JSON.stringify(localPresets)) {
            setFamilyPresets(cloudPresets, { skipCloudPush: true });
          }
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener("pnw-hoops-family-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const primaryLinks = [
    { href: "/", label: "Tournaments", icon: CalendarDays },
    { href: "/this-weekend", label: "This Weekend", shortLabel: "Weekend", icon: Radio, live: true },
    { href: "/season", label: "Season Planner", shortLabel: "Planner", icon: ClipboardList },
    { href: "/camps", label: "Camps", icon: GraduationCap },
    { href: "/venues", label: "Gyms", icon: MapPin },
  ];

  const isExploreActive = EXPLORE_ITEMS.some((item) => pathname.startsWith(item.href));

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070a12]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 shrink-0">
            {primaryLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/tournaments")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${item.live ? "text-emerald-400" : ""}`} />
                  {"shortLabel" in item && item.shortLabel ? (
                    <>
                      <span className="xl:hidden">{item.shortLabel}</span>
                      <span className="hidden xl:inline">{item.label}</span>
                    </>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </Link>
              );
            })}

            {/* Explore Dropdown */}
            <div className="relative" ref={exploreRef}>
              <button
                type="button"
                onClick={() => setExploreOpen((v) => !v)}
                aria-expanded={exploreOpen}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isExploreActive || exploreOpen
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <span>Explore</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exploreOpen ? "rotate-180" : ""}`} />
              </button>

              {exploreOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0b1120] border border-slate-700/90 shadow-2xl p-2 space-y-1 z-50">
                  {EXPLORE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl transition ${
                          active
                            ? "bg-amber-500/15 border border-amber-400/35"
                            : "hover:bg-slate-800/75 border border-transparent"
                        }`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${item.tone}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white leading-tight">{item.label}</div>
                          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{item.desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/my-family"
              className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                pathname.startsWith("/my-family")
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent"
              }`}
            >
              <Heart className="w-4 h-4 shrink-0" />
              <span>My Family</span>
              {savedCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-amber-400 text-slate-950 tabular-nums">
                  {savedCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="ml-1 flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold whitespace-nowrap shrink-0 bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 hover:bg-cyan-500/25 hover:text-cyan-200 transition-colors cursor-pointer"
              title="Send Feedback"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" />
              <span>Feedback</span>
            </button>
          </nav>

          {/* Mobile Quick Controls */}
          <div className="flex lg:hidden items-center gap-1.5">
            <Link
              href="/this-weekend"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                pathname.startsWith("/this-weekend")
                  ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                  : "bg-slate-900 text-emerald-300 border-slate-700"
              }`}
            >
              <Radio className="w-3.5 h-3.5" /> Weekend
            </Link>
            <Link
              href="/my-family"
              className="relative inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200"
              aria-label="My Family"
            >
              <Heart className="w-3.5 h-3.5 text-amber-400" />
              {savedCount > 0 && (
                <span className="px-1.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950 tabular-nums">
                  {savedCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-white cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#080d19] px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {primaryLinks.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border ${
                      active
                        ? "bg-amber-500/15 text-amber-300 border-amber-400/40"
                        : "bg-slate-900/80 text-slate-200 border-slate-800"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${item.live ? "text-emerald-400" : "text-amber-400"}`} />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/my-family"
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-900/80 text-slate-200 border border-slate-800"
              >
                <Heart className="w-4 h-4 text-amber-400 shrink-0" />
                My Family {savedCount > 0 ? `(${savedCount})` : ""}
              </Link>
            </div>
            <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-1.5">
              {EXPLORE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-950/70 text-slate-300 border border-slate-800/80"
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${item.tone}`} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setFeedbackOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" /> Send Feedback or Report Correction
            </button>
          </div>
        )}
      </header>
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </>
  );
}
