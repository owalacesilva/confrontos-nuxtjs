<script setup lang="ts">
const props = withDefaults(defineProps<{ rating: number | null; size?: number }>(), { size: 16 })

const filled = computed(() => (props.rating === null ? 0 : Math.round(props.rating)))
</script>

<template>
  <span
    class="stars"
    :style="{ fontSize: `${size}px` }"
    :aria-label="rating === null ? 'No reviews yet' : `Rated ${rating} out of 5`"
    role="img"
  >
    <span v-for="i in 5" :key="i" aria-hidden="true">{{ i <= filled ? '★' : '☆' }}</span>
  </span>
</template>
