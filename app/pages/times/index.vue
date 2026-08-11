<script setup lang="ts">
import { MODALIDADES, rotuloModalidade } from '~/data/regras'
import { formatarData } from '~/utils/texto'

useSeoMeta({ title: 'Meus Times' })

const { minhasEquipes } = useEquipes()
const { equipeAtiva, definirEquipeAtiva } = useEquipeAtiva()
const { elencoDe } = useElenco()
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Meus Times</h1>
        <p>Uma conta, várias franquias: administre suas equipes de futebol, vôlei e basquete.</p>
      </div>
      <NuxtLink to="/times/nova" class="btn acento">
        <i class="material-icons left" aria-hidden="true">add</i>Nova equipe
      </NuxtLink>
    </div>

    <EstadoVazio
      v-if="minhasEquipes.length === 0"
      icone="shield"
      titulo="Nenhuma equipe cadastrada"
      descricao="Cadastre uma equipe para começar a disputar competições e amistosos."
    >
      <NuxtLink to="/times/nova" class="btn acento">Criar equipe</NuxtLink>
    </EstadoVazio>

    <ul v-else class="collection">
      <li v-for="equipe in minhasEquipes" :key="equipe.id" class="collection-item linha">
        <BrasaoEquipe :equipe="equipe" :tamanho="46" />

        <div class="dados">
          <NuxtLink :to="`/times/${equipe.id}`" class="nome">{{ equipe.nome }}</NuxtLink>
          <div class="meta">
            <ChipModalidade :modalidade="equipe.modalidade" />
            <span class="etiqueta">{{ elencoDe(equipe.id).length }} atletas</span>
            <span class="etiqueta">Desde {{ formatarData(equipe.fundacao) }}</span>
            <span v-if="equipe.id === equipeAtiva?.id" class="etiqueta" style="color: var(--cor-primaria)">
              Em administração
            </span>
          </div>
        </div>

        <div class="acoes">
          <button
            v-if="equipe.id !== equipeAtiva?.id"
            type="button"
            class="btn-flat"
            @click="definirEquipeAtiva(equipe.id)"
          >
            Administrar
          </button>
          <NuxtLink :to="`/times/${equipe.id}/editar`" class="btn-flat">
            <i class="material-icons left" aria-hidden="true">edit</i>Editar
          </NuxtLink>
        </div>
      </li>
    </ul>

    <p class="grey-text" style="margin-top: 18px; font-size: 0.88rem">
      Modalidades disponíveis: {{ MODALIDADES.map((m) => rotuloModalidade(m)).join(', ') }}.
    </p>
  </div>
</template>

<style scoped>
.linha {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.dados {
  flex: 1 1 240px;
  min-width: 0;
}

.nome {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--texto);
}

.nome:hover {
  color: var(--cor-primaria);
  text-decoration: underline;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.acoes {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
</style>
