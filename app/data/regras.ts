import type { Categoria, Estilo, Modalidade, Sexo } from '~/types'

/**
 * Tudo o que varia entre Futebol, Vôlei e Basquete mora aqui.
 *
 * A regra do projeto é: modalidade é dado, não código duplicado. Ranking,
 * classificação, elenco e rótulos leem esta tabela em vez de ramificar por
 * esporte espalhado pelos componentes.
 */
export interface RegrasModalidade {
  modalidade: Modalidade
  nome: string
  /** Ícone do Material Icons. */
  icone: string
  /** Variável CSS com a cor de acento da modalidade. */
  acento: string
  admiteEmpate: boolean
  pontos: { vitoria: number; empate: number; derrota: number }
  /** Como se chama o que entra no placar. */
  unidade: { singular: string; plural: string; pro: string; contra: string }
  posicoes: string[]
  elenco: { min: number; max: number }
  /** Critérios de desempate, na ordem em que são aplicados. */
  criteriosDesempate: string[]
}

export const REGRAS: Record<Modalidade, RegrasModalidade> = {
  futebol: {
    modalidade: 'futebol',
    nome: 'Futebol',
    icone: 'sports_soccer',
    acento: '--acento-futebol',
    admiteEmpate: true,
    pontos: { vitoria: 3, empate: 1, derrota: 0 },
    unidade: { singular: 'gol', plural: 'gols', pro: 'GP', contra: 'GC' },
    posicoes: ['Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meia', 'Ponta', 'Atacante'],
    elenco: { min: 11, max: 30 },
    criteriosDesempate: ['Pontos', 'Vitórias', 'Saldo de gols', 'Gols pró', 'Ordem alfabética'],
  },
  volei: {
    modalidade: 'volei',
    nome: 'Vôlei',
    icone: 'sports_volleyball',
    acento: '--acento-volei',
    // Vôlei não admite empate: a partida vai até alguém fechar os sets.
    admiteEmpate: false,
    pontos: { vitoria: 3, empate: 0, derrota: 0 },
    unidade: { singular: 'set', plural: 'sets', pro: 'SP', contra: 'SC' },
    posicoes: ['Levantador', 'Oposto', 'Ponteiro', 'Central', 'Líbero'],
    elenco: { min: 6, max: 18 },
    criteriosDesempate: ['Pontos', 'Vitórias', 'Saldo de sets', 'Sets pró', 'Ordem alfabética'],
  },
  basquete: {
    modalidade: 'basquete',
    nome: 'Basquete',
    icone: 'sports_basketball',
    acento: '--acento-basquete',
    // Pontuação FIBA: 2 pela vitória, 1 pela derrota, sem empate.
    admiteEmpate: false,
    pontos: { vitoria: 2, empate: 0, derrota: 1 },
    unidade: { singular: 'ponto', plural: 'pontos', pro: 'PP', contra: 'PC' },
    posicoes: ['Armador', 'Ala-armador', 'Ala', 'Ala-pivô', 'Pivô'],
    elenco: { min: 5, max: 15 },
    criteriosDesempate: ['Pontos', 'Vitórias', 'Saldo de cestas', 'Cestas pró', 'Ordem alfabética'],
  },
}

export const MODALIDADES: Modalidade[] = ['futebol', 'volei', 'basquete']

export const SEXOS: { valor: Sexo; rotulo: string }[] = [
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'feminino', rotulo: 'Feminino' },
  { valor: 'misto', rotulo: 'Misto' },
]

export const CATEGORIAS: { valor: Categoria; rotulo: string }[] = [
  { valor: 'sub-15', rotulo: 'Sub-15' },
  { valor: 'sub-17', rotulo: 'Sub-17' },
  { valor: 'sub-20', rotulo: 'Sub-20' },
  { valor: 'adulto', rotulo: 'Adulto' },
  { valor: 'master', rotulo: 'Master' },
]

export const ESTILOS: { valor: Estilo; rotulo: string; descricao: string }[] = [
  { valor: 'competitivo', rotulo: 'Competitivo', descricao: 'Foco em resultado e disputa de liga' },
  { valor: 'recreativo', rotulo: 'Recreativo', descricao: 'Jogo casual, sem cobrança de resultado' },
  { valor: 'formacao', rotulo: 'Formação', descricao: 'Base e desenvolvimento de atletas' },
  { valor: 'veteranos', rotulo: 'Veteranos', descricao: 'Elenco acima de 35 anos' },
]

export function regrasDe(modalidade: Modalidade): RegrasModalidade {
  return REGRAS[modalidade]
}

export function rotuloModalidade(modalidade: Modalidade): string {
  return REGRAS[modalidade].nome
}

export function rotuloSexo(sexo: Sexo): string {
  return SEXOS.find((s) => s.valor === sexo)?.rotulo ?? sexo
}

export function rotuloCategoria(categoria: Categoria): string {
  return CATEGORIAS.find((c) => c.valor === categoria)?.rotulo ?? categoria
}

export function rotuloEstilo(estilo: Estilo): string {
  return ESTILOS.find((e) => e.valor === estilo)?.rotulo ?? estilo
}
