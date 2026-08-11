<script setup lang="ts">
import { regrasDe } from '~/data/regras'
import { agruparPorPosicao, elencoIncompleto, idadeEm } from '~/utils/elenco'
import type { Equipe } from '~/types'

const props = withDefaults(defineProps<{ equipe: Equipe; editavel?: boolean }>(), {
  editavel: false,
})

const { elencoDe, agentesLivres, vincularAtleta, criarAtleta, desvincularAtleta } = useElenco()
const { avisar } = useNotificacao()

const regras = computed(() => regrasDe(props.equipe.modalidade))
const elenco = computed(() => elencoDe(props.equipe.id))
const grupos = computed(() => agruparPorPosicao(props.equipe, elenco.value))
const incompleto = computed(() => elencoIncompleto(props.equipe, elenco.value))
const referencia = agora()

const mostrandoForm = ref(false)
const modo = ref<'livre' | 'novo'>('livre')
const erros = ref<string[]>([])
const salvando = ref(false)

const buscaLivre = ref('')
const livres = computed(() => agentesLivres(props.equipe, buscaLivre.value))
const livreSelecionadoId = ref('')

function proximoNumeroLivre(): number {
  const usados = new Set(elenco.value.map((a) => a.numero))
  for (let n = 1; n <= 99; n++) if (!usados.has(n)) return n
  return 0
}

const numeroVinculo = ref(1)
const novo = reactive({ nome: '', posicao: '', numero: 1, nascimento: '' })

watch(
  () => props.equipe.id,
  () => {
    novo.posicao = regras.value.posicoes[0] ?? ''
    numeroVinculo.value = proximoNumeroLivre()
    novo.numero = numeroVinculo.value
  },
  { immediate: true },
)

function abrirFormulario(): void {
  erros.value = []
  numeroVinculo.value = proximoNumeroLivre()
  novo.numero = numeroVinculo.value
  mostrandoForm.value = true
}

async function vincular(): Promise<void> {
  erros.value = []
  if (!livreSelecionadoId.value) {
    erros.value = ['Escolha um atleta na lista.']
    return
  }
  salvando.value = true
  try {
    const resultado = await vincularAtleta(props.equipe, livreSelecionadoId.value, numeroVinculo.value)
    if (!resultado.ok) {
      erros.value = resultado.erros
      return
    }
    avisar('Atleta vinculado ao elenco.', 'ok')
    livreSelecionadoId.value = ''
    numeroVinculo.value = proximoNumeroLivre()
  } finally {
    salvando.value = false
  }
}

async function adicionar(): Promise<void> {
  erros.value = []
  salvando.value = true
  try {
    const resultado = await criarAtleta(props.equipe, { ...novo })
    if (!resultado.ok) {
      erros.value = resultado.erros
      return
    }
    avisar('Atleta adicionado ao elenco.', 'ok')
    novo.nome = ''
    novo.nascimento = ''
    novo.numero = proximoNumeroLivre()
  } finally {
    salvando.value = false
  }
}

async function remover(atletaId: string, nome: string): Promise<void> {
  if (typeof window !== 'undefined' && !window.confirm(`Desvincular ${nome} do elenco?`)) return
  await desvincularAtleta(atletaId)
  avisar(`${nome} voltou ao mercado.`, 'info')
}
</script>

<template>
  <section aria-label="Elenco da equipe">
    <div class="topo">
      <p class="resumo">
        <strong>{{ elenco.length }}</strong> atletas vinculados
        <span class="grey-text">(limite {{ regras.elenco.max }} para {{ regras.nome }})</span>
      </p>
      <button v-if="editavel && !mostrandoForm" type="button" class="btn acento" @click="abrirFormulario">
        <i class="material-icons left" aria-hidden="true">person_add</i>Vincular atleta
      </button>
    </div>

    <div v-if="incompleto" class="aviso-caixa" style="margin-bottom: 16px">
      Elenco abaixo do mínimo de {{ regras.elenco.min }} atletas para disputar {{ regras.nome }}.
    </div>

    <div v-if="editavel && mostrandoForm" class="painel" style="margin-bottom: 20px">
      <div class="abas-modo">
        <button type="button" class="btn-flat" :class="{ ativo: modo === 'livre' }" @click="modo = 'livre'">
          Buscar na base
        </button>
        <button type="button" class="btn-flat" :class="{ ativo: modo === 'novo' }" @click="modo = 'novo'">
          Cadastrar atleta
        </button>
        <button type="button" class="btn-flat right" @click="mostrandoForm = false">Fechar</button>
      </div>

      <div v-if="modo === 'livre'" class="row" style="margin-bottom: 0">
        <div class="col s12 m5">
          <label class="campo-rotulo" for="busca-livre">Atletas sem clube</label>
          <input id="busca-livre" v-model="buscaLivre" type="search" class="browser-default" placeholder="Buscar por nome" style="height: 42px">
        </div>
        <div class="col s12 m5">
          <label class="campo-rotulo" for="select-livre">Atleta</label>
          <select id="select-livre" v-model="livreSelecionadoId" class="browser-default">
            <option value="">Escolha um atleta</option>
            <option v-for="atleta in livres" :key="atleta.id" :value="atleta.id">
              {{ atleta.nome }} — {{ atleta.posicao }}
            </option>
          </select>
          <small v-if="livres.length === 0" class="grey-text">Nenhum atleta livre com posição de {{ regras.nome }}.</small>
        </div>
        <div class="col s6 m2">
          <label class="campo-rotulo" for="numero-livre">Número</label>
          <input id="numero-livre" v-model.number="numeroVinculo" type="number" min="1" max="99" class="browser-default" style="height: 42px">
        </div>
        <div class="col s12">
          <button type="button" class="btn" :class="{ desabilitado: salvando }" :disabled="salvando" @click="vincular">
            {{ salvando ? 'Vinculando…' : 'Vincular ao elenco' }}
          </button>
        </div>
      </div>

      <div v-else class="row" style="margin-bottom: 0">
        <div class="col s12 m4">
          <label class="campo-rotulo" for="novo-nome">Nome</label>
          <input id="novo-nome" v-model="novo.nome" type="text" class="browser-default" style="height: 42px">
        </div>
        <div class="col s12 m3">
          <label class="campo-rotulo" for="novo-posicao">Posição</label>
          <select id="novo-posicao" v-model="novo.posicao" class="browser-default">
            <option v-for="posicao in regras.posicoes" :key="posicao" :value="posicao">{{ posicao }}</option>
          </select>
        </div>
        <div class="col s6 m2">
          <label class="campo-rotulo" for="novo-numero">Número</label>
          <input id="novo-numero" v-model.number="novo.numero" type="number" min="1" max="99" class="browser-default" style="height: 42px">
        </div>
        <div class="col s6 m3">
          <label class="campo-rotulo" for="novo-nascimento">Nascimento</label>
          <input id="novo-nascimento" v-model="novo.nascimento" type="date" class="browser-default" style="height: 42px">
        </div>
        <div class="col s12">
          <button type="button" class="btn" :class="{ desabilitado: salvando }" :disabled="salvando" @click="adicionar">
            {{ salvando ? 'Salvando…' : 'Adicionar ao elenco' }}
          </button>
        </div>
      </div>

      <div v-if="erros.length" class="aviso-caixa erro" style="margin-top: 12px">
        <ul class="lista-erros">
          <li v-for="erro in erros" :key="erro">{{ erro }}</li>
        </ul>
      </div>
    </div>

    <EstadoVazio
      v-if="elenco.length === 0"
      icone="groups"
      titulo="Elenco vazio"
      :descricao="editavel ? 'Vincule atletas para poder disputar competições e amistosos.' : 'Este clube ainda não publicou seu elenco.'"
    >
      <button v-if="editavel" type="button" class="btn acento" @click="abrirFormulario">
        Vincular primeiro atleta
      </button>
    </EstadoVazio>

    <div v-for="grupo in grupos" :key="grupo.posicao" class="grupo">
      <h3 class="titulo-grupo">{{ grupo.posicao }} <span class="grey-text">({{ grupo.atletas.length }})</span></h3>
      <ul class="collection">
        <li v-for="atleta in grupo.atletas" :key="atleta.id" class="collection-item atleta">
          <span class="numero">{{ atleta.numero }}</span>
          <span class="nome">{{ atleta.nome }}</span>
          <span class="idade grey-text">
            {{ idadeEm(atleta.nascimento, referencia) }} anos
          </span>
          <button
            v-if="editavel"
            type="button"
            class="btn-flat remover"
            :aria-label="`Desvincular ${atleta.nome}`"
            @click="remover(atleta.id, atleta.nome)"
          >
            <i class="material-icons" aria-hidden="true">person_remove</i>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.topo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.resumo {
  margin: 0;
}

.abas-modo {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--borda);
  padding-bottom: 8px;
}

.abas-modo .ativo {
  color: var(--cor-primaria);
  box-shadow: inset 0 -3px 0 var(--cor-acento);
}

.titulo-grupo {
  font-size: 1rem;
  margin: 18px 0 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--texto-suave);
}

.atleta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.numero {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--superficie-alt);
  font-weight: 700;
  font-size: 0.85rem;
  flex: 0 0 auto;
}

.nome {
  font-weight: 500;
  flex: 1 1 auto;
}

.idade {
  font-size: 0.84rem;
}

.remover {
  padding: 0 8px;
}
</style>
