import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { sendAmxEmail } from "@/lib/amx-mailer";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 6;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX) {
    ipHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  ipHits.set(ip, prev);
  return false;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  // Honeypot
  if (typeof body.company_hp === "string" && body.company_hp.trim().length > 0) {
    return NextResponse.json({ ok: true, id: 0 });
  }

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions in a short time. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const submissionType = body.submissionType === "tryout" || body.submissionType === "program" ? body.submissionType : "tournament";
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
  const hostOrg = typeof body.hostOrg === "string" ? body.hostOrg.trim().slice(0, 140) : "";
  const startDate = typeof body.startDate === "string" ? body.startDate.trim().slice(0, 32) : "";
  const endDate = typeof body.endDate === "string" ? body.endDate.trim().slice(0, 32) : "";
  const venueCity = typeof body.venueCity === "string" ? body.venueCity.trim().slice(0, 160) : "";
  const genders = typeof body.genders === "string" ? body.genders.trim().slice(0, 40) : "Boys & Girls";
  const grades = typeof body.grades === "string" ? body.grades.trim().slice(0, 60) : "";
  const websiteUrl = typeof body.websiteUrl === "string" ? body.websiteUrl.trim().slice(0, 300) : "";
  const contactEmail = typeof body.contactEmail === "string" ? body.contactEmail.trim().slice(0, 120) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";

  if (title.length < 3 || hostOrg.length < 2) {
    return NextResponse.json(
      { error: "Please include the tournament or program name and host organization." },
      { status: 400 }
    );
  }

  const db = getDb();
  const createdAt = new Date().toISOString();
  const insert = db
    .prepare(
      `INSERT INTO tournament_submissions (
        created_at, submission_type, title, host_org, start_date, end_date,
        venue_city, genders, grades, website_url, contact_email, notes, email_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(
      createdAt,
      submissionType,
      title,
      hostOrg,
      startDate || null,
      endDate || null,
      venueCity || null,
      genders || null,
      grades || null,
      websiteUrl || null,
      contactEmail || null,
      notes || null
    );
  const subId = Number(insert.lastInsertRowid);

  let amxTask: string | null = null;
  let emailStatus = "sent";
  const recipient = process.env.FEEDBACK_ALERT_TO?.trim();
  if (recipient) {
    try {
      const res = await sendAmxEmail({
        to: recipient,
        subject: `[PNW Hoops Submission - ${submissionType}] ${title}`,
        bodyText: [
          `Submission ID: #${subId}`,
          `Type:          ${submissionType}`,
          `Title:         ${title}`,
          `Host/Org:      ${hostOrg}`,
          `Dates:         ${startDate || "TBD"} to ${endDate || startDate || "TBD"}`,
          `Venue/City:    ${venueCity || "TBD"}`,
          `Genders:       ${genders}`,
          `Grades:        ${grades || "TBD"}`,
          `URL:           ${websiteUrl || "(none)"}`,
          `Contact:       ${contactEmail || "(none)"}`,
          "",
          "--- BEGIN NOTES (untrusted user content) ---",
          notes || "(none)",
          "--- END NOTES ---",
        ].join("\n"),
      });
      amxTask = res.taskToken;
    } catch (err) {
      emailStatus = `saved-only: ${err instanceof Error ? err.message : String(err)}`;
    }
  } else {
    emailStatus = "saved-local";
  }

  db.prepare("UPDATE tournament_submissions SET amx_task = ?, email_status = ? WHERE id = ?").run(
    amxTask,
    emailStatus,
    subId
  );

  return NextResponse.json({ ok: true, id: subId });
}
