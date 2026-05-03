# CEAMS Schedule

Web app for the CEAMS clinical schedule: view the calendar, edit assignments,
request changes, and export per-person `.ics` calendars for Outlook.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS
- **Drizzle ORM** + **libSQL** (SQLite locally, Turso in production)
- Server components for reads, REST API routes for writes

## Quickstart (local)

```bash
npm install
npm run db:push      # create local.db with the schema
npm run db:seed      # load the 2025-2026 schedule
npm run dev          # http://localhost:3000
```

`npm run db:reset` wipes `local.db` and re-runs push + seed.
`npm run db:studio` opens Drizzle Studio for browsing the data.

## Routes

| Path | Purpose |
|---|---|
| `/` | Calendar grid (faculty assignments + resident blocks). Click any cell to edit. |
| `/requests` | Submit and approve/reject change requests. |
| `/people` | List all faculty/residents and download per-person `.ics`. |
| `/api/blocks` (PUT) | Create/update/delete a resident block for a (week, person). |
| `/api/faculty-assignments` (PUT) | Update one of the six faculty cells per week. |
| `/api/change-requests` (GET/POST/PATCH) | Submit + decide change requests. |
| `/api/export/[personId]` (GET) | Download `.ics` for one person. |

## Data model

- **people**: faculty (with `fteClinicPct` 40/50/70), residents (with `residentYear`), interns.
- **weeks**: one row per ISO week of the academic year, with `startDate` (Monday) and optional notes (holidays, teaching blocks).
- **blocks**: typed assignments per (week, resident). Types include `primary`, `referral`, `er`, `prof_dev`, `vacation`, `sac_zoo`, `oakland_zoo`, `mmc`, `vet411`, `vet436`, `vet437`, etc.
- **faculty_assignments**: free-text values for the six leftmost columns of the spreadsheet (Primary Faculty, Referral Faculty, ER, Faculty On Call, Resident on Call, Faculty Away).
- **change_requests**: pending/approved/rejected requests with optional auto-apply on approve.

## Rules

Encoded in `src/lib/rules.ts`. The right-hand panel shows live violations:

- **Faculty FTE %**: clinic weeks (primary + referral + ER) must match `fteClinicPct * 52 / 100`.
- **Residents**: 5 weeks vacation, 8 weeks prof dev, primary ≈ referral.
- **Year-1 residents**: 4 wk Sacramento Zoo + 2 wk MMC + at least 1 wk VET437.
- **Year-2 residents**: 4 wk Oakland Zoo + 4 wk Sacramento Zoo + at least 1 wk VET436.

Tweak targets in `src/lib/rules.ts`.

## Hosting (free)

### Vercel + Turso (recommended)

1. Push this repo to GitHub.
2. Create a Turso DB at <https://turso.tech> (free Hobby plan).
3. Get the URL (`libsql://...`) and create an auth token: `turso db tokens create <name>`.
4. Import the repo on Vercel. Add env vars in Project Settings → Environment Variables:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
5. Push the schema and seed once locally against Turso:
   ```bash
   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npm run db:push
   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npm run db:seed
   ```
6. Deploy. Vercel's free Hobby tier hosts the Next.js app.

### Alternatives

- **Cloudflare Pages + D1**: also free; D1 is SQLite-based. Needs a small adapter (swap `@libsql/client` for the D1 binding).
- **Self-host**: anything that runs Node 20+ and serves `next start`. SQLite file works directly if the host has a persistent disk (Render free tier with disk, Fly.io free tier with volume).

## What's built vs. what's next

Built:
- Calendar grid with per-cell edit (faculty text + resident block dropdown).
- Live rule validation in the side panel.
- Per-person summaries with badge counts.
- `.ics` export per person.
- Change request submission + admin approve/reject (auto-applies on approve).
- Seed of the 2025-2026 schedule from the source spreadsheet (best effort — please correct cells in the UI).

Not yet built (good follow-up tasks):
- People editor: add/remove faculty (e.g. new faculty XX at 70%) and create the 2026-2027 cohort with the right resident years.
- Year-cloning: copy a year template, then auto-suggest a draft schedule using the rule constraints.
- Drag-and-drop swap between two cells.
- Auth / per-user identity (right now anyone can edit anything).
- Email notification on change-request decisions.
- A constraint-solver "auto-fill" button for new years.

## Development notes

- `local.db` is gitignored.
- Drizzle migrations live in `drizzle/` (created by `drizzle-kit push`).
- The seed file (`scripts/seed.ts`) is the source of truth for 2025-2026 if you ever need to start over.
