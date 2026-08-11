<script setup lang="ts">
withDefaults(defineProps<{ icon?: string; title: string; description?: string }>(), {
  icon: 'inbox',
  description: '',
})
</script>

<template>
  <div class="empty-state">
    <i class="material-icons" aria-hidden="true">{{ icon }}</i>
    <h2 class="flow-text" style="font-size: 1.15rem; margin: 8px 0 4px">{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.default" style="margin-top: 12px">
      <slot />
    </div>
  </div>
</template>
