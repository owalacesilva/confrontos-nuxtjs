<script setup lang="ts">
import { CATEGORIAS, ESTILOS, MODALIDADES, SEXOS, rotuloModalidade } from '~/data/regras'
import type { Equipe, EquipeInput } from '~/types'

/**
 * Cadastro/edição de equipe em etapas.
 *
 * Validação é por etapa: não avança com campo obrigatório inválido, mas voltar
 * nunca perde o que já foi preenchido (o formulário é um único objeto reativo).
 */
const props = withDefaults(
  defineProps<{ equipe?: Equipe | null; salvando?: boolean }>(),
  { equipe: null, salvando: false },
)

const emit = defineEmits<{ salvar: [EquipeInput] }>()

const { locais } = useEquipes()

const TAMANHO_MAX_KB = 200
const TIPOS_ACEITOS = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']

function estadoInicial(): EquipeInput {
  if (props.equipe) {
    const { id: _id, cartolaId: _cartolaId, ...resto } = props.equipe
    return JSON.parse(JSON.stringify(resto)) as EquipeInput
  }
  return {
    nome: '',
    brasaoUrl: null,
    cores: { primaria: '#0b3d91', secundaria: '#ffffff' },
    fundacao: '',
    modalidade: 'futebol',
    sexo: 'masculino',
    categoria: 'adulto',
    estilo: 'competitivo',
    regiao: { bairro: '', cidade: '', uf: '' },
    localId: null,
  }
}

const form = reactive<EquipeInput>(estadoInicial())
const erroBrasao = ref<string | null>(null)
const mostrarErros = ref(false)
const etapa = ref(0)

const ETAPAS = [
  { titulo: 'Identidade', icone: 'badge' },
  { titulo: 'Segmentação', icone: 'category' },
  { titulo: 'Região', icone: 'place' },
  { titulo: 'Mando de jogo', icone: 'stadium' },
  { titulo: 'Revisão', icone: 'fact_check' },
]

const HEX = /^#[0-9a-fA-F]{6}$/

function validarIdentidade(): string[] {
  const erros: string[] = []
  if (form.nome.trim().length < 3) erros.push('O nome oficial precisa ter ao menos 3 caracteres.')
  if (!form.fundacao) erros.push('Informe a data de fundação.')
  else if (new Date(form.fundacao).getTime() > Date.now()) {
    erros.push('A data de fundação não pode estar no futuro.')
  }
  if (!HEX.test(form.cores.primaria) || !HEX.test(form.cores.secundaria)) {
    erros.push('Escolha as duas cores oficiais.')
  }
  return erros
}

function validarSegmentacao(): string[] {
  const erros: string[] = []
  if (!MODALIDADES.includes(form.modalidade)) erros.push('Escolha a modalidade.')
  if (!SEXOS.some((s) => s.valor === form.sexo)) erros.push('Escolha o sexo da equipe.')
  if (!CATEGORIAS.some((c) => c.valor === form.categoria)) erros.push('Escolha a categoria.')
  if (!ESTILOS.some((e) => e.valor === form.estilo)) erros.push('Escolha o tipo de equipe.')
  return erros
}

function validarRegiao(): string[] {
  const erros: string[] = []
  if (!form.regiao.bairro.trim()) erros.push('Informe o bairro.')
  if (!form.regiao.cidade.trim()) erros.push('Informe a cidade.')
  if (!/^[A-Za-z]{2}$/.test(form.regiao.uf.trim())) erros.push('A UF deve ter duas letras.')
  return erros
}

const validadores = [validarIdentidade, validarSegmentacao, validarRegiao, () => [], () => []]

const errosDaEtapa = computed(() => validadores[etapa.value]!())
const todosErros = computed(() => validadores.flatMap((validar) => validar()))

/** Prévia do card exatamente como o clube aparecerá na plataforma. */
const previa = computed<Equipe>(() => ({
  ...JSON.parse(JSON.stringify(form)),
  id: 'previa',
  cartolaId: props.equipe?.cartolaId ?? '',
  nome: form.nome.trim() || 'Nome da equipe',
}))

function lerBrasao(evento: Event): void {
  erroBrasao.value = null
  const arquivo = (evento.target as HTMLInputElement).files?.[0]
  if (!arquivo) return

  if (!TIPOS_ACEITOS.includes(arquivo.type)) {
    erroBrasao.value = 'Formato não aceito. Use PNG, JPG, WEBP ou SVG.'
    return
  }
  if (arquivo.size > TAMANHO_MAX_KB * 1024) {
    erroBrasao.value = `Imagem muito grande (${Math.round(arquivo.size / 1024)} KB). O limite é ${TAMANHO_MAX_KB} KB.`
    return
  }

  const leitor = new FileReader()
  leitor.onload = () => {
    form.brasaoUrl = typeof leitor.result === 'string' ? leitor.result : null
  }
  leitor.onerror = () => {
    erroBrasao.value = 'Não foi possível ler o arquivo.'
  }
  leitor.readAsDataURL(arquivo)
}

function avancar(): void {
  if (errosDaEtapa.value.length > 0) {
    mostrarErros.value = true
    return
  }
  mostrarErros.value = false
  etapa.value = Math.min(etapa.value + 1, ETAPAS.length - 1)
}

function voltar(): void {
  mostrarErros.value = false
  etapa.value = Math.max(etapa.value - 1, 0)
}

function irPara(indice: number): void {
  // Só permite pular para etapas já validadas.
  if (indice > etapa.value && errosDaEtapa.value.length > 0) {
    mostrarErros.value = true
    return
  }
  etapa.value = indice
}

function salvar(): void {
  if (todosErros.value.length > 0) {
    mostrarErros.value = true
    etapa.value = validadores.findIndex((validar) => validar().length > 0)
    return
  }
  emit('salvar', JSON.parse(JSON.stringify(form)) as EquipeInput)
}
</script>

<template>
  <div class="row">
    <div class="col s12 l8">
      <ol class="passos">
        <li v-for="(passo, indice) in ETAPAS" :key="passo.titulo" :class="{ atual: indice === etapa, feito: indice < etapa }">
          <button type="button" @click="irPara(indice)">
            <i class="material-icons" aria-hidden="true">{{ indice < etapa ? 'check_circle' : passo.icone }}</i>
            <span>{{ passo.titulo }}</span>
          </button>
        </li>
      </ol>

      <form class="painel" @submit.prevent="etapa === ETAPAS.length - 1 ? salvar() : avancar()">
        <!-- 1. Identidade -->
        <fieldset v-if="etapa === 0" class="etapa">
          <legend>Identidade visual e institucional</legend>

          <div class="row">
            <div class="col s12 m8">
              <label class="campo-rotulo" for="equipe-nome">Nome oficial</label>
              <input id="equipe-nome" v-model="form.nome" type="text" class="browser-default" maxlength="60" style="height: 42px">
            </div>
            <div class="col s12 m4">
              <label class="campo-rotulo" for="equipe-fundacao">Fundação</label>
              <input id="equipe-fundacao" v-model="form.fundacao" type="date" class="browser-default" style="height: 42px">
            </div>
          </div>

          <div class="row">
            <div class="col s6 m3">
              <label class="campo-rotulo" for="cor-primaria">Cor primária</label>
              <input id="cor-primaria" v-model="form.cores.primaria" type="color" class="browser-default cor">
            </div>
            <div class="col s6 m3">
              <label class="campo-rotulo" for="cor-secundaria">Cor secundária</label>
              <input id="cor-secundaria" v-model="form.cores.secundaria" type="color" class="browser-default cor">
            </div>
            <div class="col s12 m6">
              <label class="campo-rotulo" for="equipe-brasao">Brasão (PNG, JPG, WEBP ou SVG até {{ TAMANHO_MAX_KB }} KB)</label>
              <input id="equipe-brasao" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" @change="lerBrasao">
              <span v-if="erroBrasao" class="erro-campo">{{ erroBrasao }}</span>
              <button v-if="form.brasaoUrl" type="button" class="btn-flat" @click="form.brasaoUrl = null">
                Remover brasão enviado
              </button>
            </div>
          </div>
        </fieldset>

        <!-- 2. Segmentação -->
        <fieldset v-else-if="etapa === 1" class="etapa">
          <legend>Segmentação esportiva</legend>

          <div class="row">
            <div class="col s12 m6">
              <label class="campo-rotulo" for="equipe-modalidade">Modalidade</label>
              <select id="equipe-modalidade" v-model="form.modalidade" class="browser-default">
                <option v-for="modalidade in MODALIDADES" :key="modalidade" :value="modalidade">
                  {{ rotuloModalidade(modalidade) }}
                </option>
              </select>
            </div>
            <div class="col s12 m6">
              <label class="campo-rotulo" for="equipe-sexo">Sexo</label>
              <select id="equipe-sexo" v-model="form.sexo" class="browser-default">
                <option v-for="sexo in SEXOS" :key="sexo.valor" :value="sexo.valor">{{ sexo.rotulo }}</option>
              </select>
            </div>
          </div>

          <div class="row">
            <div class="col s12 m6">
              <label class="campo-rotulo" for="equipe-categoria">Categoria</label>
              <select id="equipe-categoria" v-model="form.categoria" class="browser-default">
                <option v-for="categoria in CATEGORIAS" :key="categoria.valor" :value="categoria.valor">
                  {{ categoria.rotulo }}
                </option>
              </select>
            </div>
            <div class="col s12 m6">
              <label class="campo-rotulo" for="equipe-estilo">Tipo de equipe</label>
              <select id="equipe-estilo" v-model="form.estilo" class="browser-default">
                <option v-for="estilo in ESTILOS" :key="estilo.valor" :value="estilo.valor">
                  {{ estilo.rotulo }} — {{ estilo.descricao }}
                </option>
              </select>
            </div>
          </div>
        </fieldset>

        <!-- 3. Região -->
        <fieldset v-else-if="etapa === 2" class="etapa">
          <legend>Região</legend>

          <div class="row">
            <div class="col s12 m5">
              <label class="campo-rotulo" for="equipe-bairro">Bairro</label>
              <input id="equipe-bairro" v-model="form.regiao.bairro" type="text" class="browser-default" style="height: 42px">
            </div>
            <div class="col s12 m5">
              <label class="campo-rotulo" for="equipe-cidade">Cidade</label>
              <input id="equipe-cidade" v-model="form.regiao.cidade" type="text" class="browser-default" style="height: 42px">
            </div>
            <div class="col s12 m2">
              <label class="campo-rotulo" for="equipe-uf">UF</label>
              <input id="equipe-uf" v-model="form.regiao.uf" type="text" maxlength="2" class="browser-default" style="height: 42px; text-transform: uppercase">
            </div>
          </div>

          <p class="grey-text" style="font-size: 0.86rem">
            A região define quem encontra sua equipe no radar de oponentes.
          </p>
        </fieldset>

        <!-- 4. Mando -->
        <fieldset v-else-if="etapa === 3" class="etapa">
          <legend>Mando de jogo</legend>

          <label class="campo-rotulo" for="equipe-local">Estádio ou ginásio</label>
          <select id="equipe-local" v-model="form.localId" class="browser-default">
            <option :value="null">Definir depois</option>
            <option v-for="local in locais" :key="local.id" :value="local.id">
              {{ local.nome }} — {{ local.regiao.bairro }}, {{ local.regiao.cidade }}
            </option>
          </select>
          <p class="grey-text" style="font-size: 0.86rem">
            É onde seus jogos com mando acontecem, e o local sugerido nos desafios que você receber.
          </p>
        </fieldset>

        <!-- 5. Revisão -->
        <fieldset v-else class="etapa">
          <legend>Revisão</legend>
          <p class="grey-text">Confira como o clube vai aparecer na plataforma antes de confirmar.</p>
          <ul class="revisao">
            <li><span>Nome</span><strong>{{ form.nome }}</strong></li>
            <li><span>Fundação</span><strong>{{ form.fundacao || '—' }}</strong></li>
            <li><span>Modalidade</span><strong>{{ rotuloModalidade(form.modalidade) }}</strong></li>
            <li><span>Região</span><strong>{{ form.regiao.bairro }}, {{ form.regiao.cidade }} — {{ form.regiao.uf.toUpperCase() }}</strong></li>
            <li><span>Mando</span><strong>{{ locais.find((l) => l.id === form.localId)?.nome ?? 'A definir' }}</strong></li>
          </ul>
        </fieldset>

        <div v-if="mostrarErros && errosDaEtapa.length" class="aviso-caixa erro">
          <ul class="lista-erros">
            <li v-for="erro in errosDaEtapa" :key="erro">{{ erro }}</li>
          </ul>
        </div>

        <div class="acoes">
          <button v-if="etapa > 0" type="button" class="btn-flat" @click="voltar">
            <i class="material-icons left" aria-hidden="true">arrow_back</i>Voltar
          </button>
          <button v-if="etapa < ETAPAS.length - 1" type="submit" class="btn">
            Continuar<i class="material-icons right" aria-hidden="true">arrow_forward</i>
          </button>
          <button v-else type="submit" class="btn acento" :class="{ desabilitado: salvando }" :disabled="salvando">
            {{ salvando ? 'Salvando…' : props.equipe ? 'Salvar alterações' : 'Criar equipe' }}
          </button>
        </div>
      </form>
    </div>

    <div class="col s12 l4">
      <h2 class="titulo-previa">Prévia</h2>
      <CardEquipe :equipe="previa" />
    </div>
  </div>
</template>

<style scoped>
.passos {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
}

.passos button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--borda);
  background: var(--superficie);
  border-radius: 999px;
  padding: 6px 14px;
  cursor: pointer;
  color: var(--texto-suave);
  font: inherit;
  font-size: 0.86rem;
}

.passos .atual button {
  border-color: var(--cor-primaria);
  color: var(--cor-primaria);
  font-weight: 500;
}

.passos .feito button {
  color: var(--ok);
  border-color: rgba(46, 125, 50, 0.4);
}

.passos .material-icons {
  font-size: 18px;
}

.etapa {
  border: 0;
  padding: 0;
  margin: 0 0 8px;
}

.etapa legend {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 12px;
  color: var(--texto);
}

input.cor {
  height: 42px;
  padding: 2px;
  width: 100%;
  border: 1px solid var(--borda);
  border-radius: var(--raio-pequeno);
  background: var(--superficie);
}

.revisao {
  list-style: none;
  padding: 0;
  margin: 0;
}

.revisao li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--borda);
}

.revisao span {
  color: var(--texto-suave);
}

.acoes {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}

.titulo-previa {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--texto-suave);
  margin: 0 0 10px;
}
</style>
