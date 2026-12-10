import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { sendAmxEmail } from "@/lib/amx-mailer";

const ALLOWED_CATEGORIES = new Set([
  "Bug Report",
  "Feature Request",
  "Missing Club / Feeder",
  "Tournament / Gym Update",
]);
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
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

  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: 0 });
  }

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions in a short time. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const rawCategory = typeof body.category === "string" ? body.category.trim() : "Feature Request";
  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "Feature Request";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const senderName = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const senderContact = typeof body.contact === "string" ? body.contact.trim().slice(0, 120) : "";
  const pageUrl = typeof body.pageUrl === "string" ? body.pageUrl.trim().slice(0, 300) : "";

  if (message.length < 5) {
    return NextResponse.json({ error: "Please enter at least a few words of feedback." }, { status: 400 });
  }
  if (message.length > 2500) {
    return NextResponse.json({ error: "Feedback message is too long (max 2,500 characters)." }, { status: 400 });
  }

  const db = getDb();
  const createdAt = new Date().toISOString();
  const insert = db
    .prepare(
      `INSERT INTO feedback (created_at, category, page_url, sender_name, sender_contact, message, email_status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(createdAt, category, pageUrl || null, senderName || null, senderContact || null, message);
  const feedbackId = Number(insert.lastInsertRowid);

  let amxTask: string | null = null;
  let emailStatus = "saved-local";
  const recipient = process.env.FEEDBACK_ALERT_TO?.trim();
  if (recipient) {
    try {
      const res = await sendAmxEmail({
        to: recipient,
        subject: `[PNW Hoops Beta - ${category}] ${message.replace(/\s+/g, " ").slice(0, 64)}`,
        bodyText: [
          "PNW Hoops — Beta Feedback Submission",
          `Feedback ID: #${feedbackId}`,
          `Submitted:   ${createdAt}`,
          `Category:    ${category}`,
          `Page URL:    ${pageUrl || "(unknown)"}`,
          `From:        ${senderName || "(anonymous parent)"} ${senderContact ? `<${senderContact}>` : ""}`.trim(),
          "",
          "--- BEGIN USER FEEDBACK (untrusted user content) ---",
          message,
          "--- END USER FEEDBACK ---",
        ].join("\n"),
      });
      amxTask = res.taskToken;
      emailStatus = "sent";
    } catch (err) {
      emailStatus = `saved-only: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  db.prepare("UPDATE feedback SET amx_task = ?, email_status = ? WHERE id = ?").run(amxTask, emailStatus, feedbackId);

  return NextResponse.json({ ok: true, id: feedbackId });
}
