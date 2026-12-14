export interface RegionHubConfig {
  slug: string;
  regionName: string;
  headline: string;
  shortTitle: string;
  cities: string[];
  schoolDistricts: string;
  summary: string;
  localInsiderTip: string;
  nearbyRegions: string[];
  seoKeywords: string[];
}

export const REGION_HUBS: RegionHubConfig[] = [
  {
    slug: "eastside",
    regionName: "Eastside",
    headline: "Eastside Youth Basketball Hub",
    shortTitle: "Eastside (Bellevue · Redmond · Issaquah)",
    cities: ["Bellevue", "Redmond", "Issaquah", "Sammamish", "Kirkland", "Newcastle", "Snoqualmie", "Woodinville", "Bothell"],
    schoolDistricts: "Bellevue, Lake Washington, Issaquah, Snoqualmie Valley & Northshore School Districts",
    summary:
      "The epicenter of Puget Sound youth basketball — home to the 18-program Eastside Travel League (ETL), Pacific Courts (Newcastle), Eastside Basketball Club (Redmond), Bellevue College, Mount Si Fieldhouse, and powerhouse AAU clubs & academies.",
    localInsiderTip:
      "Winter grades 4–8 revolve around your high school boundary ETL feeder (September tryouts). For spring/summer AAU or winter-break shooting labs, Pacific Courts, EBC Redmond, and LocalHoops anchor the Eastside calendar.",
    nearbyRegions: ["greater-seattle", "north-sound", "south-king"],
    seoKeywords: [
      "Bellevue youth basketball",
      "Issaquah youth basketball",
      "Redmond basketball tournaments",
      "Sammamish select basketball",
      "Eastside Travel League ETL",
    ],
  },
  {
    slug: "greater-seattle",
    regionName: "Greater Seattle",
    headline: "Greater Seattle & Mercer Island Youth Basketball",
    shortTitle: "Greater Seattle & Mercer Island",
    cities: ["Seattle", "Mercer Island", "Shoreline", "Ballard", "West Seattle", "Queen Anne", "Capitol Hill"],
    schoolDistricts: "Seattle Public Schools, Mercer Island & Shoreline School Districts",
    summary:
      "Seattle's rich basketball culture spans Mercer Island PEAK winter feeder play, longtime academies like ECBA and Seattle Select, Nike EYBL shoe-circuit powerhouse Seattle Rotary, and frequent HoopSource & SYB weekend tournaments.",
    localInsiderTip:
      "Seattle families frequently bridge between Metro/PEAK winter feeder leagues and Eastside hubs (just 15–20 minutes across I-90 or SR-520 to Pacific Courts and Bellevue College) for WA State Qualifiers.",
    nearbyRegions: ["eastside", "north-sound", "south-king"],
    seoKeywords: [
      "Seattle youth basketball",
      "Seattle AAU basketball",
      "Mercer Island PEAK basketball",
      "Seattle girls youth basketball",
    ],
  },
  {
    slug: "north-sound",
    regionName: "North Sound",
    headline: "North Sound & Snohomish County Youth Basketball",
    shortTitle: "North Sound (Snohomish · Edmonds · WESCO)",
    cities: ["Snohomish", "Edmonds", "Everett", "Mukilteo", "Lake Stevens", "Lynnwood", "Monroe", "Arlington", "Shoreline"],
    schoolDistricts: "Snohomish, Edmonds, Mukilteo, Everett, Lake Stevens & Monroe School Districts",
    summary:
      "Anchored by the AAU-sanctioned WESCO Youth Basketball League (WYBL) founded in 2002, Snohomish Basketball Association (SBA), Edmonds Warriors, and King's Knight Hoops — with direct access to Puget Sound & Eastside weekend qualifiers.",
    localInsiderTip:
      "Unlike ETL, WESCO feeder teams generally require an annual AAU athlete card. Most North Sound squads play WESCO winter league locally and drive 25–35 minutes south on I-405/I-5 for Eastside & Seattle weekend qualifiers.",
    nearbyRegions: ["eastside", "greater-seattle"],
    seoKeywords: [
      "Snohomish youth basketball",
      "WESCO youth basketball league",
      "Edmonds select basketball",
      "Everett youth basketball tournaments",
    ],
  },
  {
    slug: "south-king",
    regionName: "South King",
    headline: "South King County Youth Basketball Hub",
    shortTitle: "South King (Auburn · Kent · Renton)",
    cities: ["Auburn", "Renton", "Kent", "Federal Way", "Maple Valley", "Covington", "Tukwila"],
    schoolDistricts: "Auburn, Kent, Renton, Tahoma & Federal Way School Districts",
    summary:
      "High-energy South King winter and spring hoops centered around the Auburn Riverside & Auburn HS gym cluster, the South End Feeder League, Tahoma feeder programs, and major HoopSource & NW All Stars state qualifiers.",
    localInsiderTip:
      "Auburn Riverside HS hosts some of the highest-volume weekend qualifiers in King County — and South King families sit in the sweet spot for both Eastside tournaments (20–30 min north) and Centralia's NW Sports Hub (50 min south on I-5).",
    nearbyRegions: ["south-sound", "eastside", "centralia-i5"],
    seoKeywords: [
      "Auburn youth basketball tournaments",
      "South End Feeder League basketball",
      "Renton Kent youth basketball",
      "Maple Valley Tahoma select basketball",
    ],
  },
  {
    slug: "south-sound",
    regionName: "South Sound",
    headline: "South Sound (Tacoma · Puyallup · Olympia) Youth Basketball",
    shortTitle: "South Sound (Tacoma · Puyallup · Olympia)",
    cities: ["Tacoma", "Puyallup", "Sumner", "Bonney Lake", "University Place", "Olympia", "Lacey", "Tumwater"],
    schoolDistricts: "Tacoma, Puyallup, Sumner-Bonney Lake, Olympia & North Thurston School Districts",
    summary:
      "Pierce and Thurston County select and feeder basketball spanning Tacoma, Puyallup, Sumner, and Olympia — connecting local winter feeder leagues directly to Auburn South End qualifiers and 90TEN's 6-court Centralia hub.",
    localInsiderTip:
      "South Sound teams enjoy easy weekend access in both directions along I-5: Auburn/Newcastle/Bellevue gyms to the north and Centralia's zero-parking-fee NW Sports Hub 35–45 minutes south.",
    nearbyRegions: ["south-king", "centralia-i5", "eastside"],
    seoKeywords: [
      "Tacoma youth basketball",
      "Puyallup select basketball",
      "Olympia youth basketball tournaments",
      "Pierce County AAU basketball",
    ],
  },
  {
    slug: "centralia-i5",
    regionName: "Centralia / I-5",
    headline: "Centralia & I-5 Corridor Basketball Hub (NW Sports Hub)",
    shortTitle: "Centralia / I-5 (NW Sports Hub)",
    cities: ["Centralia", "Chehalis", "Tumwater", "Kelso", "Longview"],
    schoolDistricts: "Southwest WA & Puget Sound–Portland I-5 Midpoint",
    summary:
      "Home to the 6-court NW Sports Hub in Borst Park — Washington's premier I-5 midpoint destination uniting Puget Sound, South Sound, and Portland/Vancouver teams for 90TEN State Qualifiers and PNW AAU regional classics.",
    localInsiderTip:
      "NW Sports Hub is a parent favorite: free Borst Park parking, $5 spectator gate at 90TEN events, 6 hardwood courts under one roof, and Centralia Outlets / coffee 3 minutes away between games.",
    nearbyRegions: ["south-sound", "south-king"],
    seoKeywords: [
      "NW Sports Hub Centralia basketball",
      "90TEN basketball tournaments",
      "Centralia youth basketball qualifiers",
    ],
  },
  {
    slug: "eastern-wa",
    regionName: "Eastern WA",
    headline: "Eastern Washington & Spokane Youth Basketball Hub",
    shortTitle: "Eastern WA (Spokane · WA State)",
    cities: ["Spokane", "Liberty Lake", "Spokane Valley", "Mead", "Cheney"],
    schoolDistricts: "Spokane, Central Valley, Mead & Eastern WA Feeder Programs",
    summary:
      "Destination of the annual March Washington State Middle School Basketball Championships (Girls & Boys, Grades 4th–8th), anchored by HUB Sports Center in Liberty Lake and The Podium in downtown Spokane.",
    localInsiderTip:
      "Westside teams targeting WA State in Spokane should book refundable hotels near downtown Spokane or Spokane Valley as soon as they enter winter qualifier tournaments in December–January.",
    nearbyRegions: ["eastside", "centralia-i5"],
    seoKeywords: [
      "Spokane youth basketball",
      "WA State Middle School Basketball Championship",
      "HUB Sports Center Liberty Lake basketball",
    ],
  },
];

export function getRegionHubBySlug(slug: string): RegionHubConfig | null {
  return REGION_HUBS.find((r) => r.slug === slug) || null;
}

export function getRegionSlugByName(regionName: string): string | null {
  const found = REGION_HUBS.find((r) => r.regionName.toLowerCase() === regionName.trim().toLowerCase());
  return found ? found.slug : null;
}
