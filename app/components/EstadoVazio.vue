<script setup lang="ts">
withDefaults(
  defineProps<{ icone?: string; titulo: string; descricao?: string }>(),
  { icone: 'inbox', descricao: '' },
)
</script>

<template>
  <div class="estado-vazio">
    <i class="material-icons" aria-hidden="true">{{ icone }}</i>
    <h2 class="flow-text" style="font-size: 1.15rem; margin: 8px 0 4px">{{ titulo }}</h2>
    <p v-if="descricao">{{ descricao }}</p>
    <div v-if="$slots.default" style="margin-top: 12px">
      <slot />
    </div>
  </div>
</template>
