<script setup lang="ts">
import { formatDateTime } from '~/utils/text'
import type { Match } from '~/types'

const props = withDefaults(
  defineProps<{
    match: Match
    /** Team whose point of view to highlight (home/away, win/loss). */
    highlightTeamId?: string | null
  }>(),
  { highlightTeamId: null },
)

const { findTeam, findVenue } = useTeams()
const { findCompetition } = useCompetitions()

const home = computed(() => findTeam(props.match.homeId))
const away = computed(() => findTeam(props.match.awayId))
const venue = computed(() => findVenue(props.match.venueId))
const competition = computed(() => findCompetition(props.match.competitionId))

const contextLabel = computed(() => {
  if (props.match.kind === 'friendly') return 'Friendly'
  const name = competition.value?.name ?? 'Competition'
  return props.match.round ? `${name} · Round ${props.match.round}` : name
})

const ground = computed(() => {
  if (!props.highlightTeamId) return null
  return props.match.homeId === props.highlightTeamId ? 'Home' : 'Away'
})
</script>

<template>
  <div class="card match">
    <div class="card-content">
      <div class="top-line">
        <span class="tag">{{ contextLabel }}</span>
        <span v-if="match.status === 'live'" class="tag live">Live</span>
        <span v-else-if="match.status === 'finished'" class="tag">Final</span>
        <span v-else class="tag">Scheduled</span>
        <span v-if="ground" class="tag">{{ ground }}</span>
      </div>

      <div class="score-line">
        <NuxtLink v-if="home" :to="`/teams/${home.id}`" class="side">
          <TeamCrest :team="home" :size="38" />
          <span class="name">{{ home.name }}</span>
        </NuxtLink>

        <div class="center">
          <strong v-if="match.score" class="numbers">
            {{ match.score.home }} <span aria-hidden="true">×</span> {{ match.score.away }}
          </strong>
          <span v-else class="kickoff">{{ formatDateTime(match.date) }}</span>
        </div>

        <NuxtLink v-if="away" :to="`/teams/${away.id}`" class="side align-right">
          <span class="name">{{ away.name }}</span>
          <TeamCrest :team="away" :size="38" />
        </NuxtLink>
      </div>

      <p class="footer-line">
        <span v-if="match.score"><i class="material-icons" aria-hidden="true">schedule</i>{{ formatDateTime(match.date) }}</span>
        <span><i class="material-icons" aria-hidden="true">place</i>{{ venue ? venue.name : 'Venue to be defined' }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.top-line {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.score-line {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.side {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  min-width: 0;
}

.side.align-right {
  justify-content: flex-end;
  text-align: right;
}

.side .name {
  font-weight: 500;
  overflow-wrap: anywhere;
}

.side:hover .name {
  color: var(--primary);
  text-decoration: underline;
}

.center {
  text-align: center;
  min-width: 84px;
}

.numbers {
  font-size: 1.5rem;
  font-weight: 700;
  white-space: nowrap;
}

.kickoff {
  font-size: 0.86rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.footer-line {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 14px 0 0;
  color: var(--text-muted);
  font-size: 0.84rem;
}

.footer-line span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer-line .material-icons {
  font-size: 16px;
}

@media (max-width: 600px) {
  .score-line {
    gap: 6px;
  }

  .side .name {
    font-size: 0.85rem;
  }

  .numbers {
    font-size: 1.2rem;
  }
}
</style>
