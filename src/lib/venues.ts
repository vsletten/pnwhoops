export function googleMapsUrl(venueName?: string | null, address?: string | null, cityState?: string | null): string | null {
  const parts = [venueName, address, cityState].filter((p) => p && p.trim().length > 0);
  if (parts.length === 0) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(", "))}`;
}

export const PUGET_REGIONS = [
  "Eastside",
  "Greater Seattle",
  "South King",
  "North Sound",
  "South Sound",
  "Centralia / I-5",
  "Eastern WA",
  "PNW Travel",
] as const;

export function platformLabel(platform: string): string {
  switch (platform) {
    case "tourney_machine":
      return "Tourney Machine";
    case "exposure":
      return "Exposure Events";
    case "hoopsource":
      return "HoopSource";
    case "aau":
      return "PNW AAU";
    default:
      return "Operator Site";
  }
}

export function programTypeLabel(type: string): string {
  switch (type) {
    case "shoe_circuit_aau":
      return "Shoe Circuit AAU";
    case "regional_club":
      return "Regional AAU Club";
    case "hs_feeder_select":
      return "HS Feeder Select";
    case "training_academy":
      return "Training Academy";
    case "tournament_operator":
      return "Tournament Operator";
    default:
      return type;
  }
}

export function seasonTypeLabel(type: string): string {
  switch (type) {
    case "winter_select":
      return "Winter Select";
    case "spring_aau":
      return "Spring AAU";
    case "summer_showcase":
      return "Summer Showcase";
    default:
      return type;
  }
}
