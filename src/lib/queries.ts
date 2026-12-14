import {
  getDb,
  plain,
  type CampRow,
  type LeagueRow,
  type ProgramRow,
  type SyncRunRow,
  type TournamentRow,
  type VenueRow,
} from "./db";
import { SEED_CAMPS, SEED_LEAGUES, SEED_PROGRAMS, SEED_TOURNAMENTS, SEED_VENUES } from "./seed-data";
import { getTargetWeekendWindow, pacificTodayIso } from "./hoops-utils";
import { getRegionHubBySlug, REGION_HUBS, type RegionHubConfig } from "./regions";

let _seeded = false;

export function ensureSeeded(): void {
  const db = getDb();
  if (_seeded) {
    const c = db.prepare("SELECT COUNT(*) AS n FROM tournaments").get() as { n: number };
    const cc = db.prepare("SELECT COUNT(*) AS n FROM camps").get() as { n: number };
    if (Number(c?.n || 0) > 0 && Number(cc?.n || 0) > 0) return;
  }

  seedAllCatalogData();
  _seeded = true;
}

export function seedAllCatalogData(): {
  venues: number;
  programs: number;
  tournaments: number;
  leagues: number;
  camps: number;
} {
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

  const campStmt = db.prepare(`
    INSERT INTO camps (
      slug, name, host_org, program_slug, camp_type, season_label, date_window,
      start_date, end_date, region, city, state, venue_name, venue_slug,
      genders, grades, min_grade, max_grade, skill_level, price_note,
      website_url, summary, last_verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      host_org = excluded.host_org,
      program_slug = excluded.program_slug,
      camp_type = excluded.camp_type,
      season_label = excluded.season_label,
      date_window = excluded.date_window,
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      region = excluded.region,
      city = excluded.city,
      state = excluded.state,
      venue_name = excluded.venue_name,
      venue_slug = excluded.venue_slug,
      genders = excluded.genders,
      grades = excluded.grades,
      min_grade = excluded.min_grade,
      max_grade = excluded.max_grade,
      skill_level = excluded.skill_level,
      price_note = excluded.price_note,
      website_url = excluded.website_url,
      summary = excluded.summary,
      last_verified_at = excluded.last_verified_at
  `);

  for (const c of SEED_CAMPS) {
    campStmt.run(
      c.slug,
      c.name,
      c.host_org,
      c.program_slug,
      c.camp_type,
      c.season_label,
      c.date_window,
      c.start_date,
      c.end_date,
      c.region,
      c.city,
      c.state,
      c.venue_name,
      c.venue_slug,
      c.genders,
      c.grades,
      c.min_grade,
      c.max_grade,
      c.skill_level,
      c.price_note,
      c.website_url,
      c.summary,
      c.last_verified_at
    );
  }

  return {
    venues: SEED_VENUES.length,
    programs: SEED_PROGRAMS.length,
    tournaments: SEED_TOURNAMENTS.length,
    leagues: SEED_LEAGUES.length,
    camps: SEED_CAMPS.length,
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

export function getAllCamps(): CampRow[] {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare("SELECT * FROM camps ORDER BY start_date ASC, name ASC")
    .all()
    .map((r) => plain<CampRow>(r));
}

export function getTournamentDetail(slug: string): {
  tournament: TournamentRow;
  venue: VenueRow | null;
  operatorProgram: ProgramRow | null;
  relatedAtVenue: TournamentRow[];
  relatedSameRegion: TournamentRow[];
} | null {
  ensureSeeded();
  const db = getDb();
  const row = db.prepare("SELECT * FROM tournaments WHERE slug = ?").get(slug);
  if (!row) return null;
  const tournament = plain<TournamentRow>(row);

  const venueRow = tournament.primary_venue_slug
    ? db.prepare("SELECT * FROM venues WHERE slug = ?").get(tournament.primary_venue_slug)
    : null;
  const venue = venueRow ? plain<VenueRow>(venueRow) : null;

  const progRow = tournament.operator_slug
    ? db.prepare("SELECT * FROM programs WHERE slug = ?").get(tournament.operator_slug)
    : null;
  const operatorProgram = progRow ? plain<ProgramRow>(progRow) : null;

  const today = pacificTodayIso();
  const relatedAtVenue = tournament.primary_venue_slug
    ? db
        .prepare(
          `SELECT * FROM tournaments
           WHERE primary_venue_slug = ? AND slug != ? AND end_date >= ?
           ORDER BY start_date ASC LIMIT 4`
        )
        .all(tournament.primary_venue_slug, slug, today)
        .map((r) => plain<TournamentRow>(r))
    : [];

  const relatedSameRegion = db
    .prepare(
      `SELECT * FROM tournaments
       WHERE region = ? AND slug != ? AND end_date >= ?
       ORDER BY start_date ASC LIMIT 4`
    )
    .all(tournament.region, slug, today)
    .map((r) => plain<TournamentRow>(r));

  return { tournament, venue, operatorProgram, relatedAtVenue, relatedSameRegion };
}

export interface WeekendSlate {
  todayIso: string;
  windowStartIso: string;
  windowEndIso: string;
  isCurrentWeekend: boolean;
  isGameWeekActive: boolean;
  weekendTournaments: TournamentRow[];
  nextWeekendTournaments: TournamentRow[];
  nextWeekendStartIso: string | null;
  nextWeekendEndIso: string | null;
  venuesBySlug: Record<string, VenueRow>;
  activeWinterLeagues: LeagueRow[];
}

export function getWeekendSlate(): WeekendSlate {
  ensureSeeded();
  const todayIso = pacificTodayIso();
  const win = getTargetWeekendWindow(todayIso);
  const allTournaments = getAllTournaments();
  const allVenues = getAllVenues();
  const venuesBySlug: Record<string, VenueRow> = {};
  for (const v of allVenues) {
    venuesBySlug[v.slug] = v;
  }

  // Tournaments overlapping this Fri-Mon window that have not already ended
  const currentMatches = allTournaments.filter(
    (t) => t.start_date <= win.mondayIso && t.end_date >= win.fridayIso && t.end_date >= todayIso
  );

  let isCurrentWeekend = true;
  let windowStartIso = win.saturdayIso;
  let windowEndIso = win.sundayIso;
  let weekendTournaments = currentMatches;

  if (weekendTournaments.length === 0) {
    // Fallback to the very next upcoming tournament weekend so the page is always useful
    isCurrentWeekend = false;
    const future = allTournaments.filter((t) => t.end_date >= todayIso);
    if (future.length > 0) {
      const firstStart = future[0].start_date;
      const firstEnd = future[0].end_date;
      // Group any tournaments starting within 3 days of the next active event
      const cutoff = new Date(`${firstStart}T12:00:00Z`);
      cutoff.setUTCDate(cutoff.getUTCDate() + 3);
      const cutoffIso = cutoff.toISOString().slice(0, 10);
      weekendTournaments = future.filter((t) => t.start_date <= cutoffIso);
      windowStartIso = firstStart;
      windowEndIso = weekendTournaments.reduce((max, t) => (t.end_date > max ? t.end_date : max), firstEnd);
    }
  } else {
    windowStartIso = weekendTournaments.reduce(
      (min, t) => (t.start_date < min ? t.start_date : min),
      weekendTournaments[0].start_date
    );
    windowEndIso = weekendTournaments.reduce(
      (max, t) => (t.end_date > max ? t.end_date : max),
      weekendTournaments[0].end_date
    );
  }

  // Also grab the following weekend's slate for "On Deck Next Weekend"
  const featuredSlugs = new Set(weekendTournaments.map((t) => t.slug));
  const afterCurrent = allTournaments.filter((t) => !featuredSlugs.has(t.slug) && t.start_date > windowEndIso);
  let nextWeekendTournaments: TournamentRow[] = [];
  let nextWeekendStartIso: string | null = null;
  let nextWeekendEndIso: string | null = null;
  if (afterCurrent.length > 0) {
    nextWeekendStartIso = afterCurrent[0].start_date;
    const nextCut = new Date(`${nextWeekendStartIso}T12:00:00Z`);
    nextCut.setUTCDate(nextCut.getUTCDate() + 3);
    const nextCutIso = nextCut.toISOString().slice(0, 10);
    nextWeekendTournaments = afterCurrent.filter((t) => t.start_date <= nextCutIso);
    nextWeekendEndIso = nextWeekendTournaments.reduce(
      (max, t) => (t.end_date > max ? t.end_date : max),
      nextWeekendTournaments[0].end_date
    );
  }

  // Winter leagues active Nov–Mar
  const monthNum = parseInt(todayIso.slice(5, 7), 10);
  const inWinterSeason = monthNum >= 11 || monthNum <= 3;
  const activeWinterLeagues = inWinterSeason ? getAllLeagues() : [];

  return {
    todayIso,
    windowStartIso,
    windowEndIso,
    isCurrentWeekend,
    isGameWeekActive: isCurrentWeekend && win.isGameWeekActive,
    weekendTournaments,
    nextWeekendTournaments,
    nextWeekendStartIso,
    nextWeekendEndIso,
    venuesBySlug,
    activeWinterLeagues,
  };
}

export function getHomeStats() {
  ensureSeeded();
  const db = getDb();
  const today = pacificTodayIso();
  const upcoming = db.prepare("SELECT COUNT(*) AS n FROM tournaments WHERE end_date >= ?").get(today) as { n: number };
  const totalTournaments = db.prepare("SELECT COUNT(*) AS n FROM tournaments").get() as { n: number };
  const qualifiers = db
    .prepare("SELECT COUNT(*) AS n FROM tournaments WHERE is_state_qualifier = 1 AND end_date >= ?")
    .get(today) as { n: number };
  const venues = db.prepare("SELECT COUNT(*) AS n FROM venues").get() as { n: number };
  const programs = db.prepare("SELECT COUNT(*) AS n FROM programs WHERE status = 'active'").get() as { n: number };
  const leagues = db.prepare("SELECT COUNT(*) AS n FROM leagues").get() as { n: number };
  const camps = db.prepare("SELECT COUNT(*) AS n FROM camps").get() as { n: number };

  return {
    upcomingTournaments: Number(upcoming?.n || 0),
    totalTournaments: Number(totalTournaments?.n || 0),
    upcomingQualifiers: Number(qualifiers?.n || 0),
    venueCount: Number(venues?.n || 0),
    programCount: Number(programs?.n || 0),
    leagueCount: Number(leagues?.n || 0),
    campCount: Number(camps?.n || 0),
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

export function getProgramDetail(slug: string): {
  program: ProgramRow;
  mergedInto: ProgramRow | null;
  homeVenue: VenueRow | null;
  hostedTournaments: TournamentRow[];
  homeVenueTournaments: TournamentRow[];
  camps: CampRow[];
  regionalLeagues: LeagueRow[];
  siblingPrograms: ProgramRow[];
} | null {
  ensureSeeded();
  const db = getDb();
  const row = db.prepare("SELECT * FROM programs WHERE slug = ?").get(slug);
  if (!row) return null;
  const program = plain<ProgramRow>(row);

  const mergedRow = program.merged_into_slug
    ? db.prepare("SELECT * FROM programs WHERE slug = ?").get(program.merged_into_slug)
    : null;
  const mergedInto = mergedRow ? plain<ProgramRow>(mergedRow) : null;

  const venueRow = program.home_venue_slug
    ? db.prepare("SELECT * FROM venues WHERE slug = ?").get(program.home_venue_slug)
    : null;
  const homeVenue = venueRow ? plain<VenueRow>(venueRow) : null;

  const today = pacificTodayIso();

  const hostedTournaments = db
    .prepare("SELECT * FROM tournaments WHERE operator_slug = ? ORDER BY start_date ASC, name ASC")
    .all(program.slug)
    .map((r) => plain<TournamentRow>(r));

  const homeVenueTournaments = program.home_venue_slug
    ? db
        .prepare(
          `SELECT * FROM tournaments
           WHERE primary_venue_slug = ? AND (operator_slug IS NULL OR operator_slug != ?) AND end_date >= ?
           ORDER BY start_date ASC LIMIT 6`
        )
        .all(program.home_venue_slug, program.slug, today)
        .map((r) => plain<TournamentRow>(r))
    : [];

  const camps = db
    .prepare("SELECT * FROM camps WHERE program_slug = ? ORDER BY start_date ASC")
    .all(program.slug)
    .map((r) => plain<CampRow>(r));

  const regionalLeagues = db
    .prepare("SELECT * FROM leagues WHERE region = ? ORDER BY id ASC")
    .all(program.region)
    .map((r) => plain<LeagueRow>(r));

  const siblingPrograms = db
    .prepare(
      `SELECT * FROM programs
       WHERE region = ? AND slug != ? AND status = 'active'
       ORDER BY CASE WHEN program_type = ? THEN 0 ELSE 1 END, name ASC
       LIMIT 6`
    )
    .all(program.region, program.slug, program.program_type)
    .map((r) => plain<ProgramRow>(r));

  return {
    program,
    mergedInto,
    homeVenue,
    hostedTournaments,
    homeVenueTournaments,
    camps,
    regionalLeagues,
    siblingPrograms,
  };
}

export interface RegionSummaryItem {
  config: RegionHubConfig;
  upcomingTournaments: number;
  venueCount: number;
  programCount: number;
  leagueCount: number;
  campCount: number;
}

export function getAllRegionSummaries(): RegionSummaryItem[] {
  ensureSeeded();
  const db = getDb();
  const today = pacificTodayIso();

  return REGION_HUBS.map((config) => {
    const r = config.regionName;
    const t = db
      .prepare("SELECT COUNT(*) AS n FROM tournaments WHERE region = ? AND end_date >= ?")
      .get(r, today) as { n: number };
    const v = db.prepare("SELECT COUNT(*) AS n FROM venues WHERE region = ?").get(r) as { n: number };
    const p = db
      .prepare("SELECT COUNT(*) AS n FROM programs WHERE region = ? AND status = 'active'")
      .get(r) as { n: number };
    const l = db.prepare("SELECT COUNT(*) AS n FROM leagues WHERE region = ?").get(r) as { n: number };
    const c = db.prepare("SELECT COUNT(*) AS n FROM camps WHERE region = ?").get(r) as { n: number };

    return {
      config,
      upcomingTournaments: Number(t?.n || 0),
      venueCount: Number(v?.n || 0),
      programCount: Number(p?.n || 0),
      leagueCount: Number(l?.n || 0),
      campCount: Number(c?.n || 0),
    };
  });
}

export function getRegionHubDetail(regionSlug: string): {
  config: RegionHubConfig;
  tournaments: TournamentRow[];
  nearbyTournaments: TournamentRow[];
  venues: VenueWithCount[];
  leagues: LeagueRow[];
  programs: ProgramRow[];
  camps: CampRow[];
  nearbyConfigs: RegionHubConfig[];
} | null {
  ensureSeeded();
  const config = getRegionHubBySlug(regionSlug);
  if (!config) return null;

  const db = getDb();
  const today = pacificTodayIso();
  const r = config.regionName;

  const tournaments = db
    .prepare("SELECT * FROM tournaments WHERE region = ? AND end_date >= ? ORDER BY start_date ASC")
    .all(r, today)
    .map((row) => plain<TournamentRow>(row));

  const nearbyConfigs = config.nearbyRegions
    .map((s) => getRegionHubBySlug(s))
    .filter((x): x is RegionHubConfig => Boolean(x));

  const nearbyRegionNames = nearbyConfigs.map((c) => c.regionName);
  const nearbyTournaments =
    tournaments.length < 4 && nearbyRegionNames.length > 0
      ? db
          .prepare(
            `SELECT * FROM tournaments
             WHERE region IN (${nearbyRegionNames.map(() => "?").join(",")}) AND end_date >= ?
             ORDER BY start_date ASC LIMIT 6`
          )
          .all(...nearbyRegionNames, today)
          .map((row) => plain<TournamentRow>(row))
      : [];

  const allVenues = getAllVenues();
  const venues = allVenues.filter((v) => v.region === r);

  const leagues = db
    .prepare("SELECT * FROM leagues WHERE region = ? ORDER BY id ASC")
    .all(r)
    .map((row) => plain<LeagueRow>(row));

  const programs = db
    .prepare(
      `SELECT * FROM programs
       WHERE region = ? AND status = 'active'
       ORDER BY
         CASE program_type
           WHEN 'hs_feeder_select' THEN 1
           WHEN 'shoe_circuit_aau' THEN 2
           WHEN 'regional_club' THEN 3
           WHEN 'training_academy' THEN 4
           ELSE 5
         END,
         name ASC`
    )
    .all(r)
    .map((row) => plain<ProgramRow>(row));

  const camps = db
    .prepare("SELECT * FROM camps WHERE region = ? ORDER BY start_date ASC")
    .all(r)
    .map((row) => plain<CampRow>(row));

  return {
    config,
    tournaments,
    nearbyTournaments,
    venues,
    leagues,
    programs,
    camps,
    nearbyConfigs,
  };
}
