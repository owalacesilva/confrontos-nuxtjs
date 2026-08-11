<script setup lang="ts">
import { SPORTS, rulesFor, sportLabel } from '~/data/rules'
import { formatShortDate } from '~/utils/text'
import type { Sport } from '~/types'

useSeoMeta({ title: 'Dashboard' })

const { manager } = useAuth()
const { myTeams, findTeam } = useTeams()
const { nextMatch, rankingOf, statsOf } = useMatches()
const { challengesOfTeam } = useChallenges()
const { setActiveTeam } = useActiveTeam()

const sportFilter = ref<Sport | ''>('')

/** Only sports where the manager actually has a team — the filter offers no dead ends. */
const usedSports = computed(() =>
  SPORTS.filter((sport) => myTeams.value.some((team) => team.sport === sport)),
)

/** One summary per team, computed once. */
const summaries = computed(() =>
  myTeams.value
    .filter((team) => !sportFilter.value || team.sport === sportFilter.value)
    .map((team) => {
      const upcoming = nextMatch(team.id)
      const opponentId = upcoming
        ? upcoming.homeId === team.id
          ? upcoming.awayId
          : upcoming.homeId
        : null

      return {
        team,
        ranking: rankingOf(team),
        upcoming,
        opponent: opponentId ? findTeam(opponentId) : null,
        pending: challengesOfTeam(team.id).filter(
          (challenge) => challenge.status === 'pending' && challenge.challengedId === team.id,
        ).length,
        form: statsOf(team).form,
      }
    }),
)

function manage(teamId: string): void {
  setActiveTeam(teamId)
  navigateTo('/round')
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Dashboard</h1>
        <p>
          Hi, {{ manager?.name }}. You manage
          <strong>{{ myTeams.length }}</strong>
          {{ myTeams.length === 1 ? 'team' : 'teams' }}
          across {{ usedSports.length }}
          {{ usedSports.length === 1 ? 'sport' : 'sports' }}.
        </p>
      </div>

      <div v-if="usedSports.length > 1" class="sport-filter">
        <label class="field-label" for="dashboard-sport">Sport</label>
        <select id="dashboard-sport" v-model="sportFilter" class="browser-default">
          <option value="">All</option>
          <option v-for="sport in usedSports" :key="sport" :value="sport">{{ sportLabel(sport) }}</option>
        </select>
      </div>
    </div>

    <EmptyState
      v-if="myTeams.length === 0"
      icon="shield"
      title="You have no teams yet"
      description="Create your first club to enter competitions, challenge teams in your area and build a roster."
    >
      <NuxtLink to="/teams/new" class="btn accent btn-large">
        <i class="material-icons left" aria-hidden="true">add</i>Create my first team
      </NuxtLink>
    </EmptyState>

    <div v-else class="row">
      <div v-for="summary in summaries" :key="summary.team.id" class="col s12 m6 l4">
        <TeamCard :team="summary.team">
          <template #summary>
            <ul class="team-summary">
              <li>
                <i class="material-icons" aria-hidden="true">leaderboard</i>
                <span v-if="summary.ranking.position">
                  {{ summary.ranking.position }} of {{ summary.ranking.total }}
                  in the {{ rulesFor(summary.team.sport).name }} ranking
                </span>
                <span v-else class="grey-text">No ranking history yet</span>
              </li>
              <li>
                <i class="material-icons" aria-hidden="true">event</i>
                <span v-if="summary.upcoming">
                  {{ formatShortDate(summary.upcoming.date) }} · {{ summary.opponent?.name }}
                </span>
                <span v-else class="grey-text">No match scheduled</span>
              </li>
              <li>
                <i class="material-icons" aria-hidden="true">sports_kabaddi</i>
                <span v-if="summary.pending > 0">
                  <strong>{{ summary.pending }}</strong>
                  {{ summary.pending === 1 ? 'challenge awaiting' : 'challenges awaiting' }}
                </span>
                <span v-else class="grey-text">No pending challenges</span>
              </li>
              <li v-if="summary.form.length">
                <i class="material-icons" aria-hidden="true">timeline</i>
                <span class="form-run">
                  <span v-for="(outcome, index) in summary.form" :key="index" :class="outcome">{{ outcome }}</span>
                </span>
              </li>
            </ul>
          </template>

          <template #actions>
            <button type="button" class="btn-flat" @click="manage(summary.team.id)">Manage</button>
            <NuxtLink :to="`/teams/${summary.team.id}`" class="btn-flat">View club</NuxtLink>
          </template>
        </TeamCard>
      </div>
    </div>

    <NuxtLink
      v-if="myTeams.length > 0"
      to="/teams/new"
      class="btn-floating btn-large accent fab-fixed"
      aria-label="Create new team"
    >
      <i class="material-icons" aria-hidden="true">add</i>
    </NuxtLink>
  </div>
</template>

<style scoped>
.sport-filter {
  min-width: 200px;
}

.team-summary {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  font-size: 0.88rem;
}

.team-summary li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}

.team-summary .material-icons {
  font-size: 18px;
  color: var(--primary-light);
}
</style>
