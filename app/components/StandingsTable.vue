<script setup lang="ts">
import { rulesFor } from '~/data/rules'
import { formatPercentage } from '~/utils/text'
import type { Sport } from '~/types'

const props = withDefaults(
  defineProps<{
    competitionId: string
    sport: Sport
    highlightTeamId?: string | null
  }>(),
  { highlightTeamId: null },
)

const { standingsOf } = useCompetitions()
const { findTeam } = useTeams()

const rules = computed(() => rulesFor(props.sport))
const rows = computed(() => standingsOf(props.competitionId))
</script>

<template>
  <div>
    <div class="table-scroll">
      <table class="standings striped">
        <caption class="sr-only">
          Competition standings, ordered by {{ rules.tiebreakers.join(', ') }}
        </caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Team</th>
            <th scope="col" title="Points">P</th>
            <th scope="col" title="Played">PL</th>
            <th scope="col" title="Wins">W</th>
            <!-- Volleyball and basketball have no draw: the column is not even rendered. -->
            <th v-if="rules.allowsDraw" scope="col" title="Draws">D</th>
            <th scope="col" title="Losses">L</th>
            <th scope="col" :title="rules.unit.scoredAbbr">{{ rules.unit.scoredAbbr }}</th>
            <th scope="col" :title="rules.unit.concededAbbr">{{ rules.unit.concededAbbr }}</th>
            <th scope="col" title="Difference">DIFF</th>
            <th scope="col">%</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.teamId"
            :class="{ 'my-team': row.teamId === highlightTeamId }"
          >
            <td>{{ row.position }}</td>
            <td>
              <NuxtLink v-if="findTeam(row.teamId)" :to="`/teams/${row.teamId}`" class="team-cell">
                <TeamCrest :team="findTeam(row.teamId)!" :size="26" />
                <span>{{ findTeam(row.teamId)!.name }}</span>
              </NuxtLink>
            </td>
            <td><strong>{{ row.points }}</strong></td>
            <td>{{ row.played }}</td>
            <td>{{ row.wins }}</td>
            <td v-if="rules.allowsDraw">{{ row.draws }}</td>
            <td>{{ row.losses }}</td>
            <td>{{ row.scored }}</td>
            <td>{{ row.conceded }}</td>
            <td>{{ row.difference > 0 ? `+${row.difference}` : row.difference }}</td>
            <td>{{ formatPercentage(row.pointsPercentage) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="tiebreakers">
      <i class="material-icons" aria-hidden="true">gavel</i>
      Tiebreakers: {{ rules.tiebreakers.join(' › ') }}.
      A win is worth {{ rules.points.win }}
      <template v-if="rules.allowsDraw">, a draw {{ rules.points.draw }}</template>
      and a loss {{ rules.points.loss }}.
    </p>
  </div>
</template>

<style scoped>
.team-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  white-space: nowrap;
}

.team-cell:hover {
  color: var(--primary);
  text-decoration: underline;
}

.tiebreakers {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  color: var(--text-muted);
  font-size: 0.82rem;
}

.tiebreakers .material-icons {
  font-size: 16px;
}
</style>
