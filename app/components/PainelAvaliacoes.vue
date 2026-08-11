<script setup lang="ts">
import { formatarData } from '~/utils/texto'
import type { Equipe } from '~/types'
import type { OrdemAvaliacao } from '~/composables/useAvaliacoes'

const props = defineProps<{ equipe: Equipe }>()

const { avaliacoesDaEquipe, resumoDaEquipe, elegibilidade, avaliar, denunciar } = useAvaliacoes()
const { buscarEquipe, nomeDoCartola } = useEquipes()
const { avisar } = useNotificacao()

const ordem = ref<OrdemAvaliacao>('recentes')
const porPagina = 5
const visiveis = ref(porPagina)

const todas = computed(() => avaliacoesDaEquipe(props.equipe.id, ordem.value))
const lista = computed(() => todas.value.slice(0, visiveis.value))
const resumo = computed(() => resumoDaEquipe(props.equipe.id))
const permissao = computed(() => elegibilidade(props.equipe))

const nota = ref(5)
const comentario = ref('')
const enviando = ref(false)
const erro = ref<string | null>(null)

watch(ordem, () => {
  visiveis.value = porPagina
})

async function enviar(): Promise<void> {
  erro.value = null
  enviando.value = true
  try {
    const resultado = await avaliar(props.equipe, nota.value, comentario.value)
    if (!resultado.ok) {
      erro.value = resultado.erro ?? 'Não foi possível avaliar.'
      return
    }
    comentario.value = ''
    nota.value = 5
    avisar('Avaliação publicada.', 'ok')
  } finally {
    enviando.value = false
  }
}

async function reportar(id: string): Promise<void> {
  await denunciar(id)
  avisar('Avaliação enviada para moderação.', 'info')
}

function proporcao(quantidade: number): number {
  return resumo.value.total === 0 ? 0 : Math.round((quantidade / resumo.value.total) * 100)
}
</script>

<template>
  <section aria-label="Avaliações da equipe">
    <div class="row">
      <div class="col s12 m5">
        <div class="painel resumo">
          <template v-if="resumo.media !== null">
            <p class="media">{{ resumo.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) }}</p>
            <EstrelasNota :nota="resumo.media" :tamanho="22" />
            <p class="grey-text">{{ resumo.total }} {{ resumo.total === 1 ? 'avaliação' : 'avaliações' }}</p>
          </template>
          <p v-else class="grey-text" style="margin: 0">
            Ainda sem avaliações — este clube não foi avaliado por nenhum cartola.
          </p>

          <ul v-if="resumo.total > 0" class="distribuicao">
            <li v-for="n in [5, 4, 3, 2, 1]" :key="n">
              <span class="rotulo">{{ n }}★</span>
              <span class="barra"><span class="preenchida" :style="{ width: `${proporcao(resumo.distribuicao[n as 1 | 2 | 3 | 4 | 5])}%` }" /></span>
              <span class="valor">{{ resumo.distribuicao[n as 1 | 2 | 3 | 4 | 5] }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="col s12 m7">
        <div v-if="permissao.permitido" class="painel">
          <h3 style="font-size: 1rem; margin-top: 0">Avaliar {{ equipe.nome }}</h3>
          <label class="campo-rotulo" for="avaliacao-nota">Nota</label>
          <select id="avaliacao-nota" v-model.number="nota" class="browser-default" style="max-width: 200px">
            <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }} — {{ ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Excelente'][n - 1] }}</option>
          </select>

          <div class="input-field">
            <textarea id="avaliacao-comentario" v-model="comentario" class="materialize-textarea" maxlength="280" />
            <label for="avaliacao-comentario">Como foi o confronto?</label>
          </div>

          <div v-if="erro" class="aviso-caixa erro" style="margin-bottom: 12px">{{ erro }}</div>

          <button type="button" class="btn" :class="{ desabilitado: enviando }" :disabled="enviando" @click="enviar">
            {{ enviando ? 'Publicando…' : 'Publicar avaliação' }}
          </button>
        </div>

        <div v-else class="aviso-caixa">
          <i class="material-icons tiny" aria-hidden="true">info</i>
          {{ permissao.motivo }}
        </div>
      </div>
    </div>

    <div v-if="resumo.total > 0" class="cabecalho-lista">
      <label class="campo-rotulo" for="ordem-avaliacoes" style="margin: 0">Ordenar por</label>
      <select id="ordem-avaliacoes" v-model="ordem" class="browser-default" style="max-width: 200px">
        <option value="recentes">Mais recentes</option>
        <option value="melhores">Melhor nota</option>
      </select>
    </div>

    <ul class="collection">
      <li v-for="avaliacao in lista" :key="avaliacao.id" class="collection-item">
        <div class="linha-avaliacao">
          <EstrelasNota :nota="avaliacao.nota" />
          <span class="autor">
            {{ nomeDoCartola(avaliacao.autorCartolaId) }}
            <small class="grey-text">
              · {{ buscarEquipe(avaliacao.autorEquipeId)?.nome }} · {{ formatarData(avaliacao.criadoEm) }}
            </small>
          </span>
          <button
            v-if="!avaliacao.denunciada"
            type="button"
            class="btn-flat"
            :aria-label="`Denunciar avaliação de ${nomeDoCartola(avaliacao.autorCartolaId)}`"
            @click="reportar(avaliacao.id)"
          >
            <i class="material-icons" aria-hidden="true">flag</i>
          </button>
          <span v-else class="etiqueta">Em moderação</span>
        </div>
        <p v-if="avaliacao.comentario" class="comentario">{{ avaliacao.comentario }}</p>
      </li>
    </ul>

    <div v-if="visiveis < todas.length" style="text-align: center">
      <button type="button" class="btn-flat" @click="visiveis += porPagina">
        Ver mais avaliações ({{ todas.length - visiveis }})
      </button>
    </div>
  </section>
</template>

<style scoped>
.resumo {
  text-align: center;
}

.media {
  font-size: 2.6rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.1;
}

.distribuicao {
  margin: 14px 0 0;
  text-align: left;
}

.distribuicao li {
  display: grid;
  grid-template-columns: 32px 1fr 24px;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 0.82rem;
}

.barra {
  display: block;
  height: 8px;
  background: var(--superficie-alt);
  border-radius: 999px;
  overflow: hidden;
}

.preenchida {
  display: block;
  height: 100%;
  background: var(--cor-acento);
}

.cabecalho-lista {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0 12px;
}

.linha-avaliacao {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.autor {
  flex: 1 1 auto;
  font-weight: 500;
}

.comentario {
  margin: 8px 0 0;
  color: var(--texto);
}
</style>
