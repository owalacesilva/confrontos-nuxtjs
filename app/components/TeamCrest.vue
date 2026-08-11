<script setup lang="ts">
import { initials, textColorOn } from '~/utils/text'
import type { Team } from '~/types'

const props = withDefaults(defineProps<{ team: Team; size?: number }>(), { size: 44 })

/**
 * A team with no uploaded image never shows a broken image: it falls back to a
 * crest generated from the official colors and the initials of the name.
 */
const style = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  fontSize: `${Math.max(11, Math.round(props.size * 0.36))}px`,
  background: `linear-gradient(135deg, ${props.team.colors.primary} 0 50%, ${props.team.colors.secondary} 50% 100%)`,
  color: textColorOn(props.team.colors.primary),
}))
</script>

<template>
  <span class="crest" :style="style">
    <img v-if="team.crestUrl" :src="team.crestUrl" :alt="`${team.name} crest`">
    <span v-else :aria-label="`${team.name} crest`" role="img">{{ initials(team.name) }}</span>
  </span>
</template>
