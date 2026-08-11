<script setup lang="ts">
import { regrasDe } from '~/data/regras'
import { formatarPercentual } from '~/utils/texto'
import type { Modalidade } from '~/types'

const props = withDefaults(
  defineProps<{
    competicaoId: string
    modalidade: Modalidade
    equipeDestaqueId?: string | null
  }>(),
  { equipeDestaqueId: null },
)

const { classificacao } = useCompeticoes()
const { buscarEquipe } = useEquipes()

const regras = computed(() => regrasDe(props.modalidade))
const linhas = computed(() => classificacao(props.competicaoId))
</script>

<template>
  <div>
    <div class="tabela-rolagem">
      <table class="classificacao striped">
        <caption class="apenas-leitores">
          Classificação da competição, ordenada por {{ regras.criteriosDesempate.join(', ') }}
        </caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Equipe</th>
            <th scope="col" title="Pontos">P</th>
            <th scope="col" title="Jogos">J</th>
            <th scope="col" title="Vitórias">V</th>
            <!-- Vôlei e basquete não admitem empate: a coluna nem aparece. -->
            <th v-if="regras.admiteEmpate" scope="col" title="Empates">E</th>
            <th scope="col" title="Derrotas">D</th>
            <th scope="col" :title="regras.unidade.pro">{{ regras.unidade.pro }}</th>
            <th scope="col" :title="regras.unidade.contra">{{ regras.unidade.contra }}</th>
            <th scope="col" title="Saldo">SL</th>
            <th scope="col">%</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="linha in linhas"
            :key="linha.equipeId"
            :class="{ 'minha-equipe': linha.equipeId === equipeDestaqueId }"
          >
            <td>{{ linha.posicao }}</td>
            <td>
              <NuxtLink
                v-if="buscarEquipe(linha.equipeId)"
                :to="`/times/${linha.equipeId}`"
                class="celula-equipe"
              >
                <BrasaoEquipe :equipe="buscarEquipe(linha.equipeId)!" :tamanho="26" />
                <span>{{ buscarEquipe(linha.equipeId)!.nome }}</span>
              </NuxtLink>
            </td>
            <td><strong>{{ linha.pontos }}</strong></td>
            <td>{{ linha.jogos }}</td>
            <td>{{ linha.vitorias }}</td>
            <td v-if="regras.admiteEmpate">{{ linha.empates }}</td>
            <td>{{ linha.derrotas }}</td>
            <td>{{ linha.marcados }}</td>
            <td>{{ linha.sofridos }}</td>
            <td>{{ linha.saldo > 0 ? `+${linha.saldo}` : linha.saldo }}</td>
            <td>{{ formatarPercentual(linha.aproveitamento) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="criterios">
      <i class="material-icons" aria-hidden="true">gavel</i>
      Critérios de desempate: {{ regras.criteriosDesempate.join(' › ') }}.
      Vitória vale {{ regras.pontos.vitoria }}
      <template v-if="regras.admiteEmpate">, empate {{ regras.pontos.empate }}</template>
      e derrota {{ regras.pontos.derrota }}.
    </p>
  </div>
</template>

<style scoped>
.celula-equipe {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--texto);
  white-space: nowrap;
}

.celula-equipe:hover {
  color: var(--cor-primaria);
  text-decoration: underline;
}

.criterios {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  color: var(--texto-suave);
  font-size: 0.82rem;
}

.criterios .material-icons {
  font-size: 16px;
}
</style>
