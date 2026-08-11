<script setup lang="ts">
import { rulesFor } from '~/data/rules'
import type { Sport } from '~/types'

const props = defineProps<{ sport: Sport }>()
const rules = computed(() => rulesFor(props.sport))
</script>

<template>
  <span class="sport-chip" :class="sport">
    <i class="material-icons" aria-hidden="true">{{ rules.icon }}</i>
    {{ rules.name }}
  </span>
</template>
