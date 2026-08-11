<script setup lang="ts">
import { CATEGORIAS, ESTILOS, MODALIDADES, SEXOS, rotuloModalidade } from '~/data/regras'
import { FILTRO_VAZIO, filtroAtivo } from '~/utils/radar'
import { formatarRegiao } from '~/utils/texto'
import type { FiltroRadar, Regiao } from '~/types'

const props = defineProps<{ total: number }>()
const filtro = defineModel<FiltroRadar>({ required: true })

const { equipes } = useEquipes()
const {
  estado: estadoGeo,
  mensagem: mensagemGeo,
  definirOrigemManual,
  limparOrigem,
  usarMinhaLocalizacao,
} = useGeolocalizacao()

/** Opções vindas dos dados, não de uma lista fixa. */
const ufs = computed(() => [...new Set(equipes.value.map((e) => e.regiao.uf))].sort())

const cidades = computed(() => {
  const daUf = filtro.value.uf
    ? equipes.value.filter((e) => e.regiao.uf === filtro.value.uf)
    : equipes.value
  return [...new Set(daUf.map((e) => e.regiao.cidade))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
})

const bairrosComCoordenada = computed<Regiao[]>(() => {
  const vistos = new Set<string>()
  return equipes.value
    .map((e) => e.regiao)
    .filter((r) => typeof r.lat === 'number' && typeof r.lng === 'number')
    .filter((r) => {
      const chave = `${r.bairro}|${r.cidade}`
      if (vistos.has(chave)) return false
      vistos.add(chave)
      return true
    })
    .sort((a, b) => a.cidade.localeCompare(b.cidade, 'pt-BR'))
})

const referenciaManual = ref('')

watch(referenciaManual, (valor) => {
  const regiao = bairrosComCoordenada.value.find((r) => `${r.bairro}|${r.cidade}` === valor)
  if (regiao) definirOrigemManual(regiao)
})

const temFiltro = computed(() => filtroAtivo(filtro.value))

function limpar(): void {
  filtro.value = { ...FILTRO_VAZIO }
  referenciaManual.value = ''
  limparOrigem()
}

async function localizar(): Promise<void> {
  await usarMinhaLocalizacao()
}
</script>

<template>
  <section class="painel" aria-label="Filtros de busca de oponentes">
    <div class="row" style="margin-bottom: 0">
      <div class="col s12 m6 l3">
        <label class="campo-rotulo" for="filtro-busca">Nome da equipe</label>
        <input
          id="filtro-busca"
          v-model="filtro.busca"
          type="search"
          class="browser-default"
          placeholder="Buscar por nome"
          style="height: 42px"
        >
      </div>

      <div class="col s12 m6 l3">
        <label class="campo-rotulo" for="filtro-modalidade">Modalidade</label>
        <select id="filtro-modalidade" v-model="filtro.modalidade" class="browser-default">
          <option value="">Todas</option>
          <option v-for="modalidade in MODALIDADES" :key="modalidade" :value="modalidade">
            {{ rotuloModalidade(modalidade) }}
          </option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="campo-rotulo" for="filtro-uf">UF</label>
        <select id="filtro-uf" v-model="filtro.uf" class="browser-default">
          <option value="">Todas</option>
          <option v-for="uf in ufs" :key="uf" :value="uf">{{ uf }}</option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="campo-rotulo" for="filtro-cidade">Cidade</label>
        <select id="filtro-cidade" v-model="filtro.cidade" class="browser-default">
          <option value="">Todas</option>
          <option v-for="cidade in cidades" :key="cidade" :value="cidade">{{ cidade }}</option>
        </select>
      </div>

      <div class="col s12 m6 l2">
        <label class="campo-rotulo" for="filtro-bairro">Bairro</label>
        <input
          id="filtro-bairro"
          v-model="filtro.bairro"
          type="search"
          class="browser-default"
          placeholder="Bairro"
          style="height: 42px"
        >
      </div>
    </div>

    <div class="row" style="margin-bottom: 0">
      <div class="col s12 m4 l3">
        <label class="campo-rotulo" for="filtro-estilo">Tipo de equipe</label>
        <select id="filtro-estilo" v-model="filtro.estilo" class="browser-default">
          <option value="">Todos</option>
          <option v-for="estilo in ESTILOS" :key="estilo.valor" :value="estilo.valor">
            {{ estilo.rotulo }}
          </option>
        </select>
      </div>

      <div class="col s6 m4 l2">
        <label class="campo-rotulo" for="filtro-categoria">Categoria</label>
        <select id="filtro-categoria" v-model="filtro.categoria" class="browser-default">
          <option value="">Todas</option>
          <option v-for="categoria in CATEGORIAS" :key="categoria.valor" :value="categoria.valor">
            {{ categoria.rotulo }}
          </option>
        </select>
      </div>

      <div class="col s6 m4 l2">
        <label class="campo-rotulo" for="filtro-sexo">Sexo</label>
        <select id="filtro-sexo" v-model="filtro.sexo" class="browser-default">
          <option value="">Todos</option>
          <option v-for="sexo in SEXOS" :key="sexo.valor" :value="sexo.valor">{{ sexo.rotulo }}</option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="campo-rotulo" for="filtro-raio">Raio</label>
        <select id="filtro-raio" v-model.number="filtro.raioKm" class="browser-default">
          <option :value="0">Sem limite</option>
          <option :value="5">Até 5 km</option>
          <option :value="15">Até 15 km</option>
          <option :value="50">Até 50 km</option>
        </select>
      </div>

      <div class="col s6 m6 l3" style="display: flex; align-items: flex-end; gap: 8px">
        <button type="button" class="btn-flat" @click="localizar">
          <i class="material-icons left" aria-hidden="true">my_location</i>Perto de mim
        </button>
        <button v-if="temFiltro" type="button" class="btn-flat" @click="limpar">Limpar</button>
      </div>
    </div>

    <!-- Sem permissão de GPS, a proximidade continua possível pelo bairro. -->
    <div v-if="estadoGeo === 'negado' || estadoGeo === 'indisponivel'" class="aviso-caixa" style="margin-top: 12px">
      <p style="margin: 0 0 8px">{{ mensagemGeo }}</p>
      <label class="campo-rotulo" for="filtro-referencia">Bairro de referência</label>
      <select id="filtro-referencia" v-model="referenciaManual" class="browser-default" style="max-width: 340px">
        <option value="">Escolha um bairro</option>
        <option v-for="regiao in bairrosComCoordenada" :key="`${regiao.bairro}|${regiao.cidade}`" :value="`${regiao.bairro}|${regiao.cidade}`">
          {{ formatarRegiao(regiao) }}
        </option>
      </select>
    </div>

    <p v-else-if="mensagemGeo" class="grey-text" style="margin: 12px 0 0; font-size: 0.86rem">
      {{ mensagemGeo }}
    </p>

    <p class="contador" aria-live="polite">
      <strong>{{ props.total }}</strong>
      {{ props.total === 1 ? 'equipe encontrada' : 'equipes encontradas' }}
    </p>
  </section>
</template>

<style scoped>
.contador {
  margin: 14px 0 0;
  color: var(--texto-suave);
  font-size: 0.9rem;
}
</style>
