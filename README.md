# PNW Hoops — Washington & Puget Sound Youth Basketball Hub (`pnwhoops.ai`)

Sister project to [PNW Soccer](https://pnwsoccer.ai), built specifically for **Washington State & Puget Sound youth basketball families** (King, Snohomish, Pierce Counties + Centralia's NW Sports Hub I-5 corridor) — covering **both Girls & Boys (Grades 3rd–12th)** from day one.

## Features

- **Tournament Finder (`/`) & Dedicated Tournament Pages (`/tournaments/[slug]`)**: Instant URL-synced filtering by season/qualifier, **Girls / Boys**, **Grade (3rd–12th)**, **Month**, **Region**, **AAU Requirement**, and keyword search, with embedded gym survival guides, gate fee & parking callouts, one-tap `.ics` calendar export, and direct Tourney Machine / Exposure / HoopSource bracket links.
- **This Weekend Live Hub (`/this-weekend`)**: Game-day launchpad surfacing this weekend's WA tournaments, winter feeder league schedules, bracket links, gate fees, parking hacks, and next-weekend preview.
- **Team Season Planner (`/season`)**: Zero-login coach & team manager planner with date-conflict detection, WA State Qualifier tracking, estimated entry-fee budget, WhatsApp/TeamSnap summary copy, and a shareable parent season packet with live `webcal://` calendar subscription.
- **WA Youth Basketball 101 & Interactive Path Matcher (`/guide`)**: New-parent onboarding matcher (region, grade, division, track) + dual-season calendar guide and Road to WA State Middle School Championships explainer.
- **Camps, Clinics & School-Break Hoops (`/camps`)**: Filterable directory of WA Winter Break, Mid-Winter Break, Spring Break, Summer camps, and year-round skills/shooting clinics.
- **Puget Sound Multi-Court Gym Guides (`/venues` & `/venues/[slug]`)**: Survival guides for Pacific Courts (Newcastle), Eastside Basketball Club (Redmond), Bellevue College, NW Sports Hub (Centralia), Mount Si HS, Auburn Riverside HS, Issaquah HS, Interlake HS, Mercer Island PEAK, Snohomish WESCO Gyms, and HUB Sports Center (Spokane).
- **Clubs, Academies & HS Feeders (`/programs`)**: Transient-safe directory of WA shoe-circuit AAU clubs (NW Blazers, FOH Seattle, Seattle Rotary, WA Supreme), academies (LocalHoops, ECBA), tournament operators, and KingCo/WESCO/South Sound HS feeder select programs — with freshness badges and clean merged-program handling (e.g., Tree of Hope → Northwest Blazers).
- **Winter Select Leagues (`/leagues`)**: Eastside Travel League (ETL), ETL Cascade (B), WESCO Youth Basketball League, South End Feeder League, PEAK Winter Feeder League, LocalHoops Leagues, and South Sound Select.
- **Tryout Windows (`/tryouts`)**: Dual-cycle calendar separating Spring/Summer AAU club tryouts (Jan–Mar) from Fall/Winter HS Feeder Select tryouts (Sept–Oct).
- **My Family Hub (`/my-family`)**: Save zero-PII household filter presets (grade/gender/region), subscribe to live auto-updating `webcal://` calendar feeds, pin upcoming tournaments & favorite clubs/feeders into one combined `.ics` download + shareable cross-device Sync Link + optional Google & Microsoft OAuth 2.0 + PKCE cloud sync.
- **Local Partnerships (`/sponsors`)**: Regional presenting partner media kit with cookie-free first-party impression/click tracking and CLI management (`npm run sponsors`).
- **Community Flywheel**: Built-in **Submit Event / Tryout** and **Feedback** modals persisted to SQLite WAL (with optional AMX email routing).

## Local Development

```bash
npm install
npm run sync:seed
npm run dev
# Opens on http://localhost:3457
```

### Managing Local Sponsors

```bash
npm run sponsors -- list
npm run sponsors -- add --name "Eastside Shooting Lab" --tagline "Small-group guard skills 5 min from Pacific Courts" --url "https://example.com" --regions "Eastside" --slot hub_banner
npm run sponsors -- report
npm run sponsors -- pause eastside-shooting-lab
```

## Youth Privacy

Zero player names, zero individual player stats/rankings, and zero rosters — organizations, grades, venues, and public tournament schedules only.

## License

Licensed under the [PolyForm Noncommercial License 1.0.0](./LICENSE).
