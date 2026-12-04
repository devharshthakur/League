# work.md — Project Context Handoff

> Private working notes. Not tracked by git (see `.gitignore`). Paste this at the start of a new session to resume.
>
> **Rewritten 2026-10-16:** direction changed from single-player saves to a **hosted website with shared saves** — friends join your career with an invite code (F1 25 two-player-career style). The `save` table **keeps its name** and evolves (`hostUserId`, `inviteCode`, `status`).

## What we're building

A **hosted website** for playing shared eFootball / EA FC leagues with friends — an *eFootball / EA FC companion tracker*, not a football manager and not a team builder. The third-party games give players exhibition matches but no real tournament/career structure; this app fills that gap.

**The core loop (shared saves):** a user creates a **save**, invites friends with a code/link, everyone picks a team in the same league, and then plays a **shared career** together — like the two-player career in EA F1 25 (one championship, each playing their own events). Each member plays their own fixtures in eFootball / EA FC (vs the AI, or vs each other in an online friendly), feeds the score back, and the app simulates every other fixture and keeps one shared table. Season after season. A save with a single member is the solo career mode for free.

**Non-goals:** no match gameplay, no deep football-manager sim, and **no user-created teams** — every club comes from the seeded, system catalog.

## Locked decisions

| Area | Decision |
|---|---|
| Distribution | **Hosted website** (deployed). Local/offline single-user mode: dropped |
| Repo | Monorepo, pnpm workspaces |
| Layout | `apps/` + `packages/` |
| Server | TypeScript + Express + `pg` (node-postgres) + **raw SQL** (no ORM) |
| Database | PostgreSQL 16 via Docker Compose (+ Adminer), host port **5433** |
| Migrations | Numbered `.sql` + hand-rolled runner. **Pre-release: amend 001/002 in place — no 003 yet** |
| Client | React + Vite + TS + Tailwind + TanStack Query + React Router. **Not scaffolded yet** |
| Auth | Email + password (argon2), HMAC-signed httpOnly cookie sessions. **Mandatory** — multiplayer needs identity + attribution. Google OAuth later |
| Save | Table keeps the name `save`. `userId` → `hostUserId`; keeps `#1/#2` numbering as `UNIQUE(hostUserId, number)`; adds `inviteCode` + `status (lobby → active → archived)`; **drop `userTeamId`** → N human teams live in `saveMember` |
| Membership | One team per member, unique per save, all in the **same league (v1)**, capacity = league size |
| Host powers | Automate a member's results / remove a member / force-advance a matchday — **host-only**, every action written to `saveEvent` |
| Human fixtures | Never auto-simulated unless the member is automated or the host force-advances. AI-vs-AI sims when a matchday's human fixtures are resolved |
| Advance | **Frontier rule**: the table advances through the earliest matchday with a pending human fixture. Members may play ahead; results wait at the frontier |
| Ratings | `attackRating` / `defenseRating` / `midfieldRating`; **baseline on `team`** (seeded), **live + evolving on `seasonTeam`** |
| Fixtures | Auto-generated (round-robin, circle method, bye for odd teams) |
| Standings | **Computed on read, never stored** |
| Teams | Preset / system only |
| Logos | Generated from name/color (no file uploads) |
| Identifiers | Unquoted camelCase in DDL (`hostUserId` → stored lowercase). Query code reads **lowercase result keys** (`rows[0].userid`). No quoted identifiers, no aliases |
| Scope v1 | Domestic league only; custom competitions + UCL later |
| Commands | Run from root with `pnpm --filter …` (as currently written) |

## Domain hierarchy

```
User ──hosts / joins──▶ Save (the career) ──▶ Season ──▶ Competition (system league)
                        │                                 └─ SeasonTeam (per-season ratings)
                        ├─ hostUserId                                      └─ Fixture ──▶ Result ──▶ Standings (computed on read)
                        ├─ inviteCode / status / rngSeed
                        ├─ SaveMember (userId, teamId, status, autoSim)   ← one per human player
                        └─ SaveEvent (actorUserId, type, payload)         ← audit log + activity feed
```

## Save mode (career for 1..N humans)

### Flow
1. Register / log in.
2. Create a save: name + pick a system league → generated invite code (`lobby` state).
3. Friends join via code/link while the save is in lobby.
4. Each member picks one team from the save's league — must be free (`UNIQUE(saveId, teamId)`).
5. Host starts the career → season 1 created, fixtures generated, status `active`. No joining after start (next-season joins deferred).
6. Each member plays their own fixture in eFootball / EA FC and enters the result from their own device. A member-vs-member fixture is arranged externally (online friendly or in person); either member may enter it (v1 — honor system; confirmation/disputes deferred).
7. AI fixtures simulate per the frontier rule; the table is shared and resolves as matchdays complete.
8. Season end → ratings evolve, next season begins. Promotion/relegation + UCL later.

### Invite code (a column on `save`: `inviteCode`)
- Generated server-side with `crypto.randomBytes`, ~8 chars from an unambiguous alphabet (`23456789abcdefghjkmnpqrstuvwxyz`) — never derived from `saveId` or `number` (must be unguessable).
- `UNIQUE` globally; retry on collision. Regenerate = one `UPDATE` (old code dies → free revocation).
- Join lookup normalizes input (trim, lowercase): `WHERE inviteCode = $1 AND status = 'lobby'`. Rate-limit the join endpoint.

### Frontier (sim) rule — the heart of async multiplayer
- A fixture is **human** if either team belongs to an active member of the save.
- Human fixtures are **never** auto-simulated (unless that member is automated or the host force-advances the matchday).
- **AI-vs-AI fixtures simulate once all human fixtures in that matchday are resolved.**
- The table advances through the **earliest matchday that still has a pending human fixture**. Members can play ahead; their entered results just wait at the frontier.
- The save dashboard must surface the bottleneck: *"League waiting on: Arjun (matchday 7 vs AI)"*.
- `result.source = 'user' | 'simulated'`; `result.enteredByUserId` records who entered a user result (attribution).

### Host moderation (all host-only, all written to saveEvent)
| Action | Effect |
|---|---|
| Automate a member's results | Sets `autoSim`; their pending + future fixtures simulate until turned off. The member can also hit **"I'm back"** to reclaim control |
| Remove a member | For genuinely gone members; their team stays in the league and runs on AI permanently |
| Force-advance a matchday | One-shot: sims that matchday's lagging human fixtures only |

Consent is **social** (host asks the friend on WhatsApp); the app provides the mechanism + the audit trail. In-app automation requests/notifications are deferred.

### Sim model (how AI fixtures produce realistic-but-unpredictable scores)
Ratings are 0–100. Baseline seeded from ClubElo (~75 = average top-flight, ~90 elite). Ratio model, not additive:
```
ATT = att / 75 ; DEF = 75 / def            // higher def ⇒ fewer goals conceded
xG_home = BASE_HOME * ATT(home) * DEF(away) * MID_edge   // BASE_HOME ≈ 1.35
xG_away = BASE_AWAY * ATT(away) * DEF(home) / MID_edge   // BASE_AWAY ≈ 1.10
MID_edge = clamp(1 + K_MID * (midHome - midAway)/100, 0.7, 1.3)   // K_MID ≈ 0.5
```
- Clamp each xG to `[0.15, 4.5]`.
- Calibration targets: ~2.6–2.8 goals/game; home win ~45% / draw ~25% / away ~30%; a ~15-pt gap ⇒ favourite ~65–70%, upsets still possible.
- Sample goals with **Poisson** (Knuth's algorithm).
- **Determinism:** derive the PRNG (mulberry32) **per fixture** from `(save.rngSeed, fixtureId)` so sim results never depend on sim order and re-sims are identical.

### How ratings evolve (baseline vs live)
- `team.*` = frozen baseline (seeded), never changes during play.
- `seasonTeam.*` = live value for that season; the sim reads this; it evolves.
- Season end: compute each team's new rating from performance → next season's `seasonTeam` row (old row stays as history).
- Caveat: `seasonTeam` is keyed `(team, competition)`. Fine while a team is in one league; when cups/UCL arrive, the live rating should move to a `saveTeam(saveId, teamId, …)` table and `seasonTeam` becomes membership only.

### Advance / result-entry semantics (target)
- `POST /fixtures/:fixtureId/result` → insert the user result, then simulate all newly-resolvable AI fixtures — one transaction, idempotent (only insert where no result exists).
- Season ends when no human fixtures remain pending and every AI fixture has a result.
- "Waiting on" is a query the save dashboard reads (no cron, no background jobs).
- Server-side only.

### Endpoint sketch (for route building)
```
POST   /auth/register  /auth/login  /auth/logout   GET /auth/me
GET    /saves                          (my saves: hosted + joined)
POST   /saves                          (create: name + league)
POST   /saves/join                     (by inviteCode)
GET    /saves/:saveId                  (members, status, waiting-on)
POST   /saves/:saveId/team             (member picks/claims their team)
POST   /saves/:saveId/start            (host)
POST   /saves/:saveId/members/:userId/automate   (host;  on/off)
DELETE /saves/:saveId/members/:userId            (host;  remove)
POST   /saves/:saveId/matchdays/:n/force-sim     (host;  one matchday)
POST   /fixtures/:fixtureId/result
GET    /saves/:saveId/fixtures   /saves/:saveId/standings
```

### Schema notes (current → target)
- **Evolve `001_init.sql` in place** (pre-release, dev-only data):
  - `save`: `userId` → `hostUserId`; keep `number` + `UNIQUE(hostUserId, number)`; keep `mode` (`'career'` only in use; sandbox later); add `inviteCode text NOT NULL UNIQUE` and `status ('lobby' | 'active' | 'archived')`; **drop `userTeamId`** (→ `saveMember`); keep `rngSeed`, `currentSeasonId`.
  - New tables: `saveMember(saveId, userId, teamId, status, autoSim)` — including the host's own row; `saveEvent(saveId, actorUserId, type, payload, createdAt)`.
  - `result` gains `enteredByUserId` (nullable — null for simulated).
  - `season.saveId` already references `save` — no rename anywhere.
  - Missing `;` after the `session` table — ✅ fixed 2026-10-16.
- **Identifier convention (locked):** DDL stays unquoted camelCase (`hostUserId` → stored `hostuserid`); query code reads lowercase result keys. No quotes, no aliases.
- **Open question:** the `session` table exists but sessions are stateless HMAC cookies (`utils/session.ts`). Decide during the 001 evolution — recommend **dropping the table** (add DB sessions later only if revocation is needed).
- `002_indexes.sql`: re-point — drop `idx_save_user_team_id`; add saveMember(saveId), saveMember(userId), saveEvent(saveId, createdAt). `inviteCode UNIQUE` already creates its index.
- `team` has **no league column** — league → teams mapping lives in `PRESET_TEAM[].league` (shared constants), read when a save starts. Deliberate shortcut; revisit if custom competitions arrive.
- `competition` stays global: `isSystem` + `ownerId` + CHECK (system ⇒ no owner / custom ⇒ owner required) — **already fixed** in 001.
- `saveEvent.type` examples: `member_joined`, `member_left`, `team_picked`, `career_started`, `result_entered`, `results_automated`, `member_removed`, `matchday_forced`, `season_ended`.
- Standings are never stored.

## Data model (tables)

`users` → `save` (hostUserId, inviteCode, status, rngSeed; `currentSeasonId` FK added after `season` exists) → `saveMember` (saveId, userId, teamId, status, autoSim) + `saveEvent` (saveId, actorUserId, type, payload, createdAt) → `season` (saveId) → `seasonCompetition` (points; tiebreakers[]) → `seasonTeam` (per-season ratings) → `fixtures` (leg nullable, matchDay) → `result` (PK fixtureId, one per fixture; source; enteredByUserId).

## Milestones

1. Evolve 001/002 for the shared-save model; keep seed working
2. Auth end-to-end (bug pass ✅ done; routes, validation, error handler, mount remain) ▶ first vertical slice
3. Pure domain + Vitest: scheduleGenerator, tiebreakers, save frontier helpers
4. simEngine + tests (pure; needed before results can sim)
5. Save API: create / join / pick team / start + host moderation + saveEvent
6. Fixtures / results / standings API (frontier sim on result entry)
7. Client: auth → save lobby → save dashboard → fixtures/score entry → standings
8. Season advance: ratings evolution + qualification
9. Later: UCL, notifications (waiting-on / automation), Google OAuth, email invites, result confirmation, mid-season join, public save discovery, server Dockerfile + deploy

## Collaboration mode

**The user writes all business logic themselves** (learning project). The assistant:
- provides specs (file purpose, inputs/outputs, edge cases, acceptance criteria)
- reviews the user's code and flags bugs/patterns
- answers questions

Boilerplate/config may be generated or handed over verbatim.

## Progress log

### Done
- `docker-compose.yml` — Postgres 16 (`league-db`, host **:5433**) + Adminer (:8080), volume `pgdata`.
- Root scaffold: `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `README.md`, `package.json` (root scripts, `pnpm@12.8.1`; `dev` now `pnpm -r --parallel dev`).
- `packages/shared` — `constants.ts` (points, tiebreakers, `TEAMS_PER_LEAGUE_MIN/MAX`, `PRESET_COMPETITION` ×6, `PRESET_TEAM` 114 clubs with league + 3 ratings), `index.ts`; `types.ts` + `schema.ts` exist (revisions pending — see below).
- `apps/server` scaffold — `config.ts` (validates DATABASE_URL + SESSION_SECRET, PORT, NODE_ENV), `db/pool.ts`, `vitest.config.ts`, `main.ts` (boots + listens).
- `db/migrate.ts` — numbered runner with ledger + one transaction per file.
- `db/migrations/001_init.sql` — core tables (owner CHECK fixed; `;` after `session` fixed); shared-save evolution still pending.
- `db/migrations/002_indexes.sql` — indexes (re-pointing pending after the evolution).
- `db/seed.ts` — bulk-inserts PRESET_TEAM + PRESET_COMPETITION (`unnest` + `ON CONFLICT` + transaction).
- Auth pieces: `utils/password.ts` (argon2), `utils/session.ts` (HMAC-signed httpOnly cookie, 7d TTL), `middleware/auth.ts` (`requireAuth` → `req.user`), `utils/ApiError.ts`, `utils/ApiResponse.ts`.
- **Fix pass (2026-10-16):**
  - `db/queries/user.ts` — cookie name now `SESSION_COOKIE` (was `config.sessionSecret`), `PasswordHash` awaited, `rows.length` existence checks, `rows[0]` guards, sign-in is one query with existence check **first**, lowercase key access (`userid`, `passwordhash`), junk imports removed, sign-in returns 200.
  - `001_init.sql` — missing `;` after `session` table added.
  - `schema.ts` — `z.number()` → `z.number().int().min(0)` for goals (`z.email()` was already fine).
  - `userLogOut` is still an empty stub (route work, see #34).

### In progress / known bugs (next)
- **001/002 evolution** for the shared-save model (schema notes above) — the big remaining DB change. `save` → `hostUserId`, `inviteCode`, `status`; drop `userTeamId`; add `saveMember` + `saveEvent`; `result.enteredByUserId`.
- **`utils/password.ts`** — `HashedPasswordCheck` both returns boolean **and** throws; sign-in currently relies on the throw. Revisit (recommended: return false, let the route own the 401).
- **`schema.ts` (shared)** — `userInput` needs a `password` field + request/entity split (it currently includes server-generated `userId`/`createdAt`); `saveInput` → create/join-save schemas.
- **`types.ts` (shared)** — `Save` → shared-save shape (`hostUserId`, no `userTeamId`); add `SaveMember` / `SaveEvent`; `Fixture.matchday` vs DB `matchDay` — the returned SQL key is `matchday`.
- **`app.ts`** — `cookieParser()` mounted twice; no routers or error handler mounted; only `/` and `/db-check`.
- **`.env.example` is missing** — README references it; add DATABASE_URL (port 5433), SESSION_SECRET, PORT.
- README is stale (still describes single-user saves) — update once the save API lands.
- **Then:** auth routes end-to-end → pure domain engine → save schema/API.

## File structure (target)

```
League/
├─ docker-compose.yml / package.json / pnpm-workspace.yaml / tsconfig.base.json / .env.example
├─ apps/
│  ├─ server/  (@league/server)
│  │  ├─ db/ migrations/ (001 init, 002 indexes) · seed.ts · migrate.ts
│  │  └─ src/
│  │     ├─ main.ts · app.ts · config.ts · types.ts
│  │     ├─ db/pool.ts · db/queries/ (user, saves, saveMembers, saveEvents,
│  │     │                          season, seasonCompetition, team, fixture, result, standings)
│  │     ├─ domain/ (scheduleGenerator, tiebreakers, simEngine, saveAdvance,
│  │     │           seasonAdvance, qualification, validation)
│  │     ├─ routes/ (auth, saves, saveMembers, seasons, seasonCompetitions, fixtures)
│  │     ├─ middleware/ (auth, validate, errorHandler)
│  │     ├─ utils/ (password, session, ApiError, ApiResponse)
│  │     └─ tests/ (scheduleGenerator, tiebreakers, simEngine, saveAdvance, qualification)
│  └─ client/  (@league/client — not scaffolded yet)
│     └─ src/ pages/ (Login, Register, Dashboard, NewSave, JoinSave, SaveLobby,
│                 SavePage, Fixtures, Standings)
│          components/ (Layout, SaveCard, MemberList, InviteCode, FixtureRow,
│                       ScoreInput, StandingsTable)
│          api/ (client, auth, saves, fixtures) · hooks/useAuth · lib/format · styles/index.css
└─ packages/shared/  (index.ts, types.ts, schema.ts, constants.ts)
```

## Build order

Single global order. Each phase only depends on phases above it. **Config → DB/SQL → pure domain + tests → queries → routes → client.** Never build a client screen before its server endpoint exists.

### Phase 0 — Root scaffold
- [x] 1. `docker-compose.yml`
- [x] 2. `pnpm-workspace.yaml`
- [x] 3. `tsconfig.base.json`
- [ ] 4. `.env.example` — **missing** (README references it)
- [x] 5. `.gitignore`
- [x] 6. root `package.json`
- [x] 7. `README.md` — exists but stale; refresh when the save API lands

### Phase 1 — `packages/shared` (the contract)
- [x] 8. `package.json`
- [x] 9. `tsconfig.json`
- [x] 10. `constants.ts` — points, tiebreakers, limits, PRESET_TEAM (league + 3 ratings), PRESET_COMPETITION
- [x] 11. `schema.ts` — exists; `z.number()` ✅ fixed; still: password on `userInput`, save create/join schemas
- [x] 12. `types.ts` — exists; `Save` is still single-team; add `SaveMember`/`SaveEvent`
- [x] 13. `index.ts`

### Phase 2 — Server bootstrap
- [x] 14. `package.json`
- [x] 15. `tsconfig.json`
- [x] 16. `vitest.config.ts`
- [x] 17. `config.ts`
- [x] 18. `db/pool.ts`
- [x] 19. `main.ts` — boots + listens (routers not mounted yet)
- [ ] 20. `src/types.ts` — server-local types (`AuthedRequest`)

### Phase 3 — Database
- [x] 21. `001_init.sql` — evolve `save` (`hostUserId`, `inviteCode`, `status`; drop `userTeamId`) + add `saveMember`/`saveEvent` + `result.enteredByUserId` (`;` after `session` ✅ fixed)
- [x] 22. `db/migrate.ts`
- [x] 23. `002_indexes.sql` — re-point to save tables
- [x] 24. `db/seed.ts`

### Phase 4 — Pure domain, part 1 (test-first, no DB/HTTP)
- [x] 25. `domain/scheduleGenerator.ts` — circle method, double RR, bye, matchdays
- [ ] 26. `tests/scheduleGenerator.test.ts`
- [x] 27. `domain/tiebreakers.ts` — ordered tiebreaker sorting
- [ ] 28. `tests/tiebreakers.test.ts`
- [ ] 29. `domain/validation.ts`
- [ ] 30. `domain/saveAdvance.ts` — `isHumanFixture`, `simulatableFixtures`, `waitingOn`

### Phase 5 — Auth (first end-to-end vertical slice)
- [x] 31. `utils/password.ts`
- [x] 32. `utils/session.ts`
- [x] 33. `db/queries/user.ts` — signup/signin fixed (2026-10-16)
- [x] 34. `routes/auth.ts` — register/login/logout/me (handlers move out of queries)
- [x] 35. `middleware/auth.ts`
- [x] 36. `middleware/validate.ts` — zod
- [x] 37. `middleware/errorHandler.ts` — ApiError → JSON
- [x] 38. `app.ts` — mount routers + error handler, single cookieParser
- [x] ▶ **Milestone:** register/login works end-to-end

### Phase 6 — Sim engine (pure, needed before results)
- [ ] 39. `domain/simEngine.ts` — mulberry32 per fixture + Poisson + 3-rating xG
- [ ] 40. `tests/simEngine.test.ts` — determinism + favourite win-rate sample

### Phase 7 — Saves & domain API
- [ ] 41. `queries/saves.ts` — create, find by invite code, status transitions
- [ ] 42. `queries/saveMembers.ts` — join, team pick + uniqueness, status, autoSim
- [ ] 43. `queries/saveEvents.ts` — append + list
- [ ] 44. `routes/saves.ts` — create/join/get/start (host check server-side)
- [ ] 45. `routes/saveMembers.ts` — pick team, automate, remove, force-sim (host-only)
- [ ] 46. `queries/seasons.ts`
- [ ] 47. `queries/seasonCompetitions.ts`
- [ ] 48. `routes/seasons.ts` + `seasonCompetitions`
- [ ] 49. `queries/teams.ts` — league roster from PRESET_TEAM at save start
- [ ] 50. `queries/fixtures.ts` — uses scheduleGenerator
- [ ] 51. `queries/results.ts` — idempotent insert + frontier sim transaction
- [ ] 52. `queries/standings.ts` — computed-on-read aggregation
- [ ] 53. `routes/fixtures.ts` — result entry + standings

### Phase 8 — Client
- [ ] 54–62. scaffold: package.json, tsconfig, vite, tailwind, postcss, index.html, styles, lib/format, main, App
- [x] 63. `router.tsx` — routes + auth guards
- [ ] 64. `api/client.ts` — fetch wrapper
- [ ] 65. `hooks/useAuth.ts`
- [ ] 66. `api/auth.ts`
- [x] 67. `pages/LoginPage.tsx`
- [x] 68. `pages/RegisterPage.tsx`
- [ ] 69. `components/Layout.tsx`
- [ ] 70. `pages/DashboardPage.tsx` — my saves (hosted + joined)
- [ ] 71. `api/saves.ts`
- [ ] 72. `pages/NewSavePage.tsx` — name + league
- [ ] 73. `pages/JoinSavePage.tsx` — invite code
- [ ] 74. `pages/SaveLobbyPage.tsx` — invite code, members, team picks, host start
- [ ] 75. `pages/SavePage.tsx` — members, waiting-on, moderation controls
- [ ] 76. `api/fixtures.ts`
- [ ] 77. `pages/FixturesPage.tsx`
- [ ] 78. `components/FixtureRow.tsx`
- [ ] 79. `components/ScoreInput.tsx`
- [ ] 80. `pages/StandingsPage.tsx`
- [ ] 81. `components/StandingsTable.tsx`
- ▶ **Pattern:** `api/` hook → page → its components

### Phase 9 — Season advance & qualification
- [ ] 82. `domain/qualification.ts` + `tests/qualification.test.ts`
- [ ] 83. `queries/qualification.ts` — `ROW_NUMBER()` top-N
- [ ] 84. `domain/seasonAdvance.ts` — ratings evolution + next season + history

### Phase 10 — Deferred
- [ ] UCL league phase + knockout bracket
- [ ] Notifications: waiting-on nudges, automation notices
- [ ] Google OAuth
- [ ] Server Dockerfile + deployment
- [ ] Result confirmation/disputes, mid-season join, public save discovery, email invites

## Commands

```bash
# pnpm (global, one-time)
corepack enable && corepack prepare pnpm@latest --activate

# workspace
pnpm install

# database  (Postgres is on host port 5433)
docker compose up -d
docker compose ps
docker compose down

# migrate / seed / dev
pnpm migrate                                        # root script → @league/server migrate
pnpm --filter @league/server exec tsx db/seed.ts
pnpm dev                                            # root → pnpm -r --parallel; runs server now, client automatically once scaffolded
```

Adminer: http://localhost:8080 — System `PostgreSQL`, Server `db`, User `league`, Password `league`, DB `league`.
`DATABASE_URL` from the host machine must point at **localhost:5433**.

## Environment versions

- Node v24.19.0
- pnpm 12.8.1
- zod 4.6.5
- typescript 7.0.2
- PostgreSQL 16 (Docker)
