<script setup lang="ts">
import { rotuloCategoria, rotuloEstilo, rotuloSexo } from '~/data/regras'
import { formatarDistancia } from '~/utils/geo'
import { formatarRegiao } from '~/utils/texto'
import type { Equipe } from '~/types'

/**
 * Card de equipe usado no painel do cartola e no radar de oponentes.
 * Presentacional: quem usa injeta o resumo e as ações pelos slots, para o
 * radar não pagar o custo de calcular ranking de cada item da lista.
 */
withDefaults(
  defineProps<{
    equipe: Equipe
    distanciaKm?: number | null
    /** Mostra a faixa de acento da modalidade no topo. */
    destaque?: boolean
  }>(),
  { distanciaKm: undefined, destaque: true },
)
</script>

<template>
  <div class="card interativo" data-cy="card-equipe" :data-modalidade="equipe.modalidade">
    <div v-if="destaque" class="faixa-modalidade" :class="equipe.modalidade" />
    <div class="card-content">
      <div class="cabecalho">
        <BrasaoEquipe :equipe="equipe" :tamanho="52" />
        <div class="identidade">
          <NuxtLink :to="`/times/${equipe.id}`" class="nome" data-cy="nome-equipe">{{ equipe.nome }}</NuxtLink>
          <ChipModalidade :modalidade="equipe.modalidade" />
        </div>
      </div>

      <p class="regiao">
        <i class="material-icons" aria-hidden="true">place</i>
        {{ formatarRegiao(equipe.regiao) }}
        <span v-if="distanciaKm !== undefined" class="etiqueta" style="margin-left: 6px">
          {{ formatarDistancia(distanciaKm) }}
        </span>
      </p>

      <p class="segmentacao">
        <span class="etiqueta">{{ rotuloCategoria(equipe.categoria) }}</span>
        <span class="etiqueta">{{ rotuloSexo(equipe.sexo) }}</span>
        <span class="etiqueta">{{ rotuloEstilo(equipe.estilo) }}</span>
      </p>

      <slot name="resumo" />
    </div>

    <div v-if="$slots.acoes" class="card-action">
      <slot name="acoes" />
    </div>
  </div>
</template>

<style scoped>
.cabecalho {
  display: flex;
  align-items: center;
  gap: 12px;
}

.identidade {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.nome {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--texto);
  overflow-wrap: anywhere;
}

.nome:hover {
  color: var(--cor-primaria);
  text-decoration: underline;
}

.regiao {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 12px 0 8px;
  color: var(--texto-suave);
  font-size: 0.9rem;
  flex-wrap: wrap;
}

.regiao .material-icons {
  font-size: 18px;
}

.segmentacao {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
}
</style>
