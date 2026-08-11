<script setup lang="ts">
const props = withDefaults(defineProps<{ nota: number | null; tamanho?: number }>(), { tamanho: 16 })

const cheias = computed(() => (props.nota === null ? 0 : Math.round(props.nota)))
</script>

<template>
  <span
    class="estrelas"
    :style="{ fontSize: `${tamanho}px` }"
    :aria-label="nota === null ? 'Sem avaliações' : `Nota ${nota} de 5`"
    role="img"
  >
    <span v-for="i in 5" :key="i" aria-hidden="true">{{ i <= cheias ? '★' : '☆' }}</span>
  </span>
</template>
