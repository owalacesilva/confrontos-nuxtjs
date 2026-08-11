<script setup lang="ts">
import { categoryLabel, genderLabel, rulesFor, styleLabel } from '~/data/rules'
import { formatDate, formatPercentage, formatRegion, textColorOn } from '~/utils/text'
import type { MatchKindFilter } from '~/composables/useMatches'

/** The club's public showcase: reachable without a session, built to be shared. */
const route = useRoute()
const router = useRouter()

const { findTeam, isMine, findVenue, managerName } = useTeams()
const { upcomingMatches, pastMatches, statsOf, rankingOf } = useMatches()
const { summaryOfTeam } = useReviews()
const { rosterOf } = useRoster()
const { isAuthenticated } = useAuth()

const found = computed(() => findTeam(String(route.params.id)))

if (!found.value) {
  throw createError({ statusCode: 404, statusMessage: 'Team not found', fatal: true })
}

const club = computed(() => found.value!)
const rules = computed(() => rulesFor(club.value.sport))
const owner = computed(() => isMine(club.value))
const venue = computed(() => findVenue(club.value.venueId))
const stats = computed(() => statsOf(club.value))
const ranking = computed(() => rankingOf(club.value))
const reviews = computed(() => summaryOfTeam(club.value.id))
const roster = computed(() => rosterOf(club.value.id))

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'info' },
  { id: 'roster', label: 'Roster', icon: 'groups' },
  { id: 'stats', label: 'Statistics', icon: 'insights' },
  { id: 'reviews', label: 'Reviews', icon: 'star' },
  { id: 'matches', label: 'Matches', icon: 'event' },
] as const

type Tab = (typeof TABS)[number]['id']

const tab = ref<Tab>(TABS.some((entry) => entry.id === route.query.tab) ? (route.query.tab as Tab) : 'overview')

// The tab lives in the URL: a link to the statistics opens on the statistics.
watch(tab, (value) => {
  router.replace({ query: { ...route.query, tab: value === 'overview' ? undefined : value } })
})

const kindFilter = ref<MatchKindFilter>('all')
const upcoming = computed(() => upcomingMatches(club.value.id, kindFilter.value))
const past = computed(() => pastMatches(club.value.id, kindFilter.value))

const challengeOpen = ref(false)

const headerStyle = computed(() => ({
  background: `linear-gradient(120deg, ${club.value.colors.primary} 0%, ${club.value.colors.primary} 62%, ${club.value.colors.secondary} 100%)`,
  color: textColorOn(club.value.colors.primary),
}))

useSeoMeta({
  title: () => club.value.name,
  description: () =>
    `${club.value.name} — ${rules.value.name} ${categoryLabel(club.value.category)} from ${formatRegion(club.value.region)}. ${roster.value.length} athletes, ${stats.value.played} matches played.`,
  ogTitle: () => `${club.value.name} · Confrontos`,
  ogDescription: () => 'Club profile on Confrontos: ranking, roster, reviews and schedule.',
})

function opponentName(id: string): string {
  return findTeam(id)?.name ?? 'Opponent'
}
</script>

<template>
  <div>
    <header class="club-header" :style="headerStyle">
      <TeamCrest :team="club" :size="88" />

      <div class="identity">
        <h1>{{ club.name }}</h1>
        <p class="meta-line">
          <SportChip :sport="club.sport" />
          <span class="tag-light">{{ categoryLabel(club.category) }}</span>
          <span class="tag-light">{{ genderLabel(club.gender) }}</span>
          <span class="tag-light">{{ styleLabel(club.style) }}</span>
        </p>
        <p class="meta-line">
          <span><i class="material-icons" aria-hidden="true">person</i>{{ managerName(club.managerId) }}</span>
          <span><i class="material-icons" aria-hidden="true">place</i>{{ formatRegion(club.region) }}</span>
          <span><i class="material-icons" aria-hidden="true">flag</i>Since {{ formatDate(club.foundedOn) }}</span>
        </p>
      </div>

      <div class="club-actions">
        <NuxtLink v-if="owner" :to="`/teams/${club.id}/edit`" class="btn accent" data-cy="edit-team">
          <i class="material-icons left" aria-hidden="true">edit</i>Edit
        </NuxtLink>
        <button
          v-else-if="isAuthenticated"
          type="button"
          class="btn accent"
          data-cy="challenge-team"
          @click="challengeOpen = true"
        >
          <i class="material-icons left" aria-hidden="true">sports_kabaddi</i>Challenge
        </button>
        <NuxtLink v-else :to="{ path: '/login', query: { redirect: `/teams/${club.id}` } }" class="btn accent">
          Sign in to challenge
        </NuxtLink>
      </div>
    </header>

    <div class="metrics-grid">
      <div class="panel metric">
        <span class="label">{{ rules.name }} ranking</span>
        <strong v-if="ranking.position">{{ ranking.position }}<small>/{{ ranking.total }}</small></strong>
        <strong v-else class="no-data">No history</strong>
      </div>
      <div class="panel metric">
        <span class="label">Manager rating</span>
        <strong v-if="reviews.average !== null">
          {{ reviews.average.toLocaleString('en-US', { minimumFractionDigits: 1 }) }}
          <small>({{ reviews.total }})</small>
        </strong>
        <strong v-else class="no-data">No reviews yet</strong>
      </div>
      <div class="panel metric">
        <span class="label">Roster</span>
        <strong>{{ roster.length }}<small>/{{ rules.roster.max }}</small></strong>
      </div>
      <div class="panel metric">
        <span class="label">Home ground</span>
        <strong v-if="venue" class="small">{{ venue.name }}</strong>
        <strong v-else class="no-data">To be defined</strong>
      </div>
    </div>

    <nav class="section-tabs" aria-label="Club sections">
      <button
        v-for="entry in TABS"
        :key="entry.id"
        type="button"
        :class="{ active: tab === entry.id }"
        :aria-current="tab === entry.id ? 'true' : undefined"
        :data-cy="`tab-${entry.id}`"
        @click="tab = entry.id"
      >
        <i class="material-icons" aria-hidden="true">{{ entry.icon }}</i>{{ entry.label }}
      </button>
    </nav>

    <!-- Overview -->
    <section v-if="tab === 'overview'" class="row">
      <div class="col s12 m6">
        <div class="panel">
          <h2 class="section-title">Identity</h2>
          <ul class="data-list">
            <li><span>Official name</span><strong>{{ club.name }}</strong></li>
            <li><span>Responsible manager</span><strong>{{ managerName(club.managerId) }}</strong></li>
            <li><span>Founded on</span><strong>{{ formatDate(club.foundedOn) }}</strong></li>
            <li>
              <span>Official colors</span>
              <strong class="colors">
                <span :style="{ background: club.colors.primary }" :title="club.colors.primary" />
                <span :style="{ background: club.colors.secondary }" :title="club.colors.secondary" />
              </strong>
            </li>
            <li><span>Region</span><strong>{{ formatRegion(club.region) }}</strong></li>
          </ul>
        </div>
      </div>

      <div class="col s12 m6">
        <div class="panel">
          <h2 class="section-title">Logistics</h2>
          <ul class="data-list">
            <li><span>Sport</span><strong>{{ rules.name }}</strong></li>
            <li><span>Division</span><strong>{{ genderLabel(club.gender) }}</strong></li>
            <li><span>Category</span><strong>{{ categoryLabel(club.category) }}</strong></li>
            <li><span>Team style</span><strong>{{ styleLabel(club.style) }}</strong></li>
            <li>
              <span>Stadium/arena</span>
              <strong>{{ venue ? `${venue.name} — ${venue.address}` : 'To be defined' }}</strong>
            </li>
          </ul>
        </div>

        <div class="panel" style="margin-top: 16px">
          <h2 class="section-title">Next match</h2>
          <MatchCard v-if="upcoming[0]" :match="upcoming[0]" :highlight-team-id="club.id" />
          <p v-else class="grey-text" style="margin: 0">No match scheduled.</p>
        </div>
      </div>
    </section>

    <!-- Roster -->
    <section v-else-if="tab === 'roster'" class="panel">
      <RosterList :team="club" :editable="owner" />
    </section>

    <!-- Statistics -->
    <section v-else-if="tab === 'stats'">
      <div v-if="stats.played === 0" class="panel">
        <EmptyState
          icon="insights"
          title="No history"
          description="This team has not played any finished match yet, so there are no statistics and no ranking position."
        />
      </div>

      <template v-else>
        <div class="metrics-grid">
          <div class="panel metric">
            <span class="label">Played</span><strong>{{ stats.played }}</strong>
          </div>
          <div class="panel metric">
            <span class="label">Points percentage</span><strong>{{ formatPercentage(stats.pointsPercentage) }}</strong>
          </div>
          <div class="panel metric">
            <span class="label">{{ rules.unit.scoredAbbr }} / {{ rules.unit.concededAbbr }}</span>
            <strong>{{ stats.scored }} / {{ stats.conceded }}</strong>
          </div>
          <div class="panel metric">
            <span class="label">Difference</span>
            <strong>{{ stats.difference > 0 ? `+${stats.difference}` : stats.difference }}</strong>
          </div>
        </div>

        <div class="row">
          <div class="col s12 m6">
            <div class="panel">
              <h2 class="section-title">Record</h2>
              <ul class="data-list">
                <li><span>Wins</span><strong>{{ stats.wins }}</strong></li>
                <li v-if="rules.allowsDraw"><span>Draws</span><strong>{{ stats.draws }}</strong></li>
                <li><span>Losses</span><strong>{{ stats.losses }}</strong></li>
                <li>
                  <span>Recent form</span>
                  <strong class="form-run">
                    <span v-for="(outcome, index) in stats.form" :key="index" :class="outcome">{{ outcome }}</span>
                  </strong>
                </li>
              </ul>
            </div>
          </div>

          <div class="col s12 m6">
            <div class="panel">
              <h2 class="section-title">Biggest wins</h2>
              <ul v-if="stats.biggestWins.length" class="data-list">
                <li v-for="highlight in stats.biggestWins" :key="highlight.matchId">
                  <span>{{ opponentName(highlight.opponentId) }} · {{ formatDate(highlight.date) }}</span>
                  <strong>{{ highlight.scored }} × {{ highlight.conceded }}</strong>
                </li>
              </ul>
              <p v-else class="grey-text" style="margin: 0">No win on record.</p>
            </div>

            <div class="panel" style="margin-top: 16px">
              <h2 class="section-title">Worst losses</h2>
              <ul v-if="stats.worstLosses.length" class="data-list">
                <li v-for="highlight in stats.worstLosses" :key="highlight.matchId">
                  <span>{{ opponentName(highlight.opponentId) }} · {{ formatDate(highlight.date) }}</span>
                  <strong>{{ highlight.scored }} × {{ highlight.conceded }}</strong>
                </li>
              </ul>
              <p v-else class="grey-text" style="margin: 0">No loss on record.</p>
            </div>
          </div>
        </div>
      </template>
    </section>

    <!-- Reviews -->
    <section v-else-if="tab === 'reviews'" class="panel">
      <ReviewsPanel :team="club" />
    </section>

    <!-- Matches -->
    <section v-else>
      <div class="panel" style="margin-bottom: 16px">
        <label class="field-label" for="kind-filter">Match type</label>
        <select id="kind-filter" v-model="kindFilter" class="browser-default" style="max-width: 260px">
          <option value="all">All</option>
          <option value="official">Official competition</option>
          <option value="friendly">Friendlies</option>
        </select>
      </div>

      <div class="row">
        <div class="col s12 l6">
          <h2 class="section-title">Upcoming matches</h2>
          <div v-if="upcoming.length" class="match-list">
            <MatchCard v-for="match in upcoming" :key="match.id" :match="match" :highlight-team-id="club.id" />
          </div>
          <EmptyState v-else icon="event_available" title="Empty schedule" description="No match scheduled for this team." />
        </div>

        <div class="col s12 l6">
          <h2 class="section-title">History</h2>
          <div v-if="past.length" class="match-list">
            <MatchCard v-for="match in past" :key="match.id" :match="match" :highlight-team-id="club.id" />
          </div>
          <EmptyState v-else icon="history" title="No history" description="This team has no finished matches yet." />
        </div>
      </div>
    </section>

    <ChallengeModal v-model:open="challengeOpen" :opponent="club" />
  </div>
</template>

<style scoped>
.club-header {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 22px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-1);
  margin-bottom: 18px;
}

.club-header h1 {
  margin: 0;
  font-size: 1.8rem;
  color: inherit;
}

.identity {
  flex: 1 1 280px;
  min-width: 0;
}

.meta-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 8px 0 0;
  font-size: 0.9rem;
}

.meta-line span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.meta-line .material-icons {
  font-size: 17px;
}

.tag-light {
  background: rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 2px 10px;
  font-weight: 500;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric .label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--text-muted);
}

.metric strong {
  font-size: 1.6rem;
  line-height: 1.1;
}

.metric strong small {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.metric .no-data,
.metric .small {
  font-size: 1rem;
  font-weight: 500;
}

.metric .no-data {
  color: var(--text-muted);
}

.data-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.data-list li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}

.data-list li:last-child {
  border-bottom: 0;
}

.data-list span {
  color: var(--text-muted);
}

.data-list strong {
  text-align: right;
}

.colors {
  display: inline-flex;
  gap: 6px;
}

.colors span {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--border);
  display: inline-block;
}

.match-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
