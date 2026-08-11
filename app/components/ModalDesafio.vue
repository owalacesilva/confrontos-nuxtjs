<script setup lang="ts">
import { rotuloCategoria, rotuloModalidade } from '~/data/regras'
import type { Equipe } from '~/types'

const props = defineProps<{ oponente: Equipe | null }>()
const aberto = defineModel<boolean>('aberto', { default: false })
const emit = defineEmits<{ enviado: [] }>()

const { minhasEquipes, locais, localDe } = useEquipes()
const { equipeAtiva } = useEquipeAtiva()
const { enviarDesafio } = useDesafios()
const { avisar } = useNotificacao()
const { $materialize } = useNuxtApp()

/** Só equipes da mesma modalidade e categoria podem desafiar — o resto o validador barra. */
const minhasCompativeis = computed(() =>
  props.oponente
    ? minhasEquipes.value.filter((e) => e.modalidade === props.oponente!.modalidade)
    : [],
)

const desafianteId = ref('')
const dataHora = ref('')
const localId = ref<string | null>(null)
const mensagem = ref('')
const erros = ref<string[]>([])
const enviando = ref(false)

const desafiante = computed(() => minhasCompativeis.value.find((e) => e.id === desafianteId.value) ?? null)

function limpar(): void {
  const preferida =
    minhasCompativeis.value.find((e) => e.id === equipeAtiva.value?.id) ?? minhasCompativeis.value[0]
  desafianteId.value = preferida?.id ?? ''
  // Mando do desafiado como padrão: quem convida costuma ir jogar fora.
  localId.value = props.oponente?.localId ?? null
  dataHora.value = ''
  mensagem.value = ''
  erros.value = []
}

const elemento = ref<HTMLElement | null>(null)
let modal: { open: () => void; close: () => void; destroy: () => void } | null = null

onMounted(() => {
  if (!elemento.value) return
  modal = $materialize.Modal.init(elemento.value, {
    onCloseEnd: () => {
      aberto.value = false
    },
  })
})

onBeforeUnmount(() => modal?.destroy())

watch(aberto, (valor) => {
  if (valor) {
    limpar()
    modal?.open()
  } else {
    modal?.close()
  }
})

async function enviar(): Promise<void> {
  erros.value = []
  if (!props.oponente) return
  if (!desafiante.value) {
    erros.value = ['Escolha qual das suas equipes vai desafiar.']
    return
  }
  if (!dataHora.value) {
    erros.value = ['Informe a data e a hora do amistoso.']
    return
  }

  enviando.value = true
  try {
    const resultado = await enviarDesafio({
      desafiante: desafiante.value,
      desafiado: props.oponente,
      data: new Date(dataHora.value).toISOString(),
      localId: localId.value,
      mensagem: mensagem.value,
    })

    if (!resultado.ok) {
      erros.value = resultado.erros
      return
    }

    avisar(`Desafio enviado para ${props.oponente.nome}.`, 'ok')
    aberto.value = false
    emit('enviado')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div ref="elemento" class="modal" role="dialog" aria-labelledby="titulo-desafio" data-cy="modal-desafio">
    <div class="modal-content">
      <h2 id="titulo-desafio" style="font-size: 1.3rem; margin-top: 0">
        Desafiar {{ oponente?.nome }}
      </h2>

      <p v-if="oponente" class="grey-text" style="margin-top: 0">
        {{ rotuloModalidade(oponente.modalidade) }} · {{ rotuloCategoria(oponente.categoria) }}
      </p>

      <div v-if="minhasCompativeis.length === 0" class="aviso-caixa erro">
        Você não tem equipe de
        {{ oponente ? rotuloModalidade(oponente.modalidade) : 'nenhuma modalidade' }}
        para fazer este desafio.
      </div>

      <template v-else>
        <div class="row" style="margin-bottom: 0">
          <div class="col s12 m6">
            <label class="campo-rotulo" for="desafio-equipe">Sua equipe</label>
            <select id="desafio-equipe" v-model="desafianteId" class="browser-default">
              <option v-for="equipe in minhasCompativeis" :key="equipe.id" :value="equipe.id">
                {{ equipe.nome }} · {{ rotuloCategoria(equipe.categoria) }}
              </option>
            </select>
          </div>

          <div class="col s12 m6">
            <label class="campo-rotulo" for="desafio-data">Data e hora</label>
            <input id="desafio-data" v-model="dataHora" data-cy="desafio-data" type="datetime-local" class="browser-default" style="height: 42px">
          </div>
        </div>

        <div class="row" style="margin-bottom: 0">
          <div class="col s12">
            <label class="campo-rotulo" for="desafio-local">Local</label>
            <select id="desafio-local" v-model="localId" class="browser-default">
              <option :value="null">A definir</option>
              <option v-for="local in locais" :key="local.id" :value="local.id">
                {{ local.nome }} — {{ local.regiao.bairro }}, {{ local.regiao.cidade }}
              </option>
            </select>
            <small v-if="localId && oponente" class="grey-text">
              {{ localId === oponente.localId ? `Mando de ${oponente.nome}.` : 'Mando da sua equipe ou campo neutro.' }}
            </small>
          </div>
        </div>

        <div class="row" style="margin-bottom: 0">
          <div class="input-field col s12">
            <textarea id="desafio-mensagem" v-model="mensagem" class="materialize-textarea" maxlength="240" />
            <label for="desafio-mensagem">Mensagem (opcional)</label>
          </div>
        </div>

        <div v-if="erros.length" class="aviso-caixa erro">
          <ul class="lista-erros">
            <li v-for="erro in erros" :key="erro">{{ erro }}</li>
          </ul>
        </div>

        <div v-if="desafiante && localId" class="aviso-caixa" style="margin-top: 12px">
          <strong>Resumo:</strong> {{ desafiante.nome }} contra {{ oponente?.nome }}
          em {{ localDe(localId)?.nome }}.
        </div>
      </template>
    </div>

    <div class="modal-footer">
      <button type="button" class="btn-flat" @click="aberto = false">Cancelar</button>
      <button
        type="button"
        data-cy="desafio-enviar"
        class="btn acento"
        :class="{ desabilitado: enviando || minhasCompativeis.length === 0 }"
        :disabled="enviando || minhasCompativeis.length === 0"
        @click="enviar"
      >
        {{ enviando ? 'Enviando…' : 'Enviar desafio' }}
      </button>
    </div>
  </div>
</template>
