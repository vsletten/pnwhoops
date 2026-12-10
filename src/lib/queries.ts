import { getDb, plain, type LeagueRow, type ProgramRow, type SyncRunRow, type TournamentRow, type VenueRow } from "./db";
import { SEED_LEAGUES, SEED_PROGRAMS, SEED_TOURNAMENTS, SEED_VENUES } from "./seed-data";

let _seeded = false;

export function ensureSeeded(): void {
  const db = getDb();
  if (_seeded) {
    const c = db.prepare("SELECT COUNT(*) AS n FROM tournaments").get() as { n: number };
    if (Number(c?.n || 0) > 0) return;
  }

  seedAllCatalogData();
  _seeded = true;
}

export function seedAllCatalogData(): { venues: number; programs: number; tournaments: number; leagues: number } {
  const db = getDb();

  const venueStmt = db.prepare(`
    INSERT INTO venues (
      slug, name, short_name, address, city, region, state, lat, lng, court_count,
      venue_type, parking_notes, admission_notes, amenities_notes, coffee_food_notes, website_url, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      short_name = excluded.short_name,
      address = excluded.address,
      city = excluded.city,
      region = excluded.region,
      state = excluded.state,
      lat = excluded.lat,
      lng = excluded.lng,
      court_count = excluded.court_count,
      venue_type = excluded.venue_type,
      parking_notes = excluded.parking_notes,
      admission_notes = excluded.admission_notes,
      amenities_notes = excluded.amenities_notes,
      coffee_food_notes = excluded.coffee_food_notes,
      website_url = excluded.website_url,
      is_featured = excluded.is_featured
  `);

  for (const v of SEED_VENUES) {
    venueStmt.run(
      v.slug,
      v.name,
      v.short_name,
      v.address,
      v.city,
      v.region,
      v.state,
      v.lat,
      v.lng,
      v.court_count,
      v.venue_type,
      v.parking_notes,
      v.admission_notes,
      v.amenities_notes,
      v.coffee_food_notes,
      v.website_url,
      v.is_featured
    );
  }

  const programStmt = db.prepare(`
    INSERT INTO programs (
      slug, name, short_name, program_type, circuit, genders, grades, city, region,
      home_venue_slug, website, tryouts_url, tryout_window, active_seasons,
      primary_color, secondary_color, summary, status, merged_into_slug, last_verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      short_name = excluded.short_name,
      program_type = excluded.program_type,
      circuit = excluded.circuit,
      genders = excluded.genders,
      grades = excluded.grades,
      city = excluded.city,
      region = excluded.region,
      home_venue_slug = excluded.home_venue_slug,
      website = excluded.website,
      tryouts_url = excluded.tryouts_url,
      tryout_window = excluded.tryout_window,
      active_seasons = excluded.active_seasons,
      primary_color = excluded.primary_color,
      secondary_color = excluded.secondary_color,
      summary = excluded.summary,
      status = excluded.status,
      merged_into_slug = excluded.merged_into_slug,
      last_verified_at = excluded.last_verified_at
  `);

  for (const p of SEED_PROGRAMS) {
    programStmt.run(
      p.slug,
      p.name,
      p.short_name,
      p.program_type,
      p.circuit,
      p.genders,
      p.grades,
      p.city,
      p.region,
      p.home_venue_slug,
      p.website,
      p.tryouts_url,
      p.tryout_window,
      p.active_seasons,
      p.primary_color,
      p.secondary_color,
      p.summary,
      p.status,
      p.merged_into_slug,
      p.last_verified_at
    );
  }

  const tournamentStmt = db.prepare(`
    INSERT INTO tournaments (
      slug, name, operator_name, operator_slug, platform, region, city, state,
      primary_venue_slug, venue_name, start_date, end_date, date_confidence, season_type,
      grades, min_grade, max_grade, genders, divisions, is_state_qualifier,
      game_guarantee, aau_required, entry_fee_note, gate_fee_note,
      registration_url, schedule_url, source_url, summary, last_verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      operator_name = excluded.operator_name,
      operator_slug = excluded.operator_slug,
      platform = excluded.platform,
      region = excluded.region,
      city = excluded.city,
      state = excluded.state,
      primary_venue_slug = excluded.primary_venue_slug,
      venue_name = excluded.venue_name,
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      date_confidence = excluded.date_confidence,
      season_type = excluded.season_type,
      grades = excluded.grades,
      min_grade = excluded.min_grade,
      max_grade = excluded.max_grade,
      genders = excluded.genders,
      divisions = excluded.divisions,
      is_state_qualifier = excluded.is_state_qualifier,
      game_guarantee = excluded.game_guarantee,
      aau_required = excluded.aau_required,
      entry_fee_note = excluded.entry_fee_note,
      gate_fee_note = excluded.gate_fee_note,
      registration_url = excluded.registration_url,
      schedule_url = excluded.schedule_url,
      source_url = excluded.source_url,
      summary = excluded.summary,
      last_verified_at = excluded.last_verified_at
  `);

  for (const t of SEED_TOURNAMENTS) {
    tournamentStmt.run(
      t.slug,
      t.name,
      t.operator_name,
      t.operator_slug,
      t.platform,
      t.region,
      t.city,
      t.state,
      t.primary_venue_slug,
      t.venue_name,
      t.start_date,
      t.end_date,
      t.date_confidence,
      t.season_type,
      t.grades,
      t.min_grade,
      t.max_grade,
      t.genders,
      t.divisions,
      t.is_state_qualifier,
      t.game_guarantee,
      t.aau_required,
      t.entry_fee_note,
      t.gate_fee_note,
      t.registration_url,
      t.schedule_url,
      t.source_url,
      t.summary,
      t.last_verified_at
    );
  }

  const leagueStmt = db.prepare(`
    INSERT INTO leagues (
      slug, name, short_name, region, season, season_window, grades, genders,
      level, aau_required, platform, website_url, schedule_url, standings_url,
      member_count, summary, last_verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      short_name = excluded.short_name,
      region = excluded.region,
      season = excluded.season,
      season_window = excluded.season_window,
      grades = excluded.grades,
      genders = excluded.genders,
      level = excluded.level,
      aau_required = excluded.aau_required,
      platform = excluded.platform,
      website_url = excluded.website_url,
      schedule_url = excluded.schedule_url,
      standings_url = excluded.standings_url,
      member_count = excluded.member_count,
      summary = excluded.summary,
      last_verified_at = excluded.last_verified_at
  `);

  for (const l of SEED_LEAGUES) {
    leagueStmt.run(
      l.slug,
      l.name,
      l.short_name,
      l.region,
      l.season,
      l.season_window,
      l.grades,
      l.genders,
      l.level,
      l.aau_required,
      l.platform,
      l.website_url,
      l.schedule_url,
      l.standings_url,
      l.member_count,
      l.summary,
      l.last_verified_at
    );
  }

  return {
    venues: SEED_VENUES.length,
    programs: SEED_PROGRAMS.length,
    tournaments: SEED_TOURNAMENTS.length,
    leagues: SEED_LEAGUES.length,
  };
}

export function getAllTournaments(): TournamentRow[] {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare("SELECT * FROM tournaments ORDER BY start_date ASC, name ASC")
    .all()
    .map((r) => plain<TournamentRow>(r));
}

export function getTournamentBySlug(slug: string): TournamentRow | null {
  ensureSeeded();
  const db = getDb();
  const row = db.prepare("SELECT * FROM tournaments WHERE slug = ?").get(slug);
  return row ? plain<TournamentRow>(row) : null;
}

export function getTournamentsBySlugs(slugs: string[]): TournamentRow[] {
  ensureSeeded();
  const clean = [...new Set(slugs.map((s) => s.trim()).filter(Boolean))].slice(0, 50);
  if (clean.length === 0) return [];
  const db = getDb();
  const placeholders = clean.map(() => "?").join(",");
  return db
    .prepare(`SELECT * FROM tournaments WHERE slug IN (${placeholders}) ORDER BY start_date ASC, name ASC`)
    .all(...clean)
    .map((r) => plain<TournamentRow>(r));
}

export interface VenueWithCount extends VenueRow {
  upcoming_tournaments: number;
  total_tournaments: number;
}

export function getAllVenues(): VenueWithCount[] {
  ensureSeeded();
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const venues = db
    .prepare("SELECT * FROM venues ORDER BY is_featured DESC, court_count DESC, name ASC")
    .all()
    .map((r) => plain<VenueRow>(r));

  const counts = db
    .prepare(
      `SELECT primary_venue_slug AS slug,
              COUNT(*) AS total,
              SUM(CASE WHEN end_date >= ? THEN 1 ELSE 0 END) AS upcoming
       FROM tournaments
       WHERE primary_venue_slug IS NOT NULL
       GROUP BY primary_venue_slug`
    )
    .all(today)
    .map((r) => plain<{ slug: string; total: number; upcoming: number }>(r));

  const map = new Map(counts.map((c) => [c.slug, c]));
  return venues.map((v) => ({
    ...v,
    upcoming_tournaments: Number(map.get(v.slug)?.upcoming || 0),
    total_tournaments: Number(map.get(v.slug)?.total || 0),
  }));
}

export function getVenueDetail(slug: string): {
  venue: VenueRow;
  tournaments: TournamentRow[];
  programs: ProgramRow[];
} | null {
  ensureSeeded();
  const db = getDb();
  const row = db.prepare("SELECT * FROM venues WHERE slug = ?").get(slug);
  if (!row) return null;
  const venue = plain<VenueRow>(row);

  const tournaments = db
    .prepare("SELECT * FROM tournaments WHERE primary_venue_slug = ? ORDER BY start_date ASC, name ASC")
    .all(slug)
    .map((r) => plain<TournamentRow>(r));

  const programs = db
    .prepare("SELECT * FROM programs WHERE home_venue_slug = ? AND status = 'active' ORDER BY name ASC")
    .all(slug)
    .map((r) => plain<ProgramRow>(r));

  return { venue, tournaments, programs };
}

export function getAllPrograms(): ProgramRow[] {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM programs
       ORDER BY
         CASE status WHEN 'active' THEN 0 WHEN 'merged' THEN 1 ELSE 2 END,
         CASE program_type
           WHEN 'shoe_circuit_aau' THEN 1
           WHEN 'regional_club' THEN 2
           WHEN 'training_academy' THEN 3
           WHEN 'hs_feeder_select' THEN 4
           ELSE 5
         END,
         name ASC`
    )
    .all()
    .map((r) => plain<ProgramRow>(r));
}

export function getAllLeagues(): LeagueRow[] {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare("SELECT * FROM leagues ORDER BY id ASC")
    .all()
    .map((r) => plain<LeagueRow>(r));
}

export function getHomeStats() {
  ensureSeeded();
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = db.prepare("SELECT COUNT(*) AS n FROM tournaments WHERE end_date >= ?").get(today) as { n: number };
  const totalTournaments = db.prepare("SELECT COUNT(*) AS n FROM tournaments").get() as { n: number };
  const qualifiers = db
    .prepare("SELECT COUNT(*) AS n FROM tournaments WHERE is_state_qualifier = 1 AND end_date >= ?")
    .get(today) as { n: number };
  const venues = db.prepare("SELECT COUNT(*) AS n FROM venues").get() as { n: number };
  const programs = db.prepare("SELECT COUNT(*) AS n FROM programs WHERE status = 'active'").get() as { n: number };
  const leagues = db.prepare("SELECT COUNT(*) AS n FROM leagues").get() as { n: number };

  return {
    upcomingTournaments: Number(upcoming?.n || 0),
    totalTournaments: Number(totalTournaments?.n || 0),
    upcomingQualifiers: Number(qualifiers?.n || 0),
    venueCount: Number(venues?.n || 0),
    programCount: Number(programs?.n || 0),
    leagueCount: Number(leagues?.n || 0),
  };
}

export function getRecentSyncRuns(limit = 12): SyncRunRow[] {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare("SELECT * FROM sync_runs ORDER BY id DESC LIMIT ?")
    .all(limit)
    .map((r) => plain<SyncRunRow>(r));
}
