import fs from "node:fs";
import path from "node:path";

type SqliteModule = typeof import("node:sqlite");
type DatabaseSyncType = InstanceType<SqliteModule["DatabaseSync"]>;

export interface VenueRow {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  address: string;
  city: string;
  region: string;
  state: string;
  lat: number | null;
  lng: number | null;
  court_count: number;
  venue_type: string; // 'multi_court_complex' | 'college_arena' | 'high_school_cluster' | 'training_center'
  parking_notes: string;
  admission_notes: string;
  amenities_notes: string;
  coffee_food_notes: string;
  website_url: string | null;
  is_featured: number;
}

export interface ProgramRow {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  program_type: string; // 'shoe_circuit_aau' | 'regional_club' | 'hs_feeder_select' | 'training_academy' | 'tournament_operator'
  circuit: string; // 'Nike EYBL' | 'UA Next' | 'Independent AAU' | 'ETL Feeder' | 'WESCO Feeder' | etc.
  genders: string; // 'Boys & Girls' | 'Girls' | 'Boys'
  grades: string; // '3rd–12th' | '4th–8th' | etc.
  city: string;
  region: string;
  home_venue_slug: string | null;
  website: string | null;
  tryouts_url: string | null;
  tryout_window: string;
  active_seasons: string; // 'Winter Select · Spring/Summer AAU'
  primary_color: string;
  secondary_color: string;
  summary: string;
  status: string; // 'active' | 'merged' | 'inactive'
  merged_into_slug: string | null;
  last_verified_at: string;
}

export interface TournamentRow {
  id: number;
  slug: string;
  name: string;
  operator_name: string;
  operator_slug: string | null;
  platform: string; // 'tourney_machine' | 'exposure' | 'hoopsource' | 'club_site' | 'aau'
  region: string; // 'Eastside' | 'Greater Seattle' | 'South King' | 'North Sound' | 'South Sound' | 'Centralia / I-5' | 'Eastern WA' | 'PNW Travel'
  city: string;
  state: string;
  primary_venue_slug: string | null;
  venue_name: string;
  start_date: string;
  end_date: string;
  date_confidence: string; // 'confirmed' | 'typical_window'
  season_type: string; // 'winter_select' | 'spring_aau' | 'summer_showcase'
  grades: string;
  min_grade: number;
  max_grade: number;
  genders: string; // 'Boys & Girls' | 'Girls' | 'Boys'
  divisions: string; // 'D1 Club · D2 School/Feeder'
  is_state_qualifier: number;
  game_guarantee: string;
  aau_required: number; // 0 = No, 1 = Yes, 2 = Varies / Check operator
  entry_fee_note: string;
  gate_fee_note: string;
  registration_url: string | null;
  schedule_url: string | null;
  source_url: string | null;
  summary: string;
  last_verified_at: string;
}

export interface LeagueRow {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  region: string;
  season: string;
  season_window: string;
  grades: string;
  genders: string;
  level: string;
  aau_required: number;
  platform: string;
  website_url: string | null;
  schedule_url: string | null;
  standings_url: string | null;
  member_count: number | null;
  summary: string;
  last_verified_at: string;
}

export interface CampRow {
  id: number;
  slug: string;
  name: string;
  host_org: string;
  program_slug: string | null;
  camp_type: string; // 'winter_break' | 'midwinter_break' | 'spring_break' | 'summer_camp' | 'skills_clinic'
  season_label: string;
  date_window: string;
  start_date: string;
  end_date: string;
  region: string;
  city: string;
  state: string;
  venue_name: string;
  venue_slug: string | null;
  genders: string;
  grades: string;
  min_grade: number;
  max_grade: number;
  skill_level: string;
  price_note: string;
  website_url: string | null;
  summary: string;
  last_verified_at: string;
}

export interface FamilyPreset {
  id: string;
  label: string;
  gender: "all" | "Girls" | "Boys";
  grade: string; // 'all' | '3'..'8' | 'hs'
  region: string; // 'all' | region name
}

export interface SyncRunRow {
  id: number;
  source_slug: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  records_synced: number;
  message: string | null;
}

const DB_PATH =
  process.env.PNW_HOOPS_DB_PATH ||
  path.join(process.cwd(), "data", "pnw-hoops.db");

let _db: DatabaseSyncType | null = null;

function loadSqlite(): SqliteModule {
  const mod = (process as unknown as { getBuiltinModule?: (id: string) => SqliteModule }).getBuiltinModule?.("node:sqlite");
  if (!mod) {
    throw new Error("Node 22+ built-in node:sqlite is required.");
  }
  return mod;
}

export function getDb(): DatabaseSyncType {
  if (_db) return _db;

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const { DatabaseSync } = loadSqlite();
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  initSchema(db);

  _db = db;
  return db;
}

function initSchema(db: DatabaseSyncType) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS venues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      region TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'WA',
      lat REAL,
      lng REAL,
      court_count INTEGER NOT NULL DEFAULT 2,
      venue_type TEXT NOT NULL DEFAULT 'multi_court_complex',
      parking_notes TEXT NOT NULL DEFAULT '',
      admission_notes TEXT NOT NULL DEFAULT '',
      amenities_notes TEXT NOT NULL DEFAULT '',
      coffee_food_notes TEXT NOT NULL DEFAULT '',
      website_url TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      program_type TEXT NOT NULL DEFAULT 'regional_club',
      circuit TEXT NOT NULL DEFAULT 'Independent AAU',
      genders TEXT NOT NULL DEFAULT 'Boys & Girls',
      grades TEXT NOT NULL DEFAULT '4th–8th',
      city TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT 'Eastside',
      home_venue_slug TEXT,
      website TEXT,
      tryouts_url TEXT,
      tryout_window TEXT NOT NULL DEFAULT 'Sept (Winter) · Feb/Mar (Spring)',
      active_seasons TEXT NOT NULL DEFAULT 'Winter Select',
      primary_color TEXT NOT NULL DEFAULT '#f59e0b',
      secondary_color TEXT NOT NULL DEFAULT '#0f172a',
      summary TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      merged_into_slug TEXT,
      last_verified_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      operator_name TEXT NOT NULL,
      operator_slug TEXT,
      platform TEXT NOT NULL DEFAULT 'tourney_machine',
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'WA',
      primary_venue_slug TEXT,
      venue_name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      date_confidence TEXT NOT NULL DEFAULT 'confirmed',
      season_type TEXT NOT NULL DEFAULT 'winter_select',
      grades TEXT NOT NULL DEFAULT '3rd–8th',
      min_grade INTEGER NOT NULL DEFAULT 3,
      max_grade INTEGER NOT NULL DEFAULT 8,
      genders TEXT NOT NULL DEFAULT 'Boys & Girls',
      divisions TEXT NOT NULL DEFAULT 'D1 Club · D2 School/Feeder',
      is_state_qualifier INTEGER NOT NULL DEFAULT 0,
      game_guarantee TEXT NOT NULL DEFAULT '4-game guarantee',
      aau_required INTEGER NOT NULL DEFAULT 0,
      entry_fee_note TEXT NOT NULL DEFAULT '',
      gate_fee_note TEXT NOT NULL DEFAULT '',
      registration_url TEXT,
      schedule_url TEXT,
      source_url TEXT,
      summary TEXT NOT NULL DEFAULT '',
      last_verified_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leagues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      region TEXT NOT NULL,
      season TEXT NOT NULL DEFAULT '2026–27',
      season_window TEXT NOT NULL DEFAULT 'Dec–Mar',
      grades TEXT NOT NULL DEFAULT '4th–8th',
      genders TEXT NOT NULL DEFAULT 'Boys & Girls',
      level TEXT NOT NULL DEFAULT 'High School Feeder Select',
      aau_required INTEGER NOT NULL DEFAULT 0,
      platform TEXT NOT NULL DEFAULT 'League Portal',
      website_url TEXT,
      schedule_url TEXT,
      standings_url TEXT,
      member_count INTEGER,
      summary TEXT NOT NULL DEFAULT '',
      last_verified_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_slug TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      status TEXT NOT NULL DEFAULT 'running',
      records_synced INTEGER NOT NULL DEFAULT 0,
      message TEXT
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      category TEXT NOT NULL,
      page_url TEXT,
      sender_name TEXT,
      sender_contact TEXT,
      message TEXT NOT NULL,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS tournament_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      submission_type TEXT NOT NULL DEFAULT 'tournament',
      title TEXT NOT NULL,
      host_org TEXT NOT NULL,
      start_date TEXT,
      end_date TEXT,
      venue_city TEXT,
      genders TEXT,
      grades TEXT,
      website_url TEXT,
      contact_email TEXT,
      notes TEXT,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS page_views_daily (
      day TEXT NOT NULL,
      path_group TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT '',
      entity_slug TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, path_group, region, entity_slug)
    );

    CREATE TABLE IF NOT EXISTS daily_visitors (
      day TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      PRIMARY KEY (day, visitor_hash)
    );

    CREATE TABLE IF NOT EXISTS sponsors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      cta_label TEXT NOT NULL DEFAULT 'Learn More',
      logo_url TEXT,
      target_url TEXT NOT NULL,
      regions TEXT NOT NULL DEFAULT '*',
      slot TEXT NOT NULL DEFAULT 'hub_banner',
      accent_color TEXT NOT NULL DEFAULT '#f59e0b',
      active INTEGER NOT NULL DEFAULT 1,
      starts_at TEXT,
      ends_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sponsor_events_daily (
      day TEXT NOT NULL,
      sponsor_id INTEGER NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, sponsor_id)
    );

    CREATE TABLE IF NOT EXISTS sponsor_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      business_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT,
      region TEXT NOT NULL DEFAULT 'All Puget Sound',
      tier TEXT NOT NULL DEFAULT 'Regional Arena Partner',
      notes TEXT,
      amx_task TEXT,
      email_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      provider_sub TEXT NOT NULL,
      email TEXT,
      display_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL,
      UNIQUE(provider, provider_sub)
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_saved_events (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tournament_slug TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, tournament_slug)
    );

    CREATE TABLE IF NOT EXISTS user_saved_programs (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      program_slug TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, program_slug)
    );

    CREATE TABLE IF NOT EXISTS user_family_presets (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      preset_id TEXT NOT NULL,
      label TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'all',
      grade TEXT NOT NULL DEFAULT 'all',
      region TEXT NOT NULL DEFAULT 'all',
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, preset_id)
    );

    CREATE TABLE IF NOT EXISTS camps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      host_org TEXT NOT NULL,
      program_slug TEXT,
      camp_type TEXT NOT NULL DEFAULT 'summer_camp',
      season_label TEXT NOT NULL DEFAULT '',
      date_window TEXT NOT NULL DEFAULT '',
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'WA',
      venue_name TEXT NOT NULL,
      venue_slug TEXT,
      genders TEXT NOT NULL DEFAULT 'Boys & Girls',
      grades TEXT NOT NULL DEFAULT '3rd–8th',
      min_grade INTEGER NOT NULL DEFAULT 3,
      max_grade INTEGER NOT NULL DEFAULT 8,
      skill_level TEXT NOT NULL DEFAULT 'All Levels',
      price_note TEXT NOT NULL DEFAULT '',
      website_url TEXT,
      summary TEXT NOT NULL DEFAULT '',
      last_verified_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tournaments_dates ON tournaments(start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_tournaments_venue ON tournaments(primary_venue_slug, start_date);
    CREATE INDEX IF NOT EXISTS idx_tournaments_region ON tournaments(region, start_date);
    CREATE INDEX IF NOT EXISTS idx_programs_type ON programs(program_type, region);
    CREATE INDEX IF NOT EXISTS idx_programs_status ON programs(status);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_camps_dates ON camps(start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_camps_type ON camps(camp_type, region);
  `);
}

export function plain<T>(row: unknown): T {
  if (!row || typeof row !== "object") return row as T;
  return { ...(row as Record<string, unknown>) } as T;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}
