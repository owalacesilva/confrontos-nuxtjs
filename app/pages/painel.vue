<script setup lang="ts">
import { MODALIDADES, regrasDe, rotuloModalidade } from '~/data/regras'
import { formatarDataCurta } from '~/utils/texto'
import type { Modalidade } from '~/types'

useSeoMeta({ title: 'Painel Geral' })

const { cartola } = useAuth()
const { minhasEquipes, buscarEquipe } = useEquipes()
const { proximoConfronto, ranking, estatisticas } = useConfrontos()
const { desafiosDaEquipe } = useDesafios()
const { definirEquipeAtiva } = useEquipeAtiva()

const filtro = ref<Modalidade | ''>('')

/** Modalidades em que o cartola realmente tem equipe — o filtro não oferece vazio. */
const modalidadesUsadas = computed(() =>
  MODALIDADES.filter((m) => minhasEquipes.value.some((e) => e.modalidade === m)),
)

/** Um resumo por equipe, calculado uma vez só. */
const resumos = computed(() =>
  minhasEquipes.value
    .filter((equipe) => !filtro.value || equipe.modalidade === filtro.value)
    .map((equipe) => {
      const proximo = proximoConfronto(equipe.id)
      const adversarioId = proximo
        ? proximo.mandanteId === equipe.id
          ? proximo.visitanteId
          : proximo.mandanteId
        : null

      return {
        equipe,
        posicao: ranking(equipe),
        proximo,
        adversario: adversarioId ? buscarEquipe(adversarioId) : null,
        pendentes: desafiosDaEquipe(equipe.id).filter(
          (d) => d.status === 'pendente' && d.desafiadoId === equipe.id,
        ).length,
        serie: estatisticas(equipe).serie,
      }
    }),
)

function administrar(equipeId: string): void {
  definirEquipeAtiva(equipeId)
  navigateTo('/rodada')
}
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Painel Geral</h1>
        <p>
          Olá, {{ cartola?.nome }}. Você administra
          <strong>{{ minhasEquipes.length }}</strong>
          {{ minhasEquipes.length === 1 ? 'equipe' : 'equipes' }}
          em {{ modalidadesUsadas.length }}
          {{ modalidadesUsadas.length === 1 ? 'modalidade' : 'modalidades' }}.
        </p>
      </div>

      <div v-if="modalidadesUsadas.length > 1" class="filtro-modalidade">
        <label class="campo-rotulo" for="painel-modalidade">Modalidade</label>
        <select id="painel-modalidade" v-model="filtro" class="browser-default">
          <option value="">Todas</option>
          <option v-for="modalidade in modalidadesUsadas" :key="modalidade" :value="modalidade">
            {{ rotuloModalidade(modalidade) }}
          </option>
        </select>
      </div>
    </div>

    <EstadoVazio
      v-if="minhasEquipes.length === 0"
      icone="shield"
      titulo="Você ainda não tem equipes"
      descricao="Crie seu primeiro clube para entrar nas competições, desafiar times da sua região e montar seu elenco."
    >
      <NuxtLink to="/times/nova" class="btn acento btn-large">
        <i class="material-icons left" aria-hidden="true">add</i>Criar minha primeira equipe
      </NuxtLink>
    </EstadoVazio>

    <div v-else class="row">
      <div v-for="resumo in resumos" :key="resumo.equipe.id" class="col s12 m6 l4">
        <CardEquipe :equipe="resumo.equipe">
          <template #resumo>
            <ul class="resumo">
              <li>
                <i class="material-icons" aria-hidden="true">leaderboard</i>
                <span v-if="resumo.posicao.posicao">
                  {{ resumo.posicao.posicao }}º de {{ resumo.posicao.total }}
                  no ranking de {{ regrasDe(resumo.equipe.modalidade).nome }}
                </span>
                <span v-else class="grey-text">Sem histórico no ranking</span>
              </li>
              <li>
                <i class="material-icons" aria-hidden="true">event</i>
                <span v-if="resumo.proximo">
                  {{ formatarDataCurta(resumo.proximo.data) }} · {{ resumo.adversario?.nome }}
                </span>
                <span v-else class="grey-text">Nenhum jogo agendado</span>
              </li>
              <li>
                <i class="material-icons" aria-hidden="true">sports_kabaddi</i>
                <span v-if="resumo.pendentes > 0">
                  <strong>{{ resumo.pendentes }}</strong>
                  {{ resumo.pendentes === 1 ? 'desafio aguardando' : 'desafios aguardando' }}
                </span>
                <span v-else class="grey-text">Sem desafios pendentes</span>
              </li>
              <li v-if="resumo.serie.length">
                <i class="material-icons" aria-hidden="true">timeline</i>
                <span class="serie">
                  <span v-for="(resultado, i) in resumo.serie" :key="i" :class="resultado">{{ resultado }}</span>
                </span>
              </li>
            </ul>
          </template>

          <template #acoes>
            <button type="button" class="btn-flat" @click="administrar(resumo.equipe.id)">Administrar</button>
            <NuxtLink :to="`/times/${resumo.equipe.id}`" class="btn-flat">Ver clube</NuxtLink>
          </template>
        </CardEquipe>
      </div>
    </div>

    <NuxtLink
      v-if="minhasEquipes.length > 0"
      to="/times/nova"
      class="btn-floating btn-large acento fab-fixo"
      aria-label="Criar nova equipe"
    >
      <i class="material-icons" aria-hidden="true">add</i>
    </NuxtLink>
  </div>
</template>

<style scoped>
.filtro-modalidade {
  min-width: 200px;
}

.resumo {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  font-size: 0.88rem;
}

.resumo li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}

.resumo .material-icons {
  font-size: 18px;
  color: var(--cor-primaria-clara);
}
</style>
