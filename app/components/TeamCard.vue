<script setup lang="ts">
import { categoryLabel, genderLabel, styleLabel } from '~/data/rules'
import { formatDistance } from '~/utils/geo'
import { formatRegion } from '~/utils/text'
import type { Team } from '~/types'

/**
 * Team card used on the manager dashboard and in the opponent radar.
 * Presentational: callers inject the summary and the actions through slots, so
 * the radar does not pay for computing each list item's ranking.
 */
withDefaults(
  defineProps<{
    team: Team
    distanceKm?: number | null
    /** Shows the sport accent stripe on top. */
    stripe?: boolean
  }>(),
  { distanceKm: undefined, stripe: true },
)
</script>

<template>
  <div class="card interactive" data-cy="team-card" :data-sport="team.sport">
    <div v-if="stripe" class="sport-stripe" :class="team.sport" />
    <div class="card-content">
      <div class="header">
        <TeamCrest :team="team" :size="52" />
        <div class="identity">
          <NuxtLink :to="`/teams/${team.id}`" class="name" data-cy="team-name">{{ team.name }}</NuxtLink>
          <SportChip :sport="team.sport" />
        </div>
      </div>

      <p class="region">
        <i class="material-icons" aria-hidden="true">place</i>
        {{ formatRegion(team.region) }}
        <span v-if="distanceKm !== undefined" class="tag" style="margin-left: 6px">
          {{ formatDistance(distanceKm) }}
        </span>
      </p>

      <p class="segmentation">
        <span class="tag">{{ categoryLabel(team.category) }}</span>
        <span class="tag">{{ genderLabel(team.gender) }}</span>
        <span class="tag">{{ styleLabel(team.style) }}</span>
      </p>

      <slot name="summary" />
    </div>

    <div v-if="$slots.actions" class="card-action">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.identity {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.name {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--text);
  overflow-wrap: anywhere;
}

.name:hover {
  color: var(--primary);
  text-decoration: underline;
}

.region {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 12px 0 8px;
  color: var(--text-muted);
  font-size: 0.9rem;
  flex-wrap: wrap;
}

.region .material-icons {
  font-size: 18px;
}

.segmentation {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
}
</style>
