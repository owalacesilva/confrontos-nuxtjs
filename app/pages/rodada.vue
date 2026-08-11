<script setup lang="ts">
import { regrasDe } from '~/data/regras'
import { formatarDataHora } from '~/utils/texto'

useSeoMeta({ title: 'Rodada Atual' })

const { equipeAtiva } = useEquipeAtiva()
const { minhasEquipes } = useEquipes()
const { competicaoDaEquipe, confrontosDaRodada } = useCompeticoes()
const { ativo, pausado, ultimaAtualizacao, erro, temJogoAoVivo, iniciar, atualizar } = useAoVivo()

const competicao = computed(() => competicaoDaEquipe(equipeAtiva.value))
const rodada = ref(1)

/**
 * Trocar a equipe ativa troca a competição — e a rodada volta para a rodada
 * atual daquele esporte, não para a que estava sendo vista no outro.
 */
watch(
  competicao,
  (valor) => {
    rodada.value = valor?.rodadaAtual ?? 1
  },
  { immediate: true },
)

const jogos = computed(() =>
  competicao.value ? confrontosDaRodada(competicao.value.id, rodada.value) : [],
)

const meuJogo = computed(() =>
  jogos.value.find(
    (jogo) =>
      jogo.mandanteId === equipeAtiva.value?.id || jogo.visitanteId === equipeAtiva.value?.id,
  ) ?? null,
)

const outrosJogos = computed(() => jogos.value.filter((jogo) => jogo.id !== meuJogo.value?.id))

const podeVoltar = computed(() => rodada.value > 1)
const podeAvancar = computed(
  () => !!competicao.value && rodada.value < competicao.value.totalRodadas,
)

const regras = computed(() => (equipeAtiva.value ? regrasDe(equipeAtiva.value.modalidade) : null))

onMounted(() => {
  iniciar()
})
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>
          <template v-if="competicao">Jogos da Rodada {{ rodada }}</template>
          <template v-else>Rodada Atual</template>
        </h1>
        <p v-if="competicao">
          {{ competicao.nome }} · temporada {{ competicao.temporada }} ·
          rodada {{ rodada }} de {{ competicao.totalRodadas }}
        </p>
      </div>

      <div v-if="equipeAtiva" class="contexto">
        <ChipModalidade :modalidade="equipeAtiva.modalidade" />
        <span class="etiqueta">
          <BrasaoEquipe :equipe="equipeAtiva" :tamanho="20" />
          {{ equipeAtiva.nome }}
        </span>
      </div>
    </div>

    <EstadoVazio
      v-if="minhasEquipes.length === 0"
      icone="emoji_events"
      titulo="Nenhuma equipe para acompanhar"
      descricao="Crie uma equipe para entrar em uma liga e acompanhar os jogos da rodada."
    >
      <NuxtLink to="/times/nova" class="btn acento">Criar equipe</NuxtLink>
    </EstadoVazio>

    <EstadoVazio
      v-else-if="!competicao"
      icone="emoji_events"
      :titulo="`${equipeAtiva?.nome} ainda não está em uma competição`"
      descricao="Esta equipe não está inscrita em nenhuma liga oficial. Amistosos continuam disponíveis pelo radar de oponentes."
    >
      <NuxtLink to="/radar" class="btn acento">Buscar amistosos</NuxtLink>
    </EstadoVazio>

    <template v-else>
      <div class="barra-rodada">
        <button
          type="button"
          data-cy="rodada-anterior"
          class="btn-flat"
          :class="{ desabilitado: !podeVoltar }"
          :disabled="!podeVoltar"
          @click="rodada -= 1"
        >
          <i class="material-icons left" aria-hidden="true">chevron_left</i>Rodada anterior
        </button>

        <span class="indicador" data-cy="rodada-indicador">
          Rodada <strong>{{ rodada }}</strong> / {{ competicao.totalRodadas }}
          <span v-if="rodada === competicao.rodadaAtual" class="etiqueta">atual</span>
        </span>

        <button
          type="button"
          data-cy="rodada-proxima"
          class="btn-flat"
          :class="{ desabilitado: !podeAvancar }"
          :disabled="!podeAvancar"
          @click="rodada += 1"
        >
          Próxima rodada<i class="material-icons right" aria-hidden="true">chevron_right</i>
        </button>
      </div>

      <div class="barra-tempo-real">
        <span v-if="temJogoAoVivo" class="etiqueta ao-vivo">Ao vivo</span>
        <span v-if="ultimaAtualizacao" class="grey-text">
          Atualizado às {{ formatarDataHora(ultimaAtualizacao).slice(-5) }}
        </span>
        <span v-else-if="ativo" class="grey-text">Acompanhando placares…</span>
        <span v-if="pausado" class="etiqueta">Pausado (aba em segundo plano)</span>
        <button type="button" class="btn-flat" @click="atualizar">
          <i class="material-icons left" aria-hidden="true">refresh</i>Atualizar
        </button>
      </div>

      <div v-if="erro" class="aviso-caixa erro" role="status">{{ erro }}</div>

      <EstadoVazio
        v-if="jogos.length === 0"
        icone="event_busy"
        titulo="Rodada sem jogos"
        descricao="Nenhum confronto foi programado para esta rodada."
      />

      <template v-else>
        <section v-if="meuJogo" class="destaque">
          <h2 class="titulo-secao">Jogo da sua equipe</h2>
          <CardConfronto :confronto="meuJogo" :equipe-destaque-id="equipeAtiva?.id" />
        </section>

        <section v-if="outrosJogos.length">
          <h2 class="titulo-secao">Outros jogos da rodada</h2>
          <div class="row">
            <div v-for="jogo in outrosJogos" :key="jogo.id" class="col s12 l6">
              <CardConfronto :confronto="jogo" />
            </div>
          </div>
        </section>

        <section>
          <h2 class="titulo-secao">Classificação — {{ regras?.nome }}</h2>
          <TabelaClassificacao
            :competicao-id="competicao.id"
            :modalidade="competicao.modalidade"
            :equipe-destaque-id="equipeAtiva?.id"
          />
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.contexto {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.contexto .etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.barra-rodada {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--superficie);
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  padding: 8px 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.indicador {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--texto-suave);
}

.barra-tempo-real {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  font-size: 0.86rem;
}

.destaque {
  margin-bottom: 22px;
}

.destaque :deep(.card) {
  border: 2px solid var(--cor-primaria);
}

.titulo-secao {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--texto-suave);
  margin: 0 0 12px;
}
</style>
