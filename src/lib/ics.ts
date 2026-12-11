import type { TournamentRow } from "./db";
import { platformLabel } from "./venues";

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function buildTournamentEventLines(t: TournamentRow, nowStamp: string): string[] {
  const startYmd = t.start_date.replace(/-/g, "").slice(0, 8);
  const endObj = new Date(`${t.end_date}T12:00:00Z`);
  endObj.setUTCDate(endObj.getUTCDate() + 1);
  const endYmd = endObj.toISOString().slice(0, 10).replace(/-/g, "");

  const location = `${t.venue_name}, ${t.city}, ${t.state}`;
  const link = t.schedule_url || t.registration_url || t.source_url;
  const detailUrl = `https://pnwhoops.ai/tournaments/${t.slug}`;
  const descLines = [
    `Operator: ${t.operator_name} (${platformLabel(t.platform)})`,
    `Grades: ${t.grades} · ${t.genders}`,
    `Divisions: ${t.divisions}`,
    t.game_guarantee ? `Format: ${t.game_guarantee}` : null,
    t.gate_fee_note ? `Spectator Gate: ${t.gate_fee_note}` : null,
    t.summary || null,
    link ? `Official Brackets / Info: ${link}` : null,
    `Gym Guide & Tournament Page: ${detailUrl}`,
    "Source: pnwhoops.ai (unofficial youth basketball hub)",
  ].filter(Boolean);

  return [
    "BEGIN:VEVENT",
    `UID:pnwhoops-tournament-${t.slug}@pnwhoops.ai`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${startYmd}`,
    `DTEND;VALUE=DATE:${endYmd}`,
    `SUMMARY:${escapeIcs(t.name)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(descLines.join("\n"))}`,
    ...(link ? [`URL:${link}`] : []),
    "END:VEVENT",
  ];
}

export function buildTournamentIcs(t: TournamentRow): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNW Hoops//PNW Youth Basketball Tournaments//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(t.name)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    ...buildTournamentEventLines(t, nowStamp),
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

export function buildMultiTournamentIcs(calName: string, tournaments: TournamentRow[]): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNW Hoops//My Family Youth Basketball Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(calName)}`,
    "X-WR-TIMEZONE:America/Los_Angeles",
    "X-PUBLISHED-TTL:PT6H",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
  ];
  for (const t of tournaments) {
    lines.push(...buildTournamentEventLines(t, nowStamp));
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
