<script setup lang="ts">
import { formatarDataHora } from '~/utils/texto'
import type { Confronto } from '~/types'

const props = withDefaults(
  defineProps<{
    confronto: Confronto
    /** Equipe cujo ponto de vista destacar (mando, vitória/derrota). */
    equipeDestaqueId?: string | null
  }>(),
  { equipeDestaqueId: null },
)

const { buscarEquipe, localDe } = useEquipes()
const { buscarCompeticao } = useCompeticoes()

const mandante = computed(() => buscarEquipe(props.confronto.mandanteId))
const visitante = computed(() => buscarEquipe(props.confronto.visitanteId))
const local = computed(() => localDe(props.confronto.localId))
const competicao = computed(() => buscarCompeticao(props.confronto.competicaoId))

const rotuloContexto = computed(() => {
  if (props.confronto.tipo === 'amistoso') return 'Amistoso'
  const nome = competicao.value?.nome ?? 'Competição'
  return props.confronto.rodada ? `${nome} · Rodada ${props.confronto.rodada}` : nome
})

const mando = computed(() => {
  if (!props.equipeDestaqueId) return null
  return props.confronto.mandanteId === props.equipeDestaqueId ? 'Casa' : 'Fora'
})
</script>

<template>
  <div class="card confronto" :class="{ destacado: !!equipeDestaqueId }">
    <div class="card-content">
      <div class="linha-topo">
        <span class="etiqueta">{{ rotuloContexto }}</span>
        <span v-if="confronto.status === 'ao_vivo'" class="etiqueta ao-vivo">Ao vivo</span>
        <span v-else-if="confronto.status === 'encerrado'" class="etiqueta">Encerrado</span>
        <span v-else class="etiqueta">Agendado</span>
        <span v-if="mando" class="etiqueta">{{ mando }}</span>
      </div>

      <div class="placar-linha">
        <NuxtLink v-if="mandante" :to="`/times/${mandante.id}`" class="lado">
          <BrasaoEquipe :equipe="mandante" :tamanho="38" />
          <span class="nome">{{ mandante.nome }}</span>
        </NuxtLink>

        <div class="centro">
          <strong v-if="confronto.placar" class="numeros">
            {{ confronto.placar.mandante }} <span aria-hidden="true">×</span> {{ confronto.placar.visitante }}
          </strong>
          <span v-else class="horario">{{ formatarDataHora(confronto.data) }}</span>
        </div>

        <NuxtLink v-if="visitante" :to="`/times/${visitante.id}`" class="lado direita">
          <span class="nome">{{ visitante.nome }}</span>
          <BrasaoEquipe :equipe="visitante" :tamanho="38" />
        </NuxtLink>
      </div>

      <p class="rodape">
        <span v-if="confronto.placar"><i class="material-icons" aria-hidden="true">schedule</i>{{ formatarDataHora(confronto.data) }}</span>
        <span><i class="material-icons" aria-hidden="true">place</i>{{ local ? local.nome : 'Local a definir' }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.linha-topo {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.placar-linha {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}

.lado {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--texto);
  min-width: 0;
}

.lado.direita {
  justify-content: flex-end;
  text-align: right;
}

.lado .nome {
  font-weight: 500;
  overflow-wrap: anywhere;
}

.lado:hover .nome {
  color: var(--cor-primaria);
  text-decoration: underline;
}

.centro {
  text-align: center;
  min-width: 84px;
}

.numeros {
  font-size: 1.5rem;
  font-weight: 700;
  white-space: nowrap;
}

.horario {
  font-size: 0.86rem;
  color: var(--texto-suave);
  white-space: nowrap;
}

.rodape {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 14px 0 0;
  color: var(--texto-suave);
  font-size: 0.84rem;
}

.rodape span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.rodape .material-icons {
  font-size: 16px;
}

@media (max-width: 600px) {
  .placar-linha {
    grid-template-columns: 1fr auto 1fr;
    gap: 6px;
  }

  .lado .nome {
    font-size: 0.85rem;
  }

  .numeros {
    font-size: 1.2rem;
  }
}
</style>
