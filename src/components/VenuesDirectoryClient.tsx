"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Car,
  Coffee,
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  Ticket,
  X,
} from "lucide-react";
import type { VenueWithCount } from "@/lib/queries";
import {
  estimateRoadDrive,
  formatDriveShort,
  haversineMiles,
  WA_CITY_PRESETS,
  type GeoPoint,
} from "@/lib/geo";
import { googleMapsUrl } from "@/lib/venues";
import { getRegionSlugByName } from "@/lib/regions";
import { InteractiveGymMap } from "./InteractiveGymMap";

interface VenuesDirectoryClientProps {
  venues: VenueWithCount[];
}

export function VenuesDirectoryClient({ venues }: VenuesDirectoryClientProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(venues[0]?.slug || "pacific-courts");
  const [cityPresetId, setCityPresetId] = useState<string>("");
  const [geoPoint, setGeoPoint] = useState<GeoPoint | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [maxMiles, setMaxMiles] = useState<number>(0); // 0 = any
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "closest">("featured");

  const regions = useMemo(() => [...new Set(venues.map((v) => v.region))].sort(), [venues]);

  const userOrigin = useMemo<{ label: string; point: GeoPoint } | null>(() => {
    if (geoPoint) return { label: "My Location", point: geoPoint };
    if (cityPresetId) {
      const found = WA_CITY_PRESETS.find((c) => c.id === cityPresetId);
      if (found) return { label: found.label, point: { lat: found.lat, lng: found.lng } };
    }
    return null;
  }, [geoPoint, cityPresetId]);

  function handleCityChange(nextId: string) {
    setGeoPoint(null);
    setGeoStatus(null);
    setCityPresetId(nextId);
    if (nextId) {
      setSortBy("closest");
    } else {
      setMaxMiles(0);
      setSortBy("featured");
    }
  }

  function handleUseMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("Browser location unavailable — pick your city from the dropdown.");
      return;
    }
    setGeoStatus("Locating (stays in browser only)...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCityPresetId("");
        setGeoPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortBy("closest");
        setGeoStatus(null);
      },
      () => {
        setGeoStatus("Location permission declined — choose your WA city instead.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  function clearOrigin() {
    setCityPresetId("");
    setGeoPoint(null);
    setGeoStatus(null);
    setMaxMiles(0);
    setSortBy("featured");
  }

  const venuesWithDistance = useMemo(() => {
    return venues
      .map((v) => {
        const straightMiles =
          userOrigin && typeof v.lat === "number" && typeof v.lng === "number"
            ? haversineMiles(userOrigin.point, { lat: v.lat, lng: v.lng })
            : null;
        const roadMiles = straightMiles !== null ? estimateRoadDrive(straightMiles).roadMiles : null;
        return { venue: v, straightMiles, roadMiles };
      })
      .filter(({ venue, roadMiles }) => {
        if (regionFilter !== "all" && venue.region !== regionFilter) return false;
        if (maxMiles > 0 && roadMiles !== null && roadMiles > maxMiles) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "closest" && a.straightMiles !== null && b.straightMiles !== null) {
          return a.straightMiles - b.straightMiles;
        }
        return 0;
      });
  }, [venues, userOrigin, regionFilter, maxMiles, sortBy]);

  return (
    <div className="space-y-6">
      {/* Interactive Map */}
      <InteractiveGymMap
        venues={venues}
        selectedSlug={selectedSlug}
        onSelectSlug={setSelectedSlug}
        userOrigin={userOrigin}
      />

      {/* Near Me & Region Filter Bar */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 flex items-center gap-2">
            <select
              aria-label="Choose your starting WA city"
              value={cityPresetId}
              onChange={(e) => handleCityChange(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="">Drive Time From: Pick Your City...</option>
              {WA_CITY_PRESETS.map((c) => (
                <option key={c.id} value={c.id}>
                  From {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 text-xs font-bold shrink-0 cursor-pointer transition"
              title="Calculate drive distances privately in your browser"
            >
              <Crosshair className="w-3.5 h-3.5" /> Near Me
            </button>
          </div>

          <select
            aria-label="Filter gyms by drive radius"
            disabled={!userOrigin}
            value={maxMiles}
            onChange={(e) => setMaxMiles(Number(e.target.value))}
            className="lg:col-span-3 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs sm:text-sm text-slate-200 disabled:opacity-45"
          >
            <option value={0}>Any Drive Distance</option>
            <option value={15}>Within ~15 miles (~20–25 min)</option>
            <option value={30}>Within ~30 miles (~35–45 min)</option>
            <option value={60}>Within ~60 miles (~1 hr)</option>
          </select>

          <select
            aria-label="Filter gyms by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="lg:col-span-3 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs sm:text-sm text-slate-200"
          >
            <option value="all">All WA Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <div className="lg:col-span-2 inline-flex items-center rounded-xl bg-slate-950 border border-slate-800 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSortBy("featured")}
              className={`flex-1 py-1.5 rounded-lg cursor-pointer transition ${
                sortBy === "featured" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              Featured
            </button>
            <button
              type="button"
              disabled={!userOrigin}
              onClick={() => setSortBy("closest")}
              className={`flex-1 py-1.5 rounded-lg cursor-pointer transition disabled:opacity-40 ${
                sortBy === "closest" ? "bg-cyan-400 text-slate-950" : "text-slate-400 hover:text-white"
              }`}
            >
              Closest
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Showing <strong className="text-white tabular-nums">{venuesWithDistance.length}</strong> multi-court WA
              basketball gyms
            </span>
            {userOrigin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-semibold">
                <Navigation className="w-3 h-3" /> Distances from {userOrigin.label}
                <button
                  type="button"
                  onClick={clearOrigin}
                  className="ml-1 text-cyan-300 hover:text-white cursor-pointer"
                  aria-label="Clear location"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
          {geoStatus ? (
            <span className="text-amber-300">{geoStatus}</span>
          ) : (
            <span className="text-[11px]">Location stays 100% in your browser — never sent to our servers.</span>
          )}
        </div>
      </section>

      {/* Venue Cards Grid */}
      {venuesWithDistance.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
          No gyms match that drive radius / region filter.{" "}
          <button
            type="button"
            onClick={() => {
              setMaxMiles(0);
              setRegionFilter("all");
            }}
            className="text-amber-400 underline font-semibold cursor-pointer"
          >
            Show all gyms
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {venuesWithDistance.map(({ venue: v, straightMiles }) => {
            const mapHref = googleMapsUrl(v.name, v.address, `${v.city}, ${v.state}`);
            const regSlug = getRegionSlugByName(v.region);
            return (
              <article
                key={v.slug}
                className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                  selectedSlug === v.slug
                    ? "border-amber-400/70"
                    : v.is_featured
                      ? "border-amber-500/25 hover:border-amber-400/55"
                      : "hover:border-cyan-400/40"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35 tabular-nums">
                        {v.court_count} Courts
                      </span>
                      {regSlug ? (
                        <Link
                          href={`/regions/${regSlug}`}
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-700/80 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                        >
                          {v.region}
                        </Link>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-700/80">
                          {v.region}
                        </span>
                      )}
                      {straightMiles !== null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 tabular-nums">
                          <Navigation className="w-3 h-3" /> {formatDriveShort(straightMiles)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-cyan-300 tabular-nums">
                      {v.upcoming_tournaments} Upcoming {v.upcoming_tournaments === 1 ? "Event" : "Events"}
                    </span>
                  </div>

                  <div>
                    <Link href={`/venues/${v.slug}`} className="group">
                      <h2 className="font-display italic font-extrabold text-2xl text-white group-hover:text-amber-300 transition leading-tight">
                        {v.name}
                      </h2>
                    </Link>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {v.address}, {v.city}, {v.state}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-start gap-2">
                      <Ticket className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">{v.admission_notes}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Car className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">{v.parking_notes}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Coffee className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-1 text-slate-400">{v.coffee_food_notes}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/venues/${v.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 text-xs font-bold transition"
                    >
                      Full Gym Guide <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlug(v.slug);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 text-xs font-semibold cursor-pointer transition"
                    >
                      Show on Map
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:underline font-semibold"
                      >
                        Google Maps ↗
                      </a>
                    )}
                    {v.website_url && (
                      <a
                        href={v.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                      >
                        Site <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
