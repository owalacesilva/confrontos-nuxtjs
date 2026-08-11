<script setup lang="ts">
import { dentroDoRaio, ordenarPorProximidade } from '~/utils/geo'
import { filtrarEquipes, filtroParaQuery, queryParaFiltro } from '~/utils/radar'
import type { Equipe, FiltroRadar } from '~/types'

useSeoMeta({ title: 'Buscar Oponentes' })

const route = useRoute()
const router = useRouter()

const { equipes } = useEquipes()
const { equipeAtiva } = useEquipeAtiva()
const { origem } = useGeolocalizacao()

/** Filtro nasce da query string: link de busca é compartilhável e restaurável. */
const filtro = ref<FiltroRadar>(queryParaFiltro(route.query))
const buscaAplicada = ref(filtro.value.busca)
const carregando = ref(true)
const porPagina = 12
const visiveis = ref(porPagina)

let temporizador: ReturnType<typeof setTimeout> | null = null

// Debounce só do texto: os selects aplicam na hora.
watch(
  () => filtro.value.busca,
  (valor) => {
    if (temporizador) clearTimeout(temporizador)
    temporizador = setTimeout(() => {
      buscaAplicada.value = valor
    }, 250)
  },
)

watch(
  filtro,
  (valor) => {
    visiveis.value = porPagina
    router.replace({ query: filtroParaQuery(valor) })
  },
  { deep: true },
)

onMounted(() => {
  // Primeiro render mostra esqueleto: é onde entraria a chamada de API.
  setTimeout(() => {
    carregando.value = false
  }, 220)
})

onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador)
})

/** A equipe em administração não aparece como oponente de si mesma. */
const candidatas = computed<Equipe[]>(() =>
  equipes.value.filter((equipe) => equipe.id !== equipeAtiva.value?.id),
)

const resultado = computed(() => {
  const filtradas = filtrarEquipes(candidatas.value, { ...filtro.value, busca: buscaAplicada.value })
  return dentroDoRaio(ordenarPorProximidade(filtradas, origem.value), filtro.value.raioKm)
})

const lista = computed(() => resultado.value.slice(0, visiveis.value))
const restantes = computed(() => Math.max(0, resultado.value.length - visiveis.value))

const oponente = ref<Equipe | null>(null)
const desafioAberto = ref(false)

function desafiar(equipe: Equipe): void {
  oponente.value = equipe
  desafioAberto.value = true
}
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Buscar Oponentes</h1>
        <p>Radar de equipes associadas: encontre times da sua região e marque um amistoso.</p>
      </div>
    </div>

    <FiltrosRadar v-model="filtro" :total="resultado.length" />

    <div v-if="carregando" class="row" style="margin-top: 18px">
      <div v-for="i in 6" :key="i" class="col s12 m6 l4">
        <div class="esqueleto" style="height: 210px" />
      </div>
    </div>

    <template v-else>
      <EstadoVazio
        v-if="resultado.length === 0"
        icone="travel_explore"
        titulo="Nenhuma equipe encontrada"
        descricao="Tente ampliar a busca: remova o raio, troque a cidade ou limpe os filtros de categoria e tipo de equipe."
      />

      <div v-else class="row" style="margin-top: 18px">
        <div v-for="item in lista" :key="item.equipe.id" class="col s12 m6 l4">
          <CardEquipe :equipe="item.equipe" :distancia-km="item.distanciaKm">
            <template #acoes>
              <button type="button" class="btn-flat" data-cy="btn-desafiar" @click="desafiar(item.equipe)">
                <i class="material-icons left" aria-hidden="true">sports_kabaddi</i>Desafiar
              </button>
              <NuxtLink :to="`/times/${item.equipe.id}`" class="btn-flat">Ver perfil</NuxtLink>
            </template>
          </CardEquipe>
        </div>
      </div>

      <div v-if="restantes > 0" style="text-align: center; margin-top: 8px">
        <button type="button" class="btn-flat" @click="visiveis += porPagina">
          Carregar mais ({{ restantes }} {{ restantes === 1 ? 'equipe' : 'equipes' }})
        </button>
      </div>
    </template>

    <ModalDesafio v-model:aberto="desafioAberto" :oponente="oponente" />
  </div>
</template>
