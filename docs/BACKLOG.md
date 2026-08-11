# Backlog — Confrontos

Backlog derived from the product description (a multi-sport fantasy game with
multi-team management and regional matchmaking). Each block below is an issue
ready for GitHub: title, labels, milestone, scope and acceptance criteria.

> **Status:** all 24 items are already implemented in this repository.
> See [`IMPLEMENTATION.md`](IMPLEMENTATION.md) for the item → code → test map.
> This document still stands as the record of scope and acceptance criteria.

- **Create them automatically:** `./scripts/create-github-issues.sh` (dry-run by
  default; `--create` actually publishes).
- **Create them by hand:** copy each block's body into a new issue.

## Assumptions

1. **There is no backend.** The repository is a Nuxt 4 scaffold (`app/`) with
   Jest and Cypress. `CONF-03` creates the domain layer plus in-memory fixtures
   so the UI can evolve without an API; swapping in a real backend is future
   work and is not part of this backlog.
2. **MaterializeCSS** is the design system defined by the product. The
   recommendation is `@materializecss/materialize` v2 (community-maintained fork,
   no jQuery), since `materialize-css` v1 is discontinued and requires jQuery.
3. **Materialize JS components need client-side initialization**
   (`onMounted` / `<ClientOnly>`), because Nuxt renders on the server by default.
4. **Every UI item ships a test.** A new component/page → a Jest test; a user
   flow → a Cypress spec.
5. The three sports (soccer, volleyball, basketball) are **data, not duplicated
   code**: the sport is always a parameter of filtering, ranking and standings.

## Milestones

| Slug | Title | Goal |
|---|---|---|
| M1 | UI Foundation | Materialize, layout, navbar and domain layer |
| M2 | Access and Authentication | Login, session and protected routes |
| M3 | Multi-Team Management | Manager dashboard, registration and team switching |
| M4 | Radar and Regional Matchmaking | Opponent search and challenges |
| M5 | Club Profile | Public showcase, roster, statistics and reputation |
| M6 | Competition Center | Rounds, live scores and standings |
| M7 | Quality and CI | Pipeline, E2E of critical flows, accessibility |

## Labels

| Label | Use |
|---|---|
| `P0` | Blocks the rest of the backlog |
| `P1` | Required for the product to make sense |
| `P2` | Adds value, can wait |
| `infra` | Build, dependencies, types, CI |
| `ui` | Layout, components, styling |
| `auth` | Login and session |
| `teams` | Multi-team management and registration |
| `matchmaking` | Radar, filters, challenges |
| `club-profile` | Club page |
| `competitions` | Rounds and standings |
| `test` | Automated tests |

## Suggested order

`CONF-01` → `CONF-02` → `CONF-03` unblock everything else. Then M2 and M3 in
sequence (the navbar and the dashboard depend on the session and on the active
team). M4, M5 and M6 can run in parallel. M7 can start alongside M2.

---

## M1 — UI Foundation

<!--issue-->
### CONF-01 · Integrate MaterializeCSS into the Nuxt project
<!--meta labels=infra,ui,P0 milestone=M1-->

**Context.** The product defines MaterializeCSS (Material Design) as its design
system, but the project currently has only inline CSS on the welcome page.

**Scope**
- [ ] Add `@materializecss/materialize` (v2, no jQuery) as a dependency.
- [ ] Register the CSS in `nuxt.config.ts` (`css: [...]`) plus the Roboto font
      and Material Icons locally (no external CDN).
- [ ] Create `app/plugins/materialize.client.ts` exposing the initialization of
      the JS components (modal, dropdown, sidenav, select, datepicker).
- [ ] Create `app/assets/css/tokens.css` with the product color variables,
      including an accent color per sport (soccer, volleyball, basketball).
- [ ] Document in the README how to use components that need client-side init.

**Acceptance criteria**
- [ ] `pnpm build` and `pnpm dev` run with no new errors or warnings.
- [ ] A Materialize card and a floating action button (FAB) render correctly on
      the home page, with no flash of unstyled content.
- [ ] No request to an external domain at runtime (font and icons served by the
      app itself).
- [ ] Zero hydration errors in the console under SSR.

**Depends on:** —
<!--/issue-->

<!--issue-->
### CONF-02 · Global layout with a fixed top navbar and main navigation
<!--meta labels=ui,P0 milestone=M1-->

**Context.** Navigation is a horizontal header pinned to the top of the screen,
giving access to every module without covering the work area.

**Scope**
- [ ] Create `app/layouts/default.vue` with a fixed navbar (`nav` +
      `.nav-wrapper`) and a content area with the right offset.
- [ ] Items: **Dashboard**, **My Teams**, **Find Opponents** and
      **Current Round** — marking the active item from the route.
- [ ] Sidenav (hamburger menu) for narrow screens, with the same items.
- [ ] Create `app/layouts/auth.vue` (no navbar) for the login screen.
- [ ] Create the skeleton pages for the routes: `/dashboard`, `/teams`,
      `/radar`, `/round` (placeholder content, title only).

**Acceptance criteria**
- [ ] The navbar stays visible while the page scrolls.
- [ ] The item matching the current route is highlighted.
- [ ] At a viewport of 600px or less the navbar collapses into the sidenav, and
      the sidenav opens and closes.
- [ ] Jest test for the navbar component covering the active state per route.
- [ ] Cypress spec navigating through the four items and checking the URL.

**Depends on:** CONF-01
<!--/issue-->

<!--issue-->
### CONF-03 · Domain model and data layer with fixtures
<!--meta labels=infra,P0 milestone=M1-->

**Context.** With no backend, the whole UI needs a stable, typed data source to
build on. This issue defines the contract a future backend has to fulfill.

**Scope**
- [ ] Types in `app/types/`: `Manager`, `Team`, `Sport`
      (`soccer|volleyball|basketball`), `Gender`, `Category`, `Athlete`,
      `Venue`, `Match`, `Challenge`, `Review`, `Competition`, `StandingsRow`,
      `Region` (neighborhood, city, state, coordinates).
- [ ] Fixtures in `app/data/` with realistic volume: 12+ teams covering the
      three sports, 3+ cities, rosters, past and future matches.
- [ ] Access composables (`useTeams`, `useAuth`, `useMatches`, …) with an
      asynchronous signature, so swapping in `$fetch` does not change consumers.
- [ ] A single configuration point to switch between fixtures and a real API.

**Acceptance criteria**
- [ ] `pnpm build` passes with `typescript` reporting no errors.
- [ ] No component imports a fixture directly — only through a composable.
- [ ] Jest tests for the composables (filter by sport, find by id, empty list).

**Depends on:** —
<!--/issue-->

## M2 — Access and Authentication

<!--issue-->
### CONF-04 · Manager login screen
<!--meta labels=auth,ui,P0 milestone=M2-->

**Context.** Access for credentialed users via username and password.

**Scope**
- [ ] `/login` page using the `auth` layout, with a Materialize card, floating
      inputs and the Confrontos visual identity.
- [ ] Required-field validation and feedback for invalid credentials.
- [ ] Loading state on the button while the request is in flight.
- [ ] "Forgot my password" link as a placeholder (route not implemented yet).

**Acceptance criteria**
- [ ] Submitting with empty fields does not trigger authentication and shows a
      per-field error.
- [ ] Invalid credentials show a message without clearing the typed username.
- [ ] Valid credentials (fixture) redirect to `/dashboard`.
- [ ] Jest test for the validation; Cypress spec for the success and failure paths.

**Depends on:** CONF-02, CONF-03
<!--/issue-->

<!--issue-->
### CONF-05 · Manager session, protected routes and sign out
<!--meta labels=auth,P0 milestone=M2-->

**Scope**
- [ ] `useAuth` composable holding the signed-in manager, with `signIn()`,
      `signOut()` and session persistence across reloads.
- [ ] Global middleware protecting every route except `/login`, redirecting in a
      way that preserves the original destination.
- [ ] Account menu in the navbar (avatar → manager name → Sign out).

**Acceptance criteria**
- [ ] Visiting `/dashboard` with no session redirects to `/login` and, after
      signing in, lands on the intended `/dashboard`.
- [ ] Reloading the page keeps the session.
- [ ] Signing out clears the session and stops the browser back button from
      showing protected content again.
- [ ] Cypress spec covering redirect, persistence and sign out.

**Depends on:** CONF-04
<!--/issue-->

## M3 — Multi-Team Management

<!--issue-->
### CONF-06 · Manager dashboard listing the user's teams
<!--meta labels=teams,ui,P0 milestone=M3-->

**Context.** The product differentiator: one account manages several teams
across different sports. The dashboard is the hub of that multi-team management.

**Scope**
- [ ] `/dashboard` page listing the manager's teams as cards with crest, name,
      sport, category/division and region.
- [ ] Each card summarizes: position in the sport ranking, next match and
      pending challenges.
- [ ] Grouping or filtering by sport when the manager has teams in more than one.
- [ ] Empty state with a FAB/CTA to "Create my first team".

**Acceptance criteria**
- [ ] A manager with teams in three sports sees all three, visually
      distinguished by the sport accent color.
- [ ] A manager with no teams sees the empty state, not a blank list.
- [ ] Clicking a card opens that club's profile.
- [ ] Jest test with fixtures of 0, 1 and N teams.

**Depends on:** CONF-05
<!--/issue-->

<!--issue-->
### CONF-07 · Active-team selector in the navbar
<!--meta labels=teams,ui,P1 milestone=M3-->

**Context.** Switching between teams has to be fluid: the rest of the app
(round, challenges, roster) reacts to the team being managed.

**Scope**
- [ ] Materialize dropdown in the navbar with the manager's teams (crest + name
      + sport).
- [ ] `useActiveTeam` composable persisting the choice.
- [ ] Context-dependent pages (`/round`, challenges) start reflecting the active
      team.

**Acceptance criteria**
- [ ] Switching teams updates `/round` without a full page reload.
- [ ] The active team survives a reload and direct URL navigation.
- [ ] A manager with a single team does not see a redundant selector (or sees it
      disabled).
- [ ] Jest test for the persistence and for consumer reactivity.

**Depends on:** CONF-06
<!--/issue-->

<!--issue-->
### CONF-08 · Team registration and editing
<!--meta labels=teams,ui,P0 milestone=M3-->

**Scope**
- [ ] Multi-step form at `/teams/new` (reused at `/teams/:id/edit`):
      1. **Identity** — official name, crest (upload/preview), official colors,
         founding date.
      2. **Segmentation** — sport, division, category, team style.
      3. **Region** — neighborhood, city, state.
      4. **Home ground** — stadium/arena (name and address).
- [ ] Per-step validation, with forward and backward navigation that never loses
      data.
- [ ] Preview of the club card before confirming.
- [ ] Crest upload limits (format and size) with a clear message.

**Acceptance criteria**
- [ ] It is impossible to advance a step with an invalid required field.
- [ ] Going back one step preserves what was already filled in.
- [ ] On completion the team shows up on `/dashboard` and in the opponent radar.
- [ ] Editing loads the current values and only persists on confirmation.
- [ ] Jest test for the per-step validation; Cypress spec for the full flow.

**Depends on:** CONF-06
<!--/issue-->

## M4 — Radar and Regional Matchmaking

<!--issue-->
### CONF-09 · Radar of member teams (listing)
<!--meta labels=matchmaking,ui,P0 milestone=M4-->

**Scope**
- [ ] `/radar` page listing the platform's teams as cards with crest, name,
      sport, region and team style.
- [ ] Pagination or infinite scroll for large lists.
- [ ] Loading (skeleton), empty-list and error states.
- [ ] Primary action on the card: **Challenge**; secondary: view profile.

**Acceptance criteria**
- [ ] The active team itself never appears as a possible opponent.
- [ ] A card with no crest on file shows a placeholder, not a broken image.
- [ ] A list of 100+ fixtures scrolls without stuttering.
- [ ] Jest test for the listing and the empty state.

**Depends on:** CONF-03, CONF-02
<!--/issue-->

<!--issue-->
### CONF-10 · Opponent search filters
<!--meta labels=matchmaking,P0 milestone=M4-->

**Scope**
- [ ] Filters: sport (soccer/volleyball/basketball), name, location
      (neighborhood, city, state), team style, category and division.
- [ ] Name search with debounce; filters combine with `AND`.
- [ ] Filters mirrored into the query string (shareable URL) and restored when
      the link is opened.
- [ ] "Clear filters" button and a result counter.

**Acceptance criteria**
- [ ] Filtering by sport never returns a team from another sport.
- [ ] Reloading the page with filters in the URL reproduces exactly the same list.
- [ ] A combination with no results shows an empty state suggesting a wider search.
- [ ] Jest tests for the filter function (accents, case, partial, empty).

**Depends on:** CONF-09
<!--/issue-->

<!--issue-->
### CONF-11 · Proximity sorting via geolocation
<!--meta labels=matchmaking,P1 milestone=M4-->

**Context.** Local rivalry is the heart of matchmaking: the manager needs to find
whoever is nearby.

**Scope**
- [ ] Ask for browser geolocation permission, with a manual fallback (pick a
      city/state) when it is denied or unavailable.
- [ ] Distance calculation (Haversine) between the manager's region and the
      teams'.
- [ ] "Nearest first" sorting and a radius filter (e.g. 5/15/50 km).
- [ ] Show the distance on the opponent card.

**Acceptance criteria**
- [ ] A denied permission does not break the radar: it falls back to the manual
      mode with a clear notice.
- [ ] Teams without coordinates on file end up last instead of being discarded.
- [ ] Jest test for the distance calculation with known coordinate pairs.

**Depends on:** CONF-10
<!--/issue-->

<!--issue-->
### CONF-12 · Send a friendly challenge
<!--meta labels=matchmaking,P1 milestone=M4-->

**Scope**
- [ ] Challenge modal, from the radar or the club profile: challenging team (the
      active one), opponent, date/time, venue and message.
- [ ] Validation: compatible sport and category, future date, no clash with an
      already scheduled match.
- [ ] Confirmation with a summary and feedback (Materialize toast).
- [ ] The challenge shows up as "pending" on both teams' schedules.

**Acceptance criteria**
- [ ] A challenge across different sports is blocked with an explicit message.
- [ ] A date in the past is rejected.
- [ ] A duplicate challenge for the same opponent/date is prevented.
- [ ] Jest test for the validation rules; Cypress spec for sending one.

**Depends on:** CONF-09, CONF-07
<!--/issue-->

<!--issue-->
### CONF-13 · Challenge inbox: accept and decline
<!--meta labels=matchmaking,ui,P1 milestone=M4-->

**Scope**
- [ ] `/challenges` page with **Received**, **Sent** and **History** tabs.
- [ ] Accept / decline / cancel actions, plus a counterproposal of date or venue.
- [ ] Pending badge in the navbar and on the dashboard card.
- [ ] Accepting moves the challenge onto both teams' upcoming matches.

**Acceptance criteria**
- [ ] Accepting removes the challenge from "Received" and creates the scheduled
      match.
- [ ] Declining records the reason (optional) and moves it to the history.
- [ ] The pending badge goes to zero when there are no received challenges.
- [ ] Jest test for the challenge state transitions.

**Depends on:** CONF-12
<!--/issue-->

## M5 — Club Profile

<!--issue-->
### CONF-14 · Public club page: identity and segmentation
<!--meta labels=club-profile,ui,P0 milestone=M5-->

**Context.** The team's showcase, reachable by link and used to decide whether to
challenge them.

**Scope**
- [ ] `/teams/:id` page with an institutional header: crest, official name,
      responsible manager, founding date, official colors and region.
- [ ] Segmentation block: sport, division and category.
- [ ] Home ground (stadium/arena) with name and address.
- [ ] Content organized into tabs or sections: Overview, Roster, Statistics,
      Reviews, Matches.
- [ ] Meta tags (title, description, crest image) for sharing.
- [ ] **Challenge** button visible to other managers; **Edit** button for the
      team owner.

**Acceptance criteria**
- [ ] The club's official colors appear in the header without breaking text
      contrast.
- [ ] A nonexistent id returns a handled 404, not a runtime error.
- [ ] The owner sees "Edit" and not "Challenge"; a visitor sees the opposite.
- [ ] Jest test for the rendering and the owner/visitor rule.

**Depends on:** CONF-03, CONF-02
<!--/issue-->

<!--issue-->
### CONF-15 · Roster management
<!--meta labels=club-profile,teams,P1 milestone=M5-->

**Scope**
- [ ] Roster tab listing the signed athletes (name, position, number, photo).
- [ ] Sign an athlete (search the base) and release one, restricted to the owner.
- [ ] Grouping by position appropriate to the sport (goalkeeper/defender in
      soccer, setter/opposite in volleyball, guard/center in basketball).
- [ ] Roster limits per sport enforced.

**Acceptance criteria**
- [ ] A visitor sees the roster read-only, with no editing actions.
- [ ] The positions offered change with the team's sport.
- [ ] Exceeding the roster limit is blocked with a clear message.
- [ ] An empty roster shows an empty state with a CTA for the owner.
- [ ] Jest test for the sport → positions map and for the limit.

**Depends on:** CONF-14
<!--/issue-->

<!--issue-->
### CONF-16 · Club statistics and ranking
<!--meta labels=club-profile,P1 milestone=M5-->

**Scope**
- [ ] Statistics tab with the position in the overall ranking for the sport,
      points percentage, difference and recent form (W/D/L).
- [ ] **Biggest wins** and **worst losses** highlights, with opponent, score and
      date.
- [ ] The ranking is always computed within the sport — never across sports.

**Acceptance criteria**
- [ ] A volleyball team is ranked only against volleyball teams.
- [ ] A team with no matches played shows "no history", not position 0 and no
      division by zero.
- [ ] Ties on points use a documented, stable tiebreaker.
- [ ] Jest tests for the calculation with fixtures: no matches, one match, ties.

**Depends on:** CONF-14
<!--/issue-->

<!--issue-->
### CONF-17 · Reviews between managers
<!--meta labels=club-profile,P2 milestone=M5-->

**Context.** Reputation is what makes scheduling between strangers work.

**Scope**
- [ ] Reviews tab: average rating, distribution and a list of reviews with
      author, rating, comment and date.
- [ ] Submitting a review, allowed only to someone who has already faced the
      team, and only once per match.
- [ ] Sorting (most recent / highest rating) and pagination.
- [ ] Action to report an abusive review.

**Acceptance criteria**
- [ ] A manager who never faced the team cannot review it.
- [ ] A second review for the same match is blocked.
- [ ] No reviews → shows "no reviews yet", not a rating of 0.
- [ ] A manager cannot review their own team.
- [ ] Jest test for the eligibility rules and the average.

**Depends on:** CONF-16
<!--/issue-->

<!--issue-->
### CONF-18 · Match history and schedule
<!--meta labels=club-profile,P1 milestone=M5-->

**Scope**
- [ ] Matches tab with **upcoming matches** (date, time, opponent, venue,
      ground) and **history** (score and result).
- [ ] Filter by period and by competition/friendly.
- [ ] Link to the opponent's profile on every row.
- [ ] Home/away indication.

**Acceptance criteria**
- [ ] Upcoming matches are listed by ascending date; history by descending date.
- [ ] Friendlies accepted in `CONF-13` show up on the schedule.
- [ ] No matches → distinct empty states for schedule and history.
- [ ] Jest test for the ordering and the past/future split.

**Depends on:** CONF-14
<!--/issue-->

## M6 — Competition Center

<!--issue-->
### CONF-19 · Round fixtures per sport
<!--meta labels=competitions,ui,P0 milestone=M6-->

**Scope**
- [ ] `/round` page with the active team's current-round fixtures
      (e.g. "Round 23 Fixtures"), segmented per sport.
- [ ] Navigation between rounds (previous/next) with bounds at both ends.
- [ ] Fixture card: crests, names, score or kickoff time, venue and status
      (scheduled, live, finished).
- [ ] The active team's own fixture highlighted.

**Acceptance criteria**
- [ ] Switching the active team between sports switches the round shown.
- [ ] It is impossible to navigate before round 1 or past the last round.
- [ ] A round with no fixtures shows an empty state.
- [ ] Jest test for the round navigation and the per-sport segmentation.

**Depends on:** CONF-07
<!--/issue-->

<!--issue-->
### CONF-20 · Standings table
<!--meta labels=competitions,P1 milestone=M6-->

**Scope**
- [ ] Standings for the active team's competition: position, points, played,
      W/D/L, difference and points percentage.
- [ ] Columns adapted to the sport (sets in volleyball, baskets in basketball,
      goals in soccer).
- [ ] The active team's row highlighted; the table scrolls horizontally on mobile.
- [ ] Tiebreakers shown to the user.

**Acceptance criteria**
- [ ] Volleyball shows no draw column, since the sport admits no draw.
- [ ] Sorting applies the tiebreakers in the documented order.
- [ ] The table never causes horizontal scrolling on the page, only inside its
      own container.
- [ ] Jest test for the ordering, including a tie on every criterion.

**Depends on:** CONF-19
<!--/issue-->

<!--issue-->
### CONF-21 · Live scores
<!--meta labels=competitions,P2 milestone=M6-->

**Scope**
- [ ] Automatic refresh of score and status for live matches (polling with a
      configurable interval, isolated in a composable so it can be swapped for
      SSE/WebSocket).
- [ ] "Live" indicator and the time of the last update.
- [ ] Pause the refresh while the tab is in the background.
- [ ] Silent recovery from a network failure, warning only after N attempts.

**Acceptance criteria**
- [ ] The score changes on screen without reloading the page.
- [ ] A backgrounded tab fires no requests.
- [ ] A network failure does not wipe the score already on screen.
- [ ] Jest test with fake timers covering interval, pause and resume.

**Depends on:** CONF-19
<!--/issue-->

## M7 — Quality and CI

<!--issue-->
### CONF-22 · CI pipeline on GitHub Actions
<!--meta labels=infra,test,P1 milestone=M7-->

**Scope**
- [ ] Workflow on push and pull request: install with pnpm (cached),
      `pnpm build`, `pnpm test`, `pnpm test:e2e` against the preview.
- [ ] Type-check job.
- [ ] Cypress failure artifacts (screenshots and videos) attached to the run.
- [ ] Document in the README how to reproduce the pipeline locally.

**Acceptance criteria**
- [ ] A pull request with a broken test fails the check.
- [ ] The full pipeline runs in under 10 minutes.
- [ ] Dependency caching shortens subsequent runs.

**Depends on:** CONF-01
<!--/issue-->

<!--issue-->
### CONF-23 · End-to-end suite for the critical flows
<!--meta labels=test,P1 milestone=M7-->

**Scope**
- [ ] Cypress specs covering: sign in → dashboard; create a team; search for an
      opponent with filters; send and accept a challenge; check the round and the
      standings.
- [ ] Custom commands (`cy.signIn()`, `cy.switchTeam()`) and per-test fixture
      seeding.
- [ ] Replace `welcome.cy.ts` once the home page stops being the welcome screen.

**Acceptance criteria**
- [ ] The suite is green locally and on CI.
- [ ] No spec depends on the order of the others.
- [ ] No `cy.wait` with a fixed delay — only waits on observable state.

**Depends on:** CONF-13, CONF-19
<!--/issue-->

<!--issue-->
### CONF-24 · Accessibility and responsiveness
<!--meta labels=ui,P2 milestone=M7-->

**Scope**
- [ ] Review keyboard navigation and visible focus on navbar, sidenav, modals
      and forms.
- [ ] Labels and `aria-*` on inputs, icon buttons and status badges.
- [ ] Minimum AA contrast, including headers that use the club colors.
- [ ] Check the Materialize breakpoints at 360px, 768px and 1440px.

**Acceptance criteria**
- [ ] The sign-in and challenge flows are completable with the keyboard alone.
- [ ] No icon button is left without an accessible name.
- [ ] No page scrolls horizontally at 360px.
- [ ] An accessibility audit reports no critical violations on the main pages.

**Depends on:** CONF-14, CONF-19
<!--/issue-->
