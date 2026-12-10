"use client";

const EVENTS_KEY = "pnw-hoops-saved-events-v1";
const PROGRAMS_KEY = "pnw-hoops-saved-programs-v1";
let cloudSyncActive = false;

export function setCloudSyncActive(active: boolean) {
  cloudSyncActive = active;
}

function readList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && x.length > 0) : [];
  } catch {
    return [];
  }
}

function pushCloudIfActive() {
  if (!cloudSyncActive || typeof window === "undefined") return;
  fetch("/api/user/family", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventSlugs: readList(EVENTS_KEY),
      programSlugs: readList(PROGRAMS_KEY),
    }),
    keepalive: true,
  }).catch(() => {});
}

function writeList(key: string, items: string[], opts: { skipCloudPush?: boolean } = {}): string[] {
  const clean = [...new Set(items.map((x) => x.trim()).filter(Boolean))].slice(0, 60);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(key, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent("pnw-hoops-family-updated"));
    if (!opts.skipCloudPush) pushCloudIfActive();
  }
  return clean;
}

export function getSavedEventSlugs(): string[] {
  return readList(EVENTS_KEY);
}

export function setSavedEventSlugs(slugs: string[], opts?: { skipCloudPush?: boolean }): string[] {
  return writeList(EVENTS_KEY, slugs, opts);
}

export function toggleSavedEvent(slug: string): string[] {
  const cur = getSavedEventSlugs();
  return setSavedEventSlugs(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
}

export function getSavedProgramSlugs(): string[] {
  return readList(PROGRAMS_KEY);
}

export function setSavedProgramSlugs(slugs: string[], opts?: { skipCloudPush?: boolean }): string[] {
  return writeList(PROGRAMS_KEY, slugs, opts);
}

export function toggleSavedProgram(slug: string): string[] {
  const cur = getSavedProgramSlugs();
  return setSavedProgramSlugs(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
}

export function getTotalSavedCount(): number {
  return getSavedEventSlugs().length + getSavedProgramSlugs().length;
}
