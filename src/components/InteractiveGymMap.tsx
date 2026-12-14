"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Car, Coffee, Compass, MapPin, Navigation, Ticket } from "lucide-react";
import type { VenueWithCount } from "@/lib/queries";
import { formatDriveShort, haversineMiles, type GeoPoint } from "@/lib/geo";
import { googleMapsUrl } from "@/lib/venues";

interface InteractiveGymMapProps {
  venues: VenueWithCount[];
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  userOrigin: { label: string; point: GeoPoint } | null;
}

const PUGET_BOUNDS = { minLat: 46.58, maxLat: 48.08, minLng: -123.22, maxLng: -121.62 };
const WA_BOUNDS = { minLat: 45.55, maxLat: 48.95, minLng: -124.45, maxLng: -116.75 };

function projectPoint(pt: GeoPoint, mode: "puget" | "wa", width: number, height: number): { x: number; y: number } {
  const b = mode === "puget" ? PUGET_BOUNDS : WA_BOUNDS;
  const padX = 36;
  const padY = 28;
  const x = padX + ((pt.lng - b.minLng) / (b.maxLng - b.minLng)) * (width - padX * 2);
  const y = padY + ((b.maxLat - pt.lat) / (b.maxLat - b.minLat)) * (height - padY * 2);
  return { x, y };
}

function isInBounds(pt: GeoPoint, mode: "puget" | "wa"): boolean {
  const b = mode === "puget" ? PUGET_BOUNDS : WA_BOUNDS;
  return pt.lat >= b.minLat && pt.lat <= b.maxLat && pt.lng >= b.minLng && pt.lng <= b.maxLng;
}

const PUGET_LANDMARKS = [
  { name: "Snohomish", lat: 47.92, lng: -122.09, dx: -44, dy: 4 },
  { name: "Seattle", lat: 47.61, lng: -122.36, dx: -26, dy: 3 },
  { name: "Tacoma", lat: 47.25, lng: -122.46, dx: -28, dy: 4 },
  { name: "Olympia", lat: 47.04, lng: -122.91, dx: -6, dy: -8 },
  { name: "Centralia", lat: 46.72, lng: -122.96, dx: 42, dy: 4 },
];

const WA_LANDMARKS = [
  { name: "Puget Sound", lat: 47.58, lng: -122.35, dx: -48, dy: -8 },
  { name: "Centralia", lat: 46.72, lng: -122.96, dx: 42, dy: 4 },
  { name: "Yakima", lat: 46.6, lng: -120.5, dx: 0, dy: 0 },
  { name: "Spokane", lat: 47.66, lng: -117.42, dx: -36, dy: 18 },
];

// Stylized highway polylines (lat, lng)
const I5_POINTS: GeoPoint[] = [
  { lat: 48.02, lng: -122.2 },
  { lat: 47.82, lng: -122.28 },
  { lat: 47.61, lng: -122.33 },
  { lat: 47.44, lng: -122.28 },
  { lat: 47.25, lng: -122.43 },
  { lat: 47.04, lng: -122.88 },
  { lat: 46.72, lng: -122.96 },
];

const I90_POINTS: GeoPoint[] = [
  { lat: 47.59, lng: -122.33 },
  { lat: 47.58, lng: -122.16 },
  { lat: 47.53, lng: -122.03 },
  { lat: 47.51, lng: -121.82 },
  { lat: 47.42, lng: -121.41 },
  { lat: 47.0, lng: -120.54 },
  { lat: 47.12, lng: -119.28 },
  { lat: 47.65, lng: -117.42 },
];

const I405_POINTS: GeoPoint[] = [
  { lat: 47.82, lng: -122.27 },
  { lat: 47.76, lng: -122.19 },
  { lat: 47.62, lng: -122.19 },
  { lat: 47.48, lng: -122.2 },
  { lat: 47.46, lng: -122.27 },
];

export function InteractiveGymMap({
  venues,
  selectedSlug,
  onSelectSlug,
  userOrigin,
}: InteractiveGymMapProps) {
  const [viewMode, setViewMode] = useState<"puget" | "wa">("puget");
  const W = 640;
  const H = 370;

  const selectedVenue = useMemo(
    () => venues.find((v) => v.slug === selectedSlug) || venues[0] || null,
    [venues, selectedSlug]
  );

  // If user selects Spokane while in Puget view, auto-switch to WA view so pin is visible
  const effectiveMode =
    selectedVenue && selectedVenue.lat && selectedVenue.lng && !isInBounds({ lat: selectedVenue.lat, lng: selectedVenue.lng }, viewMode)
      ? "wa"
      : viewMode;

  const plottedVenues = useMemo(() => {
    const raw = venues
      .filter((v) => typeof v.lat === "number" && typeof v.lng === "number")
      .map((v) => {
        const pt = { lat: v.lat as number, lng: v.lng as number };
        const visible = isInBounds(pt, effectiveMode);
        const pos = projectPoint(pt, effectiveMode, W, H);
        return { venue: v, pt, visible, x: pos.x, y: pos.y };
      });

    // Gentle visual de-cluttering so tight Eastside gyms never stack directly on top of one another
    const adjusted = raw.map((item) => ({ ...item }));
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < adjusted.length; i++) {
        if (!adjusted[i].visible) continue;
        for (let j = i + 1; j < adjusted.length; j++) {
          if (!adjusted[j].visible) continue;
          const dx = adjusted[j].x - adjusted[i].x;
          const dy = adjusted[j].y - adjusted[i].y;
          const dist = Math.hypot(dx, dy);
          const minSep = 25;
          if (dist < minSep) {
            const angle = dist > 0.01 ? Math.atan2(dy, dx) : (i * 1.1 + j) % (Math.PI * 2);
            const push = (minSep - dist) / 2 + 1;
            adjusted[i].x -= Math.cos(angle) * push;
            adjusted[i].y -= Math.sin(angle) * push;
            adjusted[j].x += Math.cos(angle) * push;
            adjusted[j].y += Math.sin(angle) * push;
          }
        }
      }
    }
    return adjusted;
  }, [venues, effectiveMode]);

  const userPlot = useMemo(() => {
    if (!userOrigin || !isInBounds(userOrigin.point, effectiveMode)) return null;
    return projectPoint(userOrigin.point, effectiveMode, W, H);
  }, [userOrigin, effectiveMode]);

  const selectedPlot = useMemo(
    () => plottedVenues.find((p) => p.venue.slug === selectedVenue?.slug) || null,
    [plottedVenues, selectedVenue]
  );

  const selectedDrive = useMemo(() => {
    if (!userOrigin || !selectedVenue?.lat || !selectedVenue?.lng) return null;
    const mi = haversineMiles(userOrigin.point, { lat: selectedVenue.lat, lng: selectedVenue.lng });
    return formatDriveShort(mi);
  }, [userOrigin, selectedVenue]);

  const toPolyline = (pts: GeoPoint[]) =>
    pts
      .filter((p) => isInBounds(p, effectiveMode))
      .map((p) => {
        const pr = projectPoint(p, effectiveMode, W, H);
        return `${pr.x.toFixed(1)},${pr.y.toFixed(1)}`;
      })
      .join(" ");

  const mapHref = selectedVenue
    ? googleMapsUrl(selectedVenue.name, selectedVenue.address, `${selectedVenue.city}, ${selectedVenue.state}`)
    : null;

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4 border-cyan-500/25">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" /> Interactive Court Map · Click Any Gym Pin
          </div>
          <h2 className="font-display italic font-extrabold text-2xl text-white">
            PUGET SOUND &amp; WASHINGTON GYM MAP
          </h2>
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-950 border border-slate-800 p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("puget")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              effectiveMode === "puget" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            Puget Sound &amp; I-5
          </button>
          <button
            type="button"
            onClick={() => setViewMode("wa")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              effectiveMode === "wa" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
            }`}
          >
            All WA (incl. Spokane)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* SVG Map Canvas */}
        <div className="lg:col-span-7 rounded-2xl bg-[#060b16] border border-slate-800/90 relative overflow-hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Interactive map of Washington youth basketball gyms"
          >
            <defs>
              <radialGradient id="pugetWater" cx="30%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#0e7490" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#060b16" stopOpacity="0" />
              </radialGradient>
              <pattern id="mapGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e293b" strokeWidth="0.6" strokeOpacity="0.45" />
              </pattern>
            </defs>

            <rect width={W} height={H} fill="#060b16" />
            <rect width={W} height={H} fill="url(#mapGrid)" />
            <rect width={W} height={H} fill="url(#pugetWater)" />

            {/* Stylized Puget Sound water channel (Puget view) */}
            {effectiveMode === "puget" && (
              <>
                <path
                  d="M 190 0 C 215 65, 225 110, 215 160 C 205 205, 195 235, 155 268 C 120 295, 85 280, 75 230 C 68 180, 115 100, 125 0 Z"
                  fill="#082f49"
                  fillOpacity="0.42"
                  stroke="#0ea5e9"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                />
                {/* Lake Washington hint */}
                <path
                  d="M 365 92 C 378 112, 376 150, 368 175 C 360 175, 355 142, 358 106 Z"
                  fill="#082f49"
                  fillOpacity="0.55"
                  stroke="#38bdf8"
                  strokeOpacity="0.22"
                  strokeWidth="0.8"
                />
              </>
            )}

            {/* Highway Corridors */}
            <polyline
              points={toPolyline(I5_POINTS)}
              fill="none"
              stroke="#334155"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={toPolyline(I90_POINTS)}
              fill="none"
              stroke="#334155"
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {effectiveMode === "puget" && (
              <polyline
                points={toPolyline(I405_POINTS)}
                fill="none"
                stroke="#475569"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* City Reference Labels */}
            {(effectiveMode === "puget" ? PUGET_LANDMARKS : WA_LANDMARKS).map((lm) => {
              const p = projectPoint({ lat: lm.lat, lng: lm.lng }, effectiveMode, W, H);
              return (
                <text
                  key={lm.name}
                  x={p.x + lm.dx}
                  y={p.y + lm.dy}
                  fill="#64748b"
                  fontSize="10"
                  fontWeight="600"
                  textAnchor="middle"
                  style={{ pointerEvents: "none" }}
                >
                  {lm.name}
                </text>
              );
            })}

            {/* Distance Vector from User Location to Selected Venue */}
            {userPlot && selectedPlot && selectedPlot.visible && (
              <line
                x1={userPlot.x}
                y1={userPlot.y}
                x2={selectedPlot.x}
                y2={selectedPlot.y}
                stroke="#22d3ee"
                strokeWidth="1.8"
                strokeDasharray="5 4"
                strokeOpacity="0.8"
              />
            )}

            {/* User Origin Marker */}
            {userPlot && userOrigin && (
              <g transform={`translate(${userPlot.x}, ${userPlot.y})`}>
                <circle r="11" fill="#22d3ee" fillOpacity="0.18" />
                <circle r="5" fill="#22d3ee" stroke="#060b16" strokeWidth="1.8" />
                <text
                  y="-11"
                  fill="#67e8f9"
                  fontSize="9.5"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {userOrigin.label}
                </text>
              </g>
            )}

            {/* Venue Pins */}
            {plottedVenues.map(({ venue: v, visible, x, y }) => {
              if (!visible) return null;
              const isSelected = selectedVenue?.slug === v.slug;
              const radius = v.court_count >= 4 ? 11.5 : 9.5;
              return (
                <g
                  key={v.slug}
                  transform={`translate(${x}, ${y})`}
                  onClick={() => onSelectSlug(v.slug)}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`${v.name} (${v.court_count} courts)`}
                >
                  {isSelected && (
                    <circle r={radius + 8} fill="#f59e0b" fillOpacity="0.22" stroke="#fbbf24" strokeWidth="1.2" />
                  )}
                  <circle
                    r={radius}
                    fill={isSelected ? "#fbbf24" : v.is_featured ? "#f59e0b" : "#10b981"}
                    stroke="#060b16"
                    strokeWidth="2"
                  />
                  <text
                    y="3.5"
                    fill="#060b16"
                    fontSize="9.5"
                    fontWeight="800"
                    textAnchor="middle"
                  >
                    {v.court_count}
                  </text>
                  {isSelected && (
                    <g transform={`translate(0, ${radius + 14})`}>
                      <rect
                        x="-68"
                        y="-10"
                        width="136"
                        height="16"
                        rx="5"
                        fill="#0b1120"
                        fillOpacity="0.94"
                        stroke="#fbbf24"
                        strokeOpacity="0.6"
                        strokeWidth="0.8"
                      />
                      <text y="1" fill="#fef3c7" fontSize="9" fontWeight="700" textAnchor="middle">
                        {v.short_name.slice(0, 22)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="px-3.5 py-2 border-t border-slate-800/80 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Featured Multi-Court Hub
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Regional Gym Cluster
              </span>
              {userOrigin && (
                <span className="inline-flex items-center gap-1.5 text-cyan-300 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> {userOrigin.label}
                </span>
              )}
            </div>
            <span>Pin number = court count</span>
          </div>
        </div>

        {/* Selected Venue Inspector Panel */}
        {selectedVenue && (
          <div className="lg:col-span-5 rounded-2xl bg-slate-950/85 border border-amber-500/25 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/35 tabular-nums">
                    {selectedVenue.court_count} Courts
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-900 border border-slate-700 text-slate-300">
                    {selectedVenue.region}
                  </span>
                </div>
                {selectedDrive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 tabular-nums">
                    <Navigation className="w-3 h-3" /> {selectedDrive}
                  </span>
                )}
              </div>

              <div>
                <Link href={`/venues/${selectedVenue.slug}`} className="group">
                  <h3 className="font-display italic font-extrabold text-2xl text-white group-hover:text-amber-300 transition leading-tight">
                    {selectedVenue.name}
                  </h3>
                </Link>
                <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {selectedVenue.address}, {selectedVenue.city}, {selectedVenue.state}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <Car className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <p className="line-clamp-2">{selectedVenue.parking_notes}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Ticket className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="line-clamp-2">{selectedVenue.admission_notes}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Coffee className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="line-clamp-2 text-slate-400">{selectedVenue.coffee_food_notes}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/venues/${selectedVenue.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs font-extrabold transition"
              >
                Full Gym Survival Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-cyan-300 hover:underline"
                >
                  Google Maps ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Gym Switcher Strip */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {venues.map((v) => {
          const active = selectedVenue?.slug === v.slug;
          return (
            <button
              key={v.slug}
              type="button"
              onClick={() => onSelectSlug(v.slug)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-400 font-bold"
                  : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-amber-400/40 hover:text-white"
              }`}
            >
              {v.short_name} ({v.city})
            </button>
          );
        })}
      </div>
    </section>
  );
}
