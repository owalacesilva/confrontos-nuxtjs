# Implementation — from backlog to code

A map from every item in [`BACKLOG.md`](BACKLOG.md) to the files that implement
it and the tests that cover it. All 24 items are implemented.

## M1 — UI Foundation

| Item | Files | Tests |
|---|---|---|
| **CONF-01** MaterializeCSS | `nuxt.config.ts` (css: Materialize v2 + local Roboto and Material Icons), `app/plugins/materialize.client.ts`, `app/assets/css/tokens.css`, `app/types/materialize.d.ts` | `pnpm build`, `pnpm typecheck` |
| **CONF-02** Fixed navbar and layout | `app/components/AppNavbar.vue`, `app/layouts/default.vue`, `app/layouts/auth.vue`, `app/app.vue` | `cypress/e2e/access.cy.ts`, `club-profile.cy.ts` |
| **CONF-03** Domain and fixtures | `app/types/index.ts`, `app/data/rules.ts`, `app/data/fixtures.ts`, `app/data/db.ts`, `app/composables/*` | `test/data/fixtures.test.ts` (referential integrity, determinism) |

## M2 — Access and Authentication

| Item | Files | Tests |
|---|---|---|
| **CONF-04** Login screen | `app/pages/login.vue` | `cypress/e2e/access.cy.ts` (empty fields, invalid credentials preserving the username, success) |
| **CONF-05** Session and protected routes | `app/composables/useAuth.ts`, `app/middleware/auth.global.ts`, `app/plugins/persistence.client.ts`, account menu in `AppNavbar.vue` | `cypress/e2e/access.cy.ts` (redirect with return, persistence across reload, sign out) |

## M3 — Multi-Team Management

| Item | Files | Tests |
|---|---|---|
| **CONF-06** Manager dashboard | `app/pages/dashboard.vue`, `app/components/TeamCard.vue`, `app/components/EmptyState.vue` | `cypress/e2e/dashboard.cy.ts` (three sports, filter, `rookie` empty state) |
| **CONF-07** Active-team selector | `app/composables/useActiveTeam.ts`, `AppNavbar.vue` (dropdown), `app/pages/teams/index.vue` | `dashboard.cy.ts` (switching teams switches the competition), `round.cy.ts` |
| **CONF-08** Registration and editing | `app/components/TeamForm.vue`, `app/pages/teams/new.vue`, `app/pages/teams/[id]/edit.vue`, `useTeams.ts` | `dashboard.cy.ts` (per-step validation, back preserves data, full registration) |

## M4 — Radar and Regional Matchmaking

| Item | Files | Tests |
|---|---|---|
| **CONF-09** Radar listing | `app/pages/radar.vue` (loading skeleton, pagination, active team excluded) | `cypress/e2e/radar.cy.ts` |
| **CONF-10** Filters | `app/utils/radar.ts`, `app/components/RadarFilters.vue` | `test/utils/radar.test.ts` (accents, case, partial, AND, query round-trip), `radar.cy.ts` |
| **CONF-11** Proximity | `app/utils/geo.ts`, `app/composables/useGeolocation.ts`, fallback block in `RadarFilters.vue` | `test/utils/geo.test.ts` (Haversine, coordinate-less teams last, radius) |
| **CONF-12** Send a challenge | `app/utils/challenge.ts`, `app/components/ChallengeModal.vue`, `app/composables/useChallenges.ts` | `test/utils/challenge.test.ts` (sport, category, past date, duplicates, clash), `challenges.cy.ts` |
| **CONF-13** Challenge inbox | `app/pages/challenges.vue`, `useChallenges.ts` (accept/decline/cancel/counter), badge in `AppNavbar.vue` | `test/utils/challenge.test.ts` (grouping and pending count), `challenges.cy.ts` |

## M5 — Club Profile

| Item | Files | Tests |
|---|---|---|
| **CONF-14** Public showcase | `app/pages/teams/[id]/index.vue`, `app/components/TeamCrest.vue`, `SportChip.vue`, public route in `auth.global.ts` | `cypress/e2e/club-profile.cy.ts` (no session, owner vs visitor, 404, tab in the URL) |
| **CONF-15** Roster | `app/components/RosterList.vue`, `app/utils/roster.ts`, `app/composables/useRoster.ts` | `test/utils/roster.test.ts` (positions per sport, limit, unique number), `club-profile.cy.ts` |
| **CONF-16** Statistics and ranking | `app/utils/standings.ts`, statistics tab in `teams/[id]/index.vue`, `useMatches.ts` | `test/utils/standings.test.ts` (no matches, one match, ties, ranking within the sport only) |
| **CONF-17** Reviews | `app/utils/review.ts`, `app/components/ReviewsPanel.vue`, `RatingStars.vue`, `useReviews.ts` | `test/utils/review.test.ts` (eligibility, average, reporting) |
| **CONF-18** Schedule and history | `useMatches.ts` (`upcomingMatches`/`pastMatches`), `app/components/MatchCard.vue`, matches tab | `test/data/fixtures.test.ts` (status/score consistency), `club-profile.cy.ts` |

## M6 — Competition Center

| Item | Files | Tests |
|---|---|---|
| **CONF-19** Round fixtures | `app/pages/round.vue`, `app/composables/useCompetitions.ts` | `cypress/e2e/round.cy.ts` (current round, bounds, highlight) |
| **CONF-20** Standings | `app/components/StandingsTable.vue`, `app/utils/standings.ts`, `app/data/rules.ts` | `test/utils/standings.test.ts`, `round.cy.ts` (volleyball without a draw column) |
| **CONF-21** Live scores | `app/composables/useLiveScores.ts`, status bar in `round.vue` | `test/data/fixtures.test.ts` (a live match exists), `round.cy.ts` |

## M7 — Quality and CI

| Item | Files | Tests |
|---|---|---|
| **CONF-22** CI | `.github/workflows/ci.yml` (typecheck + jest + build; e2e in a separate job with failure artifacts), `typecheck` script, `docker-compose.yml` (`test` service) | — |
| **CONF-23** E2E suite | `cypress/e2e/*.cy.ts`, `cypress/support/commands.ts` (`cy.signIn`, `cy.switchTeam`, `cy.signOut`), `data-cy` attributes across the screens | the suite itself |
| **CONF-24** Accessibility and responsiveness | visible focus, skip link, `aria-*` and `aria-current` across the screens; `tokens.css` (breakpoints, `prefers-reduced-motion`, `.table-scroll`) | manual review |

## What is out of scope

- **Backend.** There is no API: `app/data/db.ts` serves the in-memory fixtures
  and `persistence.client.ts` writes them to localStorage. The contract a backend
  has to fulfill lives in `app/types/index.ts`.
- **Password recovery.** The link exists on the login screen and states that it
  is not available in this version.
- **Automated accessibility audit.** The CONF-24 review was manual; there is no
  axe/Lighthouse job in CI.
