<script setup lang="ts">
import { regrasDe } from '~/data/regras'
import type { Modalidade } from '~/types'

const props = defineProps<{ modalidade: Modalidade }>()
const regras = computed(() => regrasDe(props.modalidade))
</script>

<template>
  <span class="chip-modalidade" :class="modalidade">
    <i class="material-icons" aria-hidden="true">{{ regras.icone }}</i>
    {{ regras.nome }}
  </span>
</template>
