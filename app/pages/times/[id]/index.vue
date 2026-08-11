<script setup lang="ts">
import { regrasDe, rotuloCategoria, rotuloEstilo, rotuloSexo } from '~/data/regras'
import { corDeTextoSobre, formatarData, formatarPercentual, formatarRegiao } from '~/utils/texto'
import type { FiltroTipoConfronto } from '~/composables/useConfrontos'

/** Vitrine pública do clube: acessível sem sessão, feita para ser compartilhada. */
const route = useRoute()
const router = useRouter()

const { buscarEquipe, ehMinha, localDe, nomeDoCartola } = useEquipes()
const { agendaDaEquipe, historicoDaEquipe, estatisticas, ranking } = useConfrontos()
const { resumoDaEquipe } = useAvaliacoes()
const { elencoDe } = useElenco()
const { autenticado } = useAuth()

const equipe = computed(() => buscarEquipe(String(route.params.id)))

if (!equipe.value) {
  throw createError({ statusCode: 404, statusMessage: 'Equipe não encontrada', fatal: true })
}

const clube = computed(() => equipe.value!)
const regras = computed(() => regrasDe(clube.value.modalidade))
const dono = computed(() => ehMinha(clube.value))
const local = computed(() => localDe(clube.value.localId))
const stats = computed(() => estatisticas(clube.value))
const posicao = computed(() => ranking(clube.value))
const avaliacoes = computed(() => resumoDaEquipe(clube.value.id))
const elenco = computed(() => elencoDe(clube.value.id))

const ABAS = [
  { id: 'visao', rotulo: 'Visão geral', icone: 'info' },
  { id: 'elenco', rotulo: 'Elenco', icone: 'groups' },
  { id: 'estatisticas', rotulo: 'Estatísticas', icone: 'insights' },
  { id: 'avaliacoes', rotulo: 'Avaliações', icone: 'star' },
  { id: 'confrontos', rotulo: 'Confrontos', icone: 'event' },
] as const

type Aba = (typeof ABAS)[number]['id']

const aba = ref<Aba>(
  ABAS.some((a) => a.id === route.query.aba) ? (route.query.aba as Aba) : 'visao',
)

// A aba fica na URL: link de estatística abre direto na estatística.
watch(aba, (valor) => {
  router.replace({ query: { ...route.query, aba: valor === 'visao' ? undefined : valor } })
})

const filtroTipo = ref<FiltroTipoConfronto>('todos')
const agenda = computed(() => agendaDaEquipe(clube.value.id, filtroTipo.value))
const historico = computed(() => historicoDaEquipe(clube.value.id, filtroTipo.value))

const desafioAberto = ref(false)

const estiloCabecalho = computed(() => ({
  background: `linear-gradient(120deg, ${clube.value.cores.primaria} 0%, ${clube.value.cores.primaria} 62%, ${clube.value.cores.secundaria} 100%)`,
  color: corDeTextoSobre(clube.value.cores.primaria),
}))

useSeoMeta({
  title: () => clube.value.nome,
  description: () =>
    `${clube.value.nome} — ${regras.value.nome} ${rotuloCategoria(clube.value.categoria)} de ${formatarRegiao(clube.value.regiao)}. ${elenco.value.length} atletas, ${stats.value.jogos} jogos disputados.`,
  ogTitle: () => `${clube.value.nome} · Confrontos`,
  ogDescription: () => `Perfil do clube no Confrontos: ranking, elenco, avaliações e agenda.`,
})

function nomeAdversario(id: string): string {
  return buscarEquipe(id)?.nome ?? 'Adversário'
}
</script>

<template>
  <div>
    <header class="cabecalho-clube" :style="estiloCabecalho">
      <BrasaoEquipe :equipe="clube" :tamanho="88" />

      <div class="identidade">
        <h1>{{ clube.nome }}</h1>
        <p class="linha-meta">
          <ChipModalidade :modalidade="clube.modalidade" />
          <span class="etiqueta-clara">{{ rotuloCategoria(clube.categoria) }}</span>
          <span class="etiqueta-clara">{{ rotuloSexo(clube.sexo) }}</span>
          <span class="etiqueta-clara">{{ rotuloEstilo(clube.estilo) }}</span>
        </p>
        <p class="linha-meta">
          <span><i class="material-icons" aria-hidden="true">person</i>{{ nomeDoCartola(clube.cartolaId) }}</span>
          <span><i class="material-icons" aria-hidden="true">place</i>{{ formatarRegiao(clube.regiao) }}</span>
          <span><i class="material-icons" aria-hidden="true">flag</i>Desde {{ formatarData(clube.fundacao) }}</span>
        </p>
      </div>

      <div class="acoes-clube">
        <NuxtLink v-if="dono" :to="`/times/${clube.id}/editar`" class="btn acento" data-cy="btn-editar">
          <i class="material-icons left" aria-hidden="true">edit</i>Editar
        </NuxtLink>
        <button v-else-if="autenticado" type="button" class="btn acento" data-cy="btn-desafiar" @click="desafioAberto = true">
          <i class="material-icons left" aria-hidden="true">sports_kabaddi</i>Desafiar
        </button>
        <NuxtLink v-else :to="{ path: '/login', query: { redirecionar: `/times/${clube.id}` } }" class="btn acento">
          Entrar para desafiar
        </NuxtLink>
      </div>
    </header>

    <div class="cartoes-topo">
      <div class="painel metrica">
        <span class="rotulo">Ranking de {{ regras.nome }}</span>
        <strong v-if="posicao.posicao">{{ posicao.posicao }}º<small>/{{ posicao.total }}</small></strong>
        <strong v-else class="sem-dado">Sem histórico</strong>
      </div>
      <div class="painel metrica">
        <span class="rotulo">Avaliação dos cartolas</span>
        <strong v-if="avaliacoes.media !== null">
          {{ avaliacoes.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) }}
          <small>({{ avaliacoes.total }})</small>
        </strong>
        <strong v-else class="sem-dado">Ainda sem avaliações</strong>
      </div>
      <div class="painel metrica">
        <span class="rotulo">Elenco</span>
        <strong>{{ elenco.length }}<small>/{{ regras.elenco.max }}</small></strong>
      </div>
      <div class="painel metrica">
        <span class="rotulo">Mando de jogo</span>
        <strong v-if="local" class="pequeno">{{ local.nome }}</strong>
        <strong v-else class="sem-dado">A definir</strong>
      </div>
    </div>

    <nav class="abas" aria-label="Seções do clube">
      <button
        v-for="item in ABAS"
        :key="item.id"
        type="button"
        :class="{ ativa: aba === item.id }"
        :aria-current="aba === item.id ? 'true' : undefined"
        :data-cy="`aba-${item.id}`"
        @click="aba = item.id"
      >
        <i class="material-icons" aria-hidden="true">{{ item.icone }}</i>{{ item.rotulo }}
      </button>
    </nav>

    <!-- Visão geral -->
    <section v-if="aba === 'visao'" class="row">
      <div class="col s12 m6">
        <div class="painel">
          <h2 class="titulo-secao">Identidade</h2>
          <ul class="lista-dados">
            <li><span>Nome oficial</span><strong>{{ clube.nome }}</strong></li>
            <li><span>Cartola responsável</span><strong>{{ nomeDoCartola(clube.cartolaId) }}</strong></li>
            <li><span>Fundação</span><strong>{{ formatarData(clube.fundacao) }}</strong></li>
            <li>
              <span>Cores oficiais</span>
              <strong class="cores">
                <span :style="{ background: clube.cores.primaria }" :title="clube.cores.primaria" />
                <span :style="{ background: clube.cores.secundaria }" :title="clube.cores.secundaria" />
              </strong>
            </li>
            <li><span>Região</span><strong>{{ formatarRegiao(clube.regiao) }}</strong></li>
          </ul>
        </div>
      </div>

      <div class="col s12 m6">
        <div class="painel">
          <h2 class="titulo-secao">Logística</h2>
          <ul class="lista-dados">
            <li><span>Modalidade</span><strong>{{ regras.nome }}</strong></li>
            <li><span>Sexo</span><strong>{{ rotuloSexo(clube.sexo) }}</strong></li>
            <li><span>Categoria</span><strong>{{ rotuloCategoria(clube.categoria) }}</strong></li>
            <li><span>Tipo de equipe</span><strong>{{ rotuloEstilo(clube.estilo) }}</strong></li>
            <li>
              <span>Estádio/ginásio</span>
              <strong>{{ local ? `${local.nome} — ${local.endereco}` : 'A definir' }}</strong>
            </li>
          </ul>
        </div>

        <div class="painel" style="margin-top: 16px">
          <h2 class="titulo-secao">Próximo confronto</h2>
          <CardConfronto v-if="agenda[0]" :confronto="agenda[0]" :equipe-destaque-id="clube.id" />
          <p v-else class="grey-text" style="margin: 0">Nenhum jogo agendado.</p>
        </div>
      </div>
    </section>

    <!-- Elenco -->
    <section v-else-if="aba === 'elenco'" class="painel">
      <ListaElenco :equipe="clube" :editavel="dono" />
    </section>

    <!-- Estatísticas -->
    <section v-else-if="aba === 'estatisticas'">
      <div v-if="stats.jogos === 0" class="painel">
        <EstadoVazio
          icone="insights"
          titulo="Sem histórico"
          descricao="Esta equipe ainda não disputou confrontos encerrados, então não há estatística nem posição no ranking."
        />
      </div>

      <template v-else>
        <div class="cartoes-topo">
          <div class="painel metrica">
            <span class="rotulo">Jogos</span><strong>{{ stats.jogos }}</strong>
          </div>
          <div class="painel metrica">
            <span class="rotulo">Aproveitamento</span><strong>{{ formatarPercentual(stats.aproveitamento) }}</strong>
          </div>
          <div class="painel metrica">
            <span class="rotulo">{{ regras.unidade.pro }} / {{ regras.unidade.contra }}</span>
            <strong>{{ stats.marcados }} / {{ stats.sofridos }}</strong>
          </div>
          <div class="painel metrica">
            <span class="rotulo">Saldo</span>
            <strong>{{ stats.saldo > 0 ? `+${stats.saldo}` : stats.saldo }}</strong>
          </div>
        </div>

        <div class="row">
          <div class="col s12 m6">
            <div class="painel">
              <h2 class="titulo-secao">Retrospecto</h2>
              <ul class="lista-dados">
                <li><span>Vitórias</span><strong>{{ stats.vitorias }}</strong></li>
                <li v-if="regras.admiteEmpate"><span>Empates</span><strong>{{ stats.empates }}</strong></li>
                <li><span>Derrotas</span><strong>{{ stats.derrotas }}</strong></li>
                <li>
                  <span>Últimos jogos</span>
                  <strong class="serie">
                    <span v-for="(resultado, i) in stats.serie" :key="i" :class="resultado">{{ resultado }}</span>
                  </strong>
                </li>
              </ul>
            </div>
          </div>

          <div class="col s12 m6">
            <div class="painel">
              <h2 class="titulo-secao">Maiores vitórias</h2>
              <ul v-if="stats.maioresVitorias.length" class="lista-dados">
                <li v-for="destaque in stats.maioresVitorias" :key="destaque.confrontoId">
                  <span>{{ nomeAdversario(destaque.adversarioId) }} · {{ formatarData(destaque.data) }}</span>
                  <strong>{{ destaque.marcados }} × {{ destaque.sofridos }}</strong>
                </li>
              </ul>
              <p v-else class="grey-text" style="margin: 0">Nenhuma vitória registrada.</p>
            </div>

            <div class="painel" style="margin-top: 16px">
              <h2 class="titulo-secao">Piores derrotas</h2>
              <ul v-if="stats.pioresDerrotas.length" class="lista-dados">
                <li v-for="destaque in stats.pioresDerrotas" :key="destaque.confrontoId">
                  <span>{{ nomeAdversario(destaque.adversarioId) }} · {{ formatarData(destaque.data) }}</span>
                  <strong>{{ destaque.marcados }} × {{ destaque.sofridos }}</strong>
                </li>
              </ul>
              <p v-else class="grey-text" style="margin: 0">Nenhuma derrota registrada.</p>
            </div>
          </div>
        </div>
      </template>
    </section>

    <!-- Avaliações -->
    <section v-else-if="aba === 'avaliacoes'" class="painel">
      <PainelAvaliacoes :equipe="clube" />
    </section>

    <!-- Confrontos -->
    <section v-else>
      <div class="painel" style="margin-bottom: 16px">
        <label class="campo-rotulo" for="filtro-tipo">Tipo de confronto</label>
        <select id="filtro-tipo" v-model="filtroTipo" class="browser-default" style="max-width: 260px">
          <option value="todos">Todos</option>
          <option value="oficial">Competição oficial</option>
          <option value="amistoso">Amistosos</option>
        </select>
      </div>

      <div class="row">
        <div class="col s12 l6">
          <h2 class="titulo-secao">Próximas partidas</h2>
          <div v-if="agenda.length" class="lista-confrontos">
            <CardConfronto v-for="confronto in agenda" :key="confronto.id" :confronto="confronto" :equipe-destaque-id="clube.id" />
          </div>
          <EstadoVazio v-else icone="event_available" titulo="Agenda vazia" descricao="Nenhuma partida agendada para esta equipe." />
        </div>

        <div class="col s12 l6">
          <h2 class="titulo-secao">Histórico</h2>
          <div v-if="historico.length" class="lista-confrontos">
            <CardConfronto v-for="confronto in historico" :key="confronto.id" :confronto="confronto" :equipe-destaque-id="clube.id" />
          </div>
          <EstadoVazio v-else icone="history" titulo="Sem histórico" descricao="Esta equipe ainda não tem confrontos encerrados." />
        </div>
      </div>
    </section>

    <ModalDesafio v-model:aberto="desafioAberto" :oponente="clube" />
  </div>
</template>

<style scoped>
.cabecalho-clube {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 22px;
  border-radius: var(--raio);
  box-shadow: var(--sombra-1);
  margin-bottom: 18px;
}

.cabecalho-clube h1 {
  margin: 0;
  font-size: 1.8rem;
  color: inherit;
}

.identidade {
  flex: 1 1 280px;
  min-width: 0;
}

.linha-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 8px 0 0;
  font-size: 0.9rem;
}

.linha-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.linha-meta .material-icons {
  font-size: 17px;
}

.etiqueta-clara {
  background: rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 2px 10px;
  font-weight: 500;
}

.cartoes-topo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.metrica {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metrica .rotulo {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--texto-suave);
}

.metrica strong {
  font-size: 1.6rem;
  line-height: 1.1;
}

.metrica strong small {
  font-size: 0.9rem;
  color: var(--texto-suave);
}

.metrica .sem-dado,
.metrica .pequeno {
  font-size: 1rem;
  font-weight: 500;
}

.metrica .sem-dado {
  color: var(--texto-suave);
}

.abas {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid var(--borda);
  margin-bottom: 18px;
}

.abas button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  padding: 12px 14px;
  cursor: pointer;
  color: var(--texto-suave);
  font: inherit;
  font-weight: 500;
  white-space: nowrap;
}

.abas button.ativa {
  color: var(--cor-primaria);
  box-shadow: inset 0 -3px 0 var(--cor-acento);
}

.abas .material-icons {
  font-size: 18px;
}

.titulo-secao {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--texto-suave);
  margin: 0 0 12px;
}

.lista-dados {
  list-style: none;
  margin: 0;
  padding: 0;
}

.lista-dados li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--borda);
}

.lista-dados li:last-child {
  border-bottom: 0;
}

.lista-dados span {
  color: var(--texto-suave);
}

.lista-dados strong {
  text-align: right;
}

.cores {
  display: inline-flex;
  gap: 6px;
}

.cores span {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--borda);
  display: inline-block;
}

.lista-confrontos {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
