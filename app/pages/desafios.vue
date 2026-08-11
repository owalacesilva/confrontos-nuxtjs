<script setup lang="ts">
import { formatarDataHora } from '~/utils/texto'
import type { CaixaDesafio } from '~/utils/desafio'
import type { Desafio } from '~/types'

useSeoMeta({ title: 'Desafios' })

const { caixas, aceitarDesafio, recusarDesafio, cancelarDesafio, contraproporDesafio } = useDesafios()
const { buscarEquipe, localDe, locais, minhasEquipes } = useEquipes()
const { avisar } = useNotificacao()

const ABAS: { id: CaixaDesafio; rotulo: string; icone: string }[] = [
  { id: 'recebidos', rotulo: 'Recebidos', icone: 'inbox' },
  { id: 'enviados', rotulo: 'Enviados', icone: 'send' },
  { id: 'historico', rotulo: 'Histórico', icone: 'history' },
]

const aba = ref<CaixaDesafio>('recebidos')
const lista = computed(() => caixas.value[aba.value])

const processando = ref<string | null>(null)
const recusando = ref<string | null>(null)
const motivo = ref('')
const contrapondo = ref<string | null>(null)
const proposta = reactive({ data: '', localId: null as string | null, mensagem: '' })
const errosProposta = ref<string[]>([])

const meusIds = computed(() => new Set(minhasEquipes.value.map((e) => e.id)))

function minhaEquipeDo(desafio: Desafio) {
  return meusIds.value.has(desafio.desafiadoId)
    ? buscarEquipe(desafio.desafiadoId)
    : buscarEquipe(desafio.desafianteId)
}

function oponenteDo(desafio: Desafio) {
  return meusIds.value.has(desafio.desafiadoId)
    ? buscarEquipe(desafio.desafianteId)
    : buscarEquipe(desafio.desafiadoId)
}

async function aceitar(desafio: Desafio): Promise<void> {
  processando.value = desafio.id
  try {
    const confronto = await aceitarDesafio(desafio.id)
    if (confronto) avisar('Desafio aceito: o amistoso entrou na agenda das duas equipes.', 'ok')
    else avisar('Este desafio não está mais disponível.', 'erro')
  } finally {
    processando.value = null
  }
}

async function recusar(desafio: Desafio): Promise<void> {
  processando.value = desafio.id
  try {
    await recusarDesafio(desafio.id, motivo.value)
    avisar('Desafio recusado.', 'info')
    recusando.value = null
    motivo.value = ''
  } finally {
    processando.value = null
  }
}

async function cancelar(desafio: Desafio): Promise<void> {
  processando.value = desafio.id
  try {
    await cancelarDesafio(desafio.id)
    avisar('Desafio cancelado.', 'info')
  } finally {
    processando.value = null
  }
}

function abrirContraproposta(desafio: Desafio): void {
  contrapondo.value = desafio.id
  errosProposta.value = []
  proposta.data = ''
  proposta.localId = desafio.localId
  proposta.mensagem = ''
}

async function enviarContraproposta(desafio: Desafio): Promise<void> {
  errosProposta.value = []
  if (!proposta.data) {
    errosProposta.value = ['Informe a nova data e hora.']
    return
  }

  processando.value = desafio.id
  try {
    const resultado = await contraproporDesafio(desafio.id, {
      data: new Date(proposta.data).toISOString(),
      localId: proposta.localId,
      mensagem: proposta.mensagem,
    })
    if (!resultado.ok) {
      errosProposta.value = resultado.erros
      return
    }
    avisar('Contraproposta enviada: agora a resposta é do outro lado.', 'ok')
    contrapondo.value = null
  } finally {
    processando.value = null
  }
}

const ROTULO_STATUS: Record<Desafio['status'], string> = {
  pendente: 'Pendente',
  aceito: 'Aceito',
  recusado: 'Recusado',
  cancelado: 'Cancelado',
}
</script>

<template>
  <div>
    <div class="cabecalho-pagina">
      <div>
        <h1>Desafios</h1>
        <p>Convites de amistoso enviados e recebidos pelas suas equipes.</p>
      </div>
      <NuxtLink to="/radar" class="btn acento">
        <i class="material-icons left" aria-hidden="true">travel_explore</i>Buscar oponentes
      </NuxtLink>
    </div>

    <nav class="abas" aria-label="Caixas de desafio">
      <button
        v-for="item in ABAS"
        :key="item.id"
        type="button"
        :class="{ ativa: aba === item.id }"
        :aria-current="aba === item.id ? 'true' : undefined"
        @click="aba = item.id"
      >
        <i class="material-icons" aria-hidden="true">{{ item.icone }}</i>
        {{ item.rotulo }}
        <span v-if="caixas[item.id].length" class="contador">{{ caixas[item.id].length }}</span>
      </button>
    </nav>

    <EstadoVazio
      v-if="lista.length === 0"
      icone="sports_kabaddi"
      :titulo="aba === 'recebidos' ? 'Nenhum desafio aguardando resposta' : aba === 'enviados' ? 'Nenhum desafio enviado' : 'Histórico vazio'"
      :descricao="aba === 'recebidos' ? 'Quando outro cartola desafiar uma das suas equipes, o convite aparece aqui.' : 'Encontre oponentes no radar e envie um convite de amistoso.'"
    >
      <NuxtLink v-if="aba !== 'historico'" to="/radar" class="btn acento">Ir ao radar</NuxtLink>
    </EstadoVazio>

    <div v-else class="lista">
      <article v-for="desafio in lista" :key="desafio.id" class="card" data-cy="desafio">
        <div class="card-content">
          <div class="topo">
            <span class="etiqueta">{{ ROTULO_STATUS[desafio.status] }}</span>
            <span class="etiqueta"><i class="material-icons" aria-hidden="true">schedule</i>{{ formatarDataHora(desafio.data) }}</span>
            <span class="etiqueta"><i class="material-icons" aria-hidden="true">place</i>{{ localDe(desafio.localId)?.nome ?? 'Local a definir' }}</span>
          </div>

          <div class="confronto">
            <div v-if="minhaEquipeDo(desafio)" class="lado">
              <BrasaoEquipe :equipe="minhaEquipeDo(desafio)!" :tamanho="40" />
              <div>
                <strong>{{ minhaEquipeDo(desafio)!.nome }}</strong>
                <small class="grey-text">sua equipe</small>
              </div>
            </div>

            <span class="versus" aria-hidden="true">×</span>

            <NuxtLink v-if="oponenteDo(desafio)" :to="`/times/${oponenteDo(desafio)!.id}`" class="lado">
              <BrasaoEquipe :equipe="oponenteDo(desafio)!" :tamanho="40" />
              <div>
                <strong>{{ oponenteDo(desafio)!.nome }}</strong>
                <small class="grey-text">{{ oponenteDo(desafio)!.regiao.cidade }}</small>
              </div>
            </NuxtLink>
          </div>

          <p v-if="desafio.mensagem" class="mensagem">“{{ desafio.mensagem }}”</p>
          <p v-if="desafio.motivo" class="grey-text mensagem">Motivo da recusa: {{ desafio.motivo }}</p>

          <!-- Recusa com motivo opcional -->
          <div v-if="recusando === desafio.id" class="painel" style="margin-top: 12px">
            <label class="campo-rotulo" for="motivo-recusa">Motivo (opcional)</label>
            <input id="motivo-recusa" v-model="motivo" type="text" class="browser-default" maxlength="140" style="height: 42px">
            <div class="acoes" style="margin-top: 10px">
              <button type="button" class="btn" :disabled="processando === desafio.id" @click="recusar(desafio)">
                Confirmar recusa
              </button>
              <button type="button" class="btn-flat" @click="recusando = null">Voltar</button>
            </div>
          </div>

          <!-- Contraproposta de data/local -->
          <div v-if="contrapondo === desafio.id" class="painel" style="margin-top: 12px">
            <div class="row" style="margin-bottom: 0">
              <div class="col s12 m5">
                <label class="campo-rotulo" for="contra-data">Nova data e hora</label>
                <input id="contra-data" v-model="proposta.data" type="datetime-local" class="browser-default" style="height: 42px">
              </div>
              <div class="col s12 m7">
                <label class="campo-rotulo" for="contra-local">Local</label>
                <select id="contra-local" v-model="proposta.localId" class="browser-default">
                  <option :value="null">A definir</option>
                  <option v-for="local in locais" :key="local.id" :value="local.id">{{ local.nome }}</option>
                </select>
              </div>
            </div>
            <div v-if="errosProposta.length" class="aviso-caixa erro" style="margin-top: 10px">
              <ul class="lista-erros">
                <li v-for="erro in errosProposta" :key="erro">{{ erro }}</li>
              </ul>
            </div>
            <div class="acoes" style="margin-top: 10px">
              <button type="button" class="btn" :disabled="processando === desafio.id" @click="enviarContraproposta(desafio)">
                Enviar contraproposta
              </button>
              <button type="button" class="btn-flat" @click="contrapondo = null">Voltar</button>
            </div>
          </div>
        </div>

        <div v-if="desafio.status === 'pendente'" class="card-action">
          <template v-if="aba === 'recebidos'">
            <button type="button" class="btn acento" data-cy="desafio-aceitar" :disabled="processando === desafio.id" @click="aceitar(desafio)">
              Aceitar
            </button>
            <button type="button" class="btn-flat" data-cy="desafio-recusar" @click="recusando = desafio.id">Recusar</button>
            <button type="button" class="btn-flat" @click="abrirContraproposta(desafio)">Contrapropor</button>
          </template>
          <template v-else>
            <button type="button" class="btn-flat" :disabled="processando === desafio.id" @click="cancelar(desafio)">
              Cancelar desafio
            </button>
            <button type="button" class="btn-flat" @click="abrirContraproposta(desafio)">Alterar data/local</button>
          </template>
        </div>

        <div v-else-if="desafio.confrontoId" class="card-action">
          <span class="grey-text">Amistoso agendado a partir deste desafio.</span>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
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

.contador {
  background: var(--superficie-alt);
  border-radius: 999px;
  padding: 0 8px;
  font-size: 0.76rem;
}

.lista {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.topo {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.topo .material-icons {
  font-size: 15px;
}

.confronto {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.lado {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--texto);
}

.lado small {
  display: block;
  font-size: 0.78rem;
}

.versus {
  font-weight: 700;
  color: var(--texto-suave);
}

.mensagem {
  margin: 12px 0 0;
  font-style: italic;
}

.acoes {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
