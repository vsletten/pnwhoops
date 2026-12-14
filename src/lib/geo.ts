export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface WaCityPreset {
  id: string;
  label: string;
  region: string;
  lat: number;
  lng: number;
}

export const WA_CITY_PRESETS: WaCityPreset[] = [
  { id: "bellevue", label: "Bellevue", region: "Eastside", lat: 47.6101, lng: -122.2015 },
  { id: "redmond", label: "Redmond", region: "Eastside", lat: 47.674, lng: -122.1215 },
  { id: "issaquah", label: "Issaquah", region: "Eastside", lat: 47.5301, lng: -122.0326 },
  { id: "sammamish", label: "Sammamish", region: "Eastside", lat: 47.6163, lng: -122.0356 },
  { id: "kirkland", label: "Kirkland", region: "Eastside", lat: 47.6769, lng: -122.206 },
  { id: "snoqualmie", label: "Snoqualmie / North Bend", region: "Eastside", lat: 47.5287, lng: -121.8254 },
  { id: "bothell", label: "Bothell / Woodinville", region: "Eastside", lat: 47.7601, lng: -122.2054 },
  { id: "mercer-island", label: "Mercer Island", region: "Greater Seattle", lat: 47.5707, lng: -122.2221 },
  { id: "seattle", label: "Seattle (Downtown)", region: "Greater Seattle", lat: 47.6062, lng: -122.3321 },
  { id: "north-seattle", label: "North Seattle / Shoreline", region: "Greater Seattle", lat: 47.7557, lng: -122.3415 },
  { id: "edmonds", label: "Edmonds / Lynnwood", region: "North Sound", lat: 47.8107, lng: -122.3774 },
  { id: "snohomish", label: "Snohomish / Monroe", region: "North Sound", lat: 47.9129, lng: -122.0982 },
  { id: "everett", label: "Everett / Mukilteo", region: "North Sound", lat: 47.979, lng: -122.2021 },
  { id: "renton", label: "Renton / Newcastle", region: "South King", lat: 47.4829, lng: -122.2171 },
  { id: "kent", label: "Kent / Covington", region: "South King", lat: 47.3809, lng: -122.2348 },
  { id: "auburn", label: "Auburn / Federal Way", region: "South King", lat: 47.3073, lng: -122.2285 },
  { id: "maple-valley", label: "Maple Valley / Tahoma", region: "South King", lat: 47.3665, lng: -122.0437 },
  { id: "tacoma", label: "Tacoma / University Place", region: "South Sound", lat: 47.2529, lng: -122.4443 },
  { id: "puyallup", label: "Puyallup / Sumner", region: "South Sound", lat: 47.1854, lng: -122.2929 },
  { id: "olympia", label: "Olympia / Lacey", region: "South Sound", lat: 47.0379, lng: -122.9007 },
  { id: "centralia", label: "Centralia / Chehalis", region: "Centralia / I-5", lat: 46.7162, lng: -122.9543 },
  { id: "spokane", label: "Spokane / Liberty Lake", region: "Eastern WA", lat: 47.6588, lng: -117.426 },
];

const FALLBACK_CITY_COORDS: Record<string, GeoPoint> = {
  newcastle: { lat: 47.5396, lng: -122.1642 },
  redmond: { lat: 47.674, lng: -122.1215 },
  bellevue: { lat: 47.6101, lng: -122.2015 },
  centralia: { lat: 46.7277, lng: -122.9669 },
  snoqualmie: { lat: 47.5236, lng: -121.8168 },
  auburn: { lat: 47.2747, lng: -122.2225 },
  issaquah: { lat: 47.5239, lng: -122.0332 },
  "mercer island": { lat: 47.5718, lng: -122.2244 },
  snohomish: { lat: 47.9163, lng: -122.0928 },
  spokane: { lat: 47.6588, lng: -117.426 },
  "liberty lake": { lat: 47.6699, lng: -117.1394 },
  seattle: { lat: 47.6062, lng: -122.3321 },
  "greater seattle": { lat: 47.6062, lng: -122.3321 },
  tacoma: { lat: 47.2529, lng: -122.4443 },
  puyallup: { lat: 47.1854, lng: -122.2929 },
  renton: { lat: 47.4829, lng: -122.2171 },
  kent: { lat: 47.3809, lng: -122.2348 },
  kirkland: { lat: 47.6769, lng: -122.206 },
  sammamish: { lat: 47.6163, lng: -122.0356 },
  woodinville: { lat: 47.7543, lng: -122.1635 },
  bothell: { lat: 47.7601, lng: -122.2054 },
  edmonds: { lat: 47.8107, lng: -122.3774 },
  shoreline: { lat: 47.7557, lng: -122.3415 },
  portland: { lat: 45.5152, lng: -122.6784 },
  vancouver: { lat: 45.6387, lng: -122.6615 },
  beaverton: { lat: 45.4871, lng: -122.8037 },
};

const FALLBACK_REGION_COORDS: Record<string, GeoPoint> = {
  Eastside: { lat: 47.6101, lng: -122.1483 },
  "Greater Seattle": { lat: 47.6062, lng: -122.3321 },
  "North Sound": { lat: 47.9163, lng: -122.0928 },
  "South King": { lat: 47.33, lng: -122.22 },
  "South Sound": { lat: 47.21, lng: -122.36 },
  "Centralia / I-5": { lat: 46.7277, lng: -122.9669 },
  "Eastern WA": { lat: 47.6699, lng: -117.1394 },
  "PNW Travel": { lat: 45.5152, lng: -122.6784 },
};

export function haversineMiles(a: GeoPoint, b: GeoPoint): number {
  const R = 3958.7613;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Converts straight-line miles to a realistic Puget Sound road distance & drive time estimate.
 */
export function estimateRoadDrive(straightMiles: number): { roadMiles: number; driveMinutes: number } {
  const roadMiles = Math.max(1, Math.round(straightMiles * 1.22));
  const avgMph = roadMiles <= 12 ? 28 : roadMiles <= 35 ? 42 : 56;
  const driveMinutes = Math.max(4, Math.round((roadMiles / avgMph) * 60));
  return { roadMiles, driveMinutes };
}

export function formatDriveShort(straightMiles: number): string {
  const { roadMiles, driveMinutes } = estimateRoadDrive(straightMiles);
  if (driveMinutes >= 90) {
    const rounded = Math.round(driveMinutes / 5) * 5;
    const hrs = Math.floor(rounded / 60);
    const rem = rounded % 60;
    return `~${roadMiles} mi · ~${hrs}h${rem > 0 ? ` ${rem}m` : ""}`;
  }
  return `~${roadMiles} mi · ~${driveMinutes} min`;
}

export function resolveCityCoords(city?: string | null, region?: string | null): GeoPoint | null {
  if (city) {
    const norm = city.trim().toLowerCase();
    if (FALLBACK_CITY_COORDS[norm]) return FALLBACK_CITY_COORDS[norm];
    for (const [k, pt] of Object.entries(FALLBACK_CITY_COORDS)) {
      if (norm.includes(k)) return pt;
    }
  }
  if (region && FALLBACK_REGION_COORDS[region]) {
    return FALLBACK_REGION_COORDS[region];
  }
  return null;
}
