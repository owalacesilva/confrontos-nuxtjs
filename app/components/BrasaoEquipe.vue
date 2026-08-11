<script setup lang="ts">
import { corDeTextoSobre, iniciais } from '~/utils/texto'
import type { Equipe } from '~/types'

const props = withDefaults(defineProps<{ equipe: Equipe; tamanho?: number }>(), { tamanho: 44 })

/**
 * Equipe sem imagem enviada não mostra imagem quebrada: cai no brasão gerado
 * com as cores oficiais e as iniciais do nome.
 */
const estilo = computed(() => ({
  width: `${props.tamanho}px`,
  height: `${props.tamanho}px`,
  fontSize: `${Math.max(11, Math.round(props.tamanho * 0.36))}px`,
  background: `linear-gradient(135deg, ${props.equipe.cores.primaria} 0 50%, ${props.equipe.cores.secundaria} 50% 100%)`,
  color: corDeTextoSobre(props.equipe.cores.primaria),
}))
</script>

<template>
  <span class="brasao" :style="estilo">
    <img v-if="equipe.brasaoUrl" :src="equipe.brasaoUrl" :alt="`Brasão do ${equipe.nome}`">
    <span v-else :aria-label="`Brasão do ${equipe.nome}`" role="img">{{ iniciais(equipe.nome) }}</span>
  </span>
</template>
