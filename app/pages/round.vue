<script setup lang="ts">
import { rulesFor } from '~/data/rules'
import { formatDateTime } from '~/utils/text'

useSeoMeta({ title: 'Current Round' })

const { activeTeam } = useActiveTeam()
const { myTeams } = useTeams()
const { competitionOfTeam, matchesOfRound } = useCompetitions()
const { active, paused, lastUpdatedAt, error, hasLiveMatch, start, refresh } = useLiveScores()

const competition = computed(() => competitionOfTeam(activeTeam.value))
const round = ref(1)

/**
 * Switching the active team switches the competition — and the round goes back
 * to that sport's current round, not the one being viewed for the other sport.
 */
watch(
  competition,
  (value) => {
    round.value = value?.currentRound ?? 1
  },
  { immediate: true },
)

const fixtures = computed(() =>
  competition.value ? matchesOfRound(competition.value.id, round.value) : [],
)

const myFixture = computed(
  () =>
    fixtures.value.find(
      (match) => match.homeId === activeTeam.value?.id || match.awayId === activeTeam.value?.id,
    ) ?? null,
)

const otherFixtures = computed(() =>
  fixtures.value.filter((match) => match.id !== myFixture.value?.id),
)

const canGoBack = computed(() => round.value > 1)
const canGoForward = computed(
  () => !!competition.value && round.value < competition.value.totalRounds,
)

const rules = computed(() => (activeTeam.value ? rulesFor(activeTeam.value.sport) : null))

onMounted(() => {
  start()
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>
          <template v-if="competition">Round {{ round }} Fixtures</template>
          <template v-else>Current Round</template>
        </h1>
        <p v-if="competition">
          {{ competition.name }} · {{ competition.season }} season ·
          round {{ round }} of {{ competition.totalRounds }}
        </p>
      </div>

      <div v-if="activeTeam" class="context">
        <SportChip :sport="activeTeam.sport" />
        <span class="tag">
          <TeamCrest :team="activeTeam" :size="20" />
          {{ activeTeam.name }}
        </span>
      </div>
    </div>

    <EmptyState
      v-if="myTeams.length === 0"
      icon="emoji_events"
      title="No team to follow"
      description="Create a team to join a league and follow the round fixtures."
    >
      <NuxtLink to="/teams/new" class="btn accent">Create team</NuxtLink>
    </EmptyState>

    <EmptyState
      v-else-if="!competition"
      icon="emoji_events"
      :title="`${activeTeam?.name} is not in a competition yet`"
      description="This team is not entered in any official league. Friendlies are still available through the opponent radar."
    >
      <NuxtLink to="/radar" class="btn accent">Find friendlies</NuxtLink>
    </EmptyState>

    <template v-else>
      <div class="round-bar">
        <button
          type="button"
          data-cy="previous-round"
          class="btn-flat"
          :class="{ 'is-disabled': !canGoBack }"
          :disabled="!canGoBack"
          @click="round -= 1"
        >
          <i class="material-icons left" aria-hidden="true">chevron_left</i>Previous round
        </button>

        <span class="indicator" data-cy="round-indicator">
          Round <strong>{{ round }}</strong> / {{ competition.totalRounds }}
          <span v-if="round === competition.currentRound" class="tag">current</span>
        </span>

        <button
          type="button"
          data-cy="next-round"
          class="btn-flat"
          :class="{ 'is-disabled': !canGoForward }"
          :disabled="!canGoForward"
          @click="round += 1"
        >
          Next round<i class="material-icons right" aria-hidden="true">chevron_right</i>
        </button>
      </div>

      <div class="live-bar">
        <span v-if="hasLiveMatch" class="tag live">Live</span>
        <span v-if="lastUpdatedAt" class="grey-text">
          Updated at {{ formatDateTime(lastUpdatedAt).slice(-8) }}
        </span>
        <span v-else-if="active" class="grey-text">Following the scores…</span>
        <span v-if="paused" class="tag">Paused (tab in the background)</span>
        <button type="button" class="btn-flat" @click="refresh">
          <i class="material-icons left" aria-hidden="true">refresh</i>Refresh
        </button>
      </div>

      <div v-if="error" class="callout error" role="status">{{ error }}</div>

      <EmptyState
        v-if="fixtures.length === 0"
        icon="event_busy"
        title="No fixtures in this round"
        description="No match was scheduled for this round."
      />

      <template v-else>
        <section v-if="myFixture" class="highlight">
          <h2 class="section-title">Your team's fixture</h2>
          <MatchCard :match="myFixture" :highlight-team-id="activeTeam?.id" />
        </section>

        <section v-if="otherFixtures.length">
          <h2 class="section-title">Other fixtures in the round</h2>
          <div class="row">
            <div v-for="match in otherFixtures" :key="match.id" class="col s12 l6">
              <MatchCard :match="match" />
            </div>
          </div>
        </section>

        <section>
          <h2 class="section-title">Standings — {{ rules?.name }}</h2>
          <StandingsTable
            :competition-id="competition.id"
            :sport="competition.sport"
            :highlight-team-id="activeTeam?.id"
          />
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.context {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.context .tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.round-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 8px 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
}

.live-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  font-size: 0.86rem;
}

.highlight {
  margin-bottom: 22px;
}

.highlight :deep(.card) {
  border: 2px solid var(--primary);
}
</style>
