/**
 * Contrato de domínio do Confrontos.
 *
 * É este o formato que um backend futuro precisa devolver: a camada de dados
 * (app/data/db.ts) hoje serve fixtures em memória, mas nenhum componente sabe
 * disso — todos consomem os composables tipados por estas interfaces.
 */

export type Modalidade = 'futebol' | 'volei' | 'basquete'

export type Sexo = 'masculino' | 'feminino' | 'misto'

export type Categoria = 'sub-15' | 'sub-17' | 'sub-20' | 'adulto' | 'master'

/** Estilo/tipo de equipe, usado como filtro no radar de oponentes. */
export type Estilo = 'competitivo' | 'recreativo' | 'formacao' | 'veteranos'

export type StatusConfronto = 'agendado' | 'ao_vivo' | 'encerrado'

export type TipoConfronto = 'oficial' | 'amistoso'

export type StatusDesafio = 'pendente' | 'aceito' | 'recusado' | 'cancelado'

export type Resultado = 'V' | 'E' | 'D'

export interface Regiao {
  bairro: string
  cidade: string
  uf: string
  /** Coordenadas aproximadas do bairro; ausentes quando o cartola não informou. */
  lat?: number
  lng?: number
}

/** Estádio ou ginásio de mando de jogos. */
export interface Local {
  id: string
  nome: string
  endereco: string
  regiao: Regiao
}

export interface Cartola {
  id: string
  username: string
  /** Só existe porque a autenticação é simulada por fixtures. */
  senha: string
  nome: string
  desde: string
}

export interface Atleta {
  id: string
  /** `null` quando o atleta está sem clube (agente livre). */
  equipeId: string | null
  nome: string
  posicao: string
  numero: number
  nascimento: string
}

export interface CoresEquipe {
  primaria: string
  secundaria: string
}

export interface Equipe {
  id: string
  nome: string
  /** Data URI do brasão enviado pelo cartola; `null` usa o brasão gerado das cores. */
  brasaoUrl: string | null
  cores: CoresEquipe
  fundacao: string
  cartolaId: string
  modalidade: Modalidade
  sexo: Sexo
  categoria: Categoria
  estilo: Estilo
  regiao: Regiao
  localId: string | null
}

/** Payload de criação/edição de equipe (o id é atribuído pela camada de dados). */
export type EquipeInput = Omit<Equipe, 'id' | 'cartolaId'>

export interface Placar {
  mandante: number
  visitante: number
}

export interface Confronto {
  id: string
  modalidade: Modalidade
  tipo: TipoConfronto
  competicaoId: string | null
  rodada: number | null
  mandanteId: string
  visitanteId: string
  data: string
  localId: string | null
  status: StatusConfronto
  /** `null` enquanto o confronto não começou. */
  placar: Placar | null
}

export interface Desafio {
  id: string
  desafianteId: string
  desafiadoId: string
  data: string
  localId: string | null
  mensagem: string
  status: StatusDesafio
  /** Motivo da recusa, quando informado. */
  motivo: string | null
  criadoEm: string
  /** Confronto amistoso gerado no aceite. */
  confrontoId: string | null
}

export interface Avaliacao {
  id: string
  /** Equipe avaliada. */
  equipeId: string
  autorCartolaId: string
  /** Equipe do autor no confronto que dá direito à avaliação. */
  autorEquipeId: string
  confrontoId: string
  /** 1 a 5. */
  nota: number
  comentario: string
  criadoEm: string
  denunciada: boolean
}

export interface Competicao {
  id: string
  nome: string
  modalidade: Modalidade
  temporada: number
  rodadaAtual: number
  totalRodadas: number
  equipeIds: string[]
}

export interface LinhaClassificacao {
  equipeId: string
  posicao: number
  pontos: number
  jogos: number
  vitorias: number
  empates: number
  derrotas: number
  marcados: number
  sofridos: number
  saldo: number
  /** Percentual de 0 a 100 sobre o total de pontos disputáveis. */
  aproveitamento: number
}

/** Resumo de um confronto já encerrado, do ponto de vista de uma equipe. */
export interface DestaqueConfronto {
  confrontoId: string
  adversarioId: string
  marcados: number
  sofridos: number
  saldo: number
  data: string
  emCasa: boolean
}

export interface EstatisticasEquipe {
  jogos: number
  vitorias: number
  empates: number
  derrotas: number
  marcados: number
  sofridos: number
  saldo: number
  aproveitamento: number
  /** Resultados dos últimos confrontos, do mais recente para o mais antigo. */
  serie: Resultado[]
  maioresVitorias: DestaqueConfronto[]
  pioresDerrotas: DestaqueConfronto[]
}

/** Posição no ranking geral da modalidade. */
export interface PosicaoRanking {
  posicao: number | null
  total: number
}

export interface FiltroRadar {
  modalidade: Modalidade | ''
  busca: string
  bairro: string
  cidade: string
  uf: string
  estilo: Estilo | ''
  categoria: Categoria | ''
  sexo: Sexo | ''
  /** Raio em km a partir da origem; `0` = sem limite. */
  raioKm: number
}

export interface Coordenada {
  lat: number
  lng: number
}

/** Equipe enriquecida com a distância até a origem da busca. */
export interface EquipeComDistancia {
  equipe: Equipe
  /** `null` quando a equipe não tem coordenadas cadastradas. */
  distanciaKm: number | null
}
