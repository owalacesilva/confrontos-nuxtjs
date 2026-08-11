<script setup lang="ts">
import { SPORTS, sportLabel } from '~/data/rules'
import { formatDate } from '~/utils/text'

useSeoMeta({ title: 'My Teams' })

const { myTeams } = useTeams()
const { activeTeam, setActiveTeam } = useActiveTeam()
const { rosterOf } = useRoster()
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>My Teams</h1>
        <p>One account, several franchises: manage your soccer, volleyball and basketball teams.</p>
      </div>
      <NuxtLink to="/teams/new" class="btn accent">
        <i class="material-icons left" aria-hidden="true">add</i>New team
      </NuxtLink>
    </div>

    <EmptyState
      v-if="myTeams.length === 0"
      icon="shield"
      title="No teams registered"
      description="Register a team to start playing competitions and friendlies."
    >
      <NuxtLink to="/teams/new" class="btn accent">Create team</NuxtLink>
    </EmptyState>

    <ul v-else class="collection">
      <li v-for="team in myTeams" :key="team.id" class="collection-item team-row">
        <TeamCrest :team="team" :size="46" />

        <div class="info">
          <NuxtLink :to="`/teams/${team.id}`" class="name">{{ team.name }}</NuxtLink>
          <div class="meta">
            <SportChip :sport="team.sport" />
            <span class="tag">{{ rosterOf(team.id).length }} athletes</span>
            <span class="tag">Since {{ formatDate(team.foundedOn) }}</span>
            <span v-if="team.id === activeTeam?.id" class="tag" style="color: var(--primary)">
              Currently managing
            </span>
          </div>
        </div>

        <div class="actions">
          <button
            v-if="team.id !== activeTeam?.id"
            type="button"
            class="btn-flat"
            @click="setActiveTeam(team.id)"
          >
            Manage
          </button>
          <NuxtLink :to="`/teams/${team.id}/edit`" class="btn-flat">
            <i class="material-icons left" aria-hidden="true">edit</i>Edit
          </NuxtLink>
        </div>
      </li>
    </ul>

    <p class="grey-text" style="margin-top: 18px; font-size: 0.88rem">
      Available sports: {{ SPORTS.map((sport) => sportLabel(sport)).join(', ') }}.
    </p>
  </div>
</template>

<style scoped>
.team-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.info {
  flex: 1 1 240px;
  min-width: 0;
}

.name {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--text);
}

.name:hover {
  color: var(--primary);
  text-decoration: underline;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.actions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
</style>
