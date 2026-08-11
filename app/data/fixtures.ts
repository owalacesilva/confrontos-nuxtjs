/**
 * Base de dados de demonstração.
 *
 * Não existe backend: estas fixtures são a semente da camada de dados
 * (app/data/db.ts). Duas regras valem aqui:
 *
 * 1. Nada de `Math.random()` nem `new Date()` — a semente precisa ser idêntica
 *    no servidor e no cliente, senão a hidratação divergiria; e os testes
 *    precisam de valores estáveis.
 * 2. Passado e futuro são definidos por `status`, não por comparação com
 *    "agora" — assim a agenda não se esvazia com o tempo real.
 */
import { regrasDe } from './regras'
import type {
  Atleta,
  Avaliacao,
  Cartola,
  Competicao,
  Confronto,
  Desafio,
  Equipe,
  Local,
  Modalidade,
  Placar,
  Regiao,
} from '~/types'

// ── Regiões ───────────────────────────────────────────────────────────────────

const REGIOES = {
  vilaMariana: { bairro: 'Vila Mariana', cidade: 'São Paulo', uf: 'SP', lat: -23.5893, lng: -46.6345 },
  pinheiros: { bairro: 'Pinheiros', cidade: 'São Paulo', uf: 'SP', lat: -23.5646, lng: -46.702 },
  tatuape: { bairro: 'Tatuapé', cidade: 'São Paulo', uf: 'SP', lat: -23.5405, lng: -46.576 },
  santana: { bairro: 'Santana', cidade: 'São Paulo', uf: 'SP', lat: -23.5023, lng: -46.6249 },
  guarulhos: { bairro: 'Centro', cidade: 'Guarulhos', uf: 'SP', lat: -23.4628, lng: -46.5333 },
  osasco: { bairro: 'Bela Vista', cidade: 'Osasco', uf: 'SP', lat: -23.5324, lng: -46.7916 },
  copacabana: { bairro: 'Copacabana', cidade: 'Rio de Janeiro', uf: 'RJ', lat: -22.9711, lng: -43.1822 },
  tijuca: { bairro: 'Tijuca', cidade: 'Rio de Janeiro', uf: 'RJ', lat: -22.9249, lng: -43.2277 },
  savassi: { bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG', lat: -19.9386, lng: -43.9333 },
  pampulha: { bairro: 'Pampulha', cidade: 'Belo Horizonte', uf: 'MG', lat: -19.8517, lng: -43.9782 },
  // Sem coordenadas: exercita o caso "equipe sem geolocalização cadastrada".
  itaquera: { bairro: 'Itaquera', cidade: 'São Paulo', uf: 'SP' },
} satisfies Record<string, Regiao>

export const LOCAIS: Local[] = [
  { id: 'l-01', nome: 'Campo da Vila Mariana', endereco: 'Rua Domingos de Morais, 1200', regiao: REGIOES.vilaMariana },
  { id: 'l-02', nome: 'Arena Pinheiros', endereco: 'Rua dos Pinheiros, 540', regiao: REGIOES.pinheiros },
  { id: 'l-03', nome: 'Campo do Tatuapé', endereco: 'Rua Tuiuti, 830', regiao: REGIOES.tatuape },
  { id: 'l-04', nome: 'Estádio Santana', endereco: 'Av. Braz Leme, 2100', regiao: REGIOES.santana },
  { id: 'l-05', nome: 'Complexo Guarulhos', endereco: 'Av. Tiradentes, 700', regiao: REGIOES.guarulhos },
  { id: 'l-06', nome: 'Campo do Bulldogs', endereco: 'Rua Antônio Agu, 310', regiao: REGIOES.osasco },
  { id: 'l-07', nome: 'Ginásio Vila Mariana', endereco: 'Rua Vergueiro, 3500', regiao: REGIOES.vilaMariana },
  { id: 'l-08', nome: 'Ginásio Pinheiros', endereco: 'Rua Cardeal Arcoverde, 2100', regiao: REGIOES.pinheiros },
  { id: 'l-09', nome: 'Ginásio do Posto 6', endereco: 'Av. Atlântica, 4200', regiao: REGIOES.copacabana },
  { id: 'l-10', nome: 'Ginásio Savassi', endereco: 'Rua Pernambuco, 1400', regiao: REGIOES.savassi },
  { id: 'l-11', nome: 'Quadra da Tijuca', endereco: 'Rua Conde de Bonfim, 900', regiao: REGIOES.tijuca },
  { id: 'l-12', nome: 'Ginásio da Pampulha', endereco: 'Av. Otacílio Negrão de Lima, 3500', regiao: REGIOES.pampulha },
  { id: 'l-13', nome: 'Ginásio Dragons', endereco: 'Rua Dom Pedro II, 88', regiao: REGIOES.guarulhos },
]

// ── Cartolas ─────────────────────────────────────────────────────────────────

export const CARTOLAS: Cartola[] = [
  { id: 'c-01', username: 'walace', senha: 'confrontos', nome: 'Walace Silva', desde: '2021-03-01' },
  { id: 'c-02', username: 'ana', senha: 'confrontos', nome: 'Ana Prado', desde: '2021-08-17' },
  { id: 'c-03', username: 'bruno', senha: 'confrontos', nome: 'Bruno Aoki', desde: '2022-01-09' },
  { id: 'c-04', username: 'carla', senha: 'confrontos', nome: 'Carla Menezes', desde: '2022-05-23' },
  { id: 'c-05', username: 'diego', senha: 'confrontos', nome: 'Diego Nunes', desde: '2023-02-14' },
  // Cartola sem equipes: exercita o estado vazio do painel e o onboarding.
  { id: 'c-06', username: 'novato', senha: 'confrontos', nome: 'Rita Campos', desde: '2026-07-30' },
]

// ── Equipes ──────────────────────────────────────────────────────────────────

export const EQUIPES: Equipe[] = [
  {
    id: 'e-fut-01', nome: 'Grêmio Vila Mariana', brasaoUrl: null,
    cores: { primaria: '#0d47a1', secundaria: '#ffffff' }, fundacao: '2014-03-12',
    cartolaId: 'c-01', modalidade: 'futebol', sexo: 'masculino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.vilaMariana, localId: 'l-01',
  },
  {
    id: 'e-fut-02', nome: 'Atlético Pinheiros', brasaoUrl: null,
    cores: { primaria: '#b71c1c', secundaria: '#212121' }, fundacao: '2009-07-21',
    cartolaId: 'c-02', modalidade: 'futebol', sexo: 'masculino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.pinheiros, localId: 'l-02',
  },
  {
    id: 'e-fut-03', nome: 'Tatuapé Futebol Clube', brasaoUrl: null,
    cores: { primaria: '#1b5e20', secundaria: '#f9a825' }, fundacao: '2016-05-02',
    cartolaId: 'c-03', modalidade: 'futebol', sexo: 'misto', categoria: 'adulto',
    estilo: 'recreativo', regiao: REGIOES.tatuape, localId: 'l-03',
  },
  {
    id: 'e-fut-04', nome: 'Santana Athletic', brasaoUrl: null,
    cores: { primaria: '#4a148c', secundaria: '#e1bee7' }, fundacao: '2018-09-30',
    cartolaId: 'c-04', modalidade: 'futebol', sexo: 'masculino', categoria: 'sub-20',
    estilo: 'competitivo', regiao: REGIOES.santana, localId: 'l-04',
  },
  {
    id: 'e-fut-05', nome: 'Guarulhos United', brasaoUrl: null,
    cores: { primaria: '#e65100', secundaria: '#212121' }, fundacao: '2005-02-18',
    cartolaId: 'c-05', modalidade: 'futebol', sexo: 'masculino', categoria: 'master',
    estilo: 'veteranos', regiao: REGIOES.guarulhos, localId: 'l-05',
  },
  {
    id: 'e-fut-06', nome: 'Osasco Bulldogs', brasaoUrl: null,
    cores: { primaria: '#37474f', secundaria: '#eceff1' }, fundacao: '2019-11-08',
    cartolaId: 'c-02', modalidade: 'futebol', sexo: 'masculino', categoria: 'sub-17',
    estilo: 'formacao', regiao: REGIOES.osasco, localId: 'l-06',
  },
  {
    id: 'e-fut-07', nome: 'Itaquera Independente', brasaoUrl: null,
    cores: { primaria: '#00838f', secundaria: '#ffffff' }, fundacao: '2021-01-16',
    cartolaId: 'c-05', modalidade: 'futebol', sexo: 'misto', categoria: 'adulto',
    estilo: 'recreativo', regiao: REGIOES.itaquera, localId: null,
  },
  {
    id: 'e-vol-01', nome: 'Vila Mariana Vôlei', brasaoUrl: null,
    cores: { primaria: '#00695c', secundaria: '#b2dfdb' }, fundacao: '2017-04-19',
    cartolaId: 'c-01', modalidade: 'volei', sexo: 'feminino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.vilaMariana, localId: 'l-07',
  },
  {
    id: 'e-vol-02', nome: 'Pinheiros Saque Certo', brasaoUrl: null,
    cores: { primaria: '#ad1457', secundaria: '#f8bbd0' }, fundacao: '2012-08-14',
    cartolaId: 'c-03', modalidade: 'volei', sexo: 'feminino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.pinheiros, localId: 'l-08',
  },
  {
    id: 'e-vol-03', nome: 'Copacabana Vôlei', brasaoUrl: null,
    cores: { primaria: '#0277bd', secundaria: '#ffe082' }, fundacao: '2015-01-25',
    cartolaId: 'c-04', modalidade: 'volei', sexo: 'feminino', categoria: 'adulto',
    estilo: 'recreativo', regiao: REGIOES.copacabana, localId: 'l-09',
  },
  {
    id: 'e-vol-04', nome: 'Savassi Vôlei', brasaoUrl: null,
    cores: { primaria: '#6a1b9a', secundaria: '#ffffff' }, fundacao: '2013-06-11',
    cartolaId: 'c-05', modalidade: 'volei', sexo: 'feminino', categoria: 'sub-20',
    estilo: 'competitivo', regiao: REGIOES.savassi, localId: 'l-10',
  },
  {
    id: 'e-bas-01', nome: 'Vila Mariana Hoops', brasaoUrl: null,
    cores: { primaria: '#ef6c00', secundaria: '#212121' }, fundacao: '2019-02-27',
    cartolaId: 'c-01', modalidade: 'basquete', sexo: 'masculino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.vilaMariana, localId: 'l-07',
  },
  {
    id: 'e-bas-02', nome: 'Tijuca Ballers', brasaoUrl: null,
    cores: { primaria: '#283593', secundaria: '#c5cae9' }, fundacao: '2011-10-05',
    cartolaId: 'c-03', modalidade: 'basquete', sexo: 'masculino', categoria: 'adulto',
    estilo: 'competitivo', regiao: REGIOES.tijuca, localId: 'l-11',
  },
  {
    id: 'e-bas-03', nome: 'Pampulha Lakers', brasaoUrl: null,
    cores: { primaria: '#f9a825', secundaria: '#4a148c' }, fundacao: '2014-12-01',
    cartolaId: 'c-04', modalidade: 'basquete', sexo: 'misto', categoria: 'adulto',
    estilo: 'recreativo', regiao: REGIOES.pampulha, localId: 'l-12',
  },
  {
    id: 'e-bas-04', nome: 'Guarulhos Dragons', brasaoUrl: null,
    cores: { primaria: '#c62828', secundaria: '#212121' }, fundacao: '2020-07-15',
    cartolaId: 'c-05', modalidade: 'basquete', sexo: 'masculino', categoria: 'sub-17',
    estilo: 'formacao', regiao: REGIOES.guarulhos, localId: 'l-13',
  },
]

// ── Utilidades determinísticas ───────────────────────────────────────────────

/** Hash estável (FNV-1a de 32 bits) usada como fonte de pseudoaleatoriedade. */
function hash(texto: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return Math.abs(h >>> 0)
}

function sorteio(semente: string, minimo: number, maximo: number): number {
  const faixa = maximo - minimo + 1
  return minimo + (hash(semente) % faixa)
}

function adicionarDias(iso: string, dias: number): string {
  const data = new Date(`${iso}T00:00:00.000Z`)
  data.setUTCDate(data.getUTCDate() + dias)
  return data.toISOString().slice(0, 10)
}

/** Monta um ISO com fuso de Brasília, explícito para não depender do ambiente. */
function dataHora(dia: string, hora: string): string {
  return `${dia}T${hora}:00-03:00`
}

// ── Elencos ──────────────────────────────────────────────────────────────────

const NOMES = [
  'Alex', 'Bruno', 'Caio', 'Diego', 'Enzo', 'Fábio', 'Gabriel', 'Heitor', 'Igor', 'João',
  'Kauê', 'Lucas', 'Murilo', 'Nícolas', 'Otávio', 'Pedro', 'Rafael', 'Samuel', 'Thiago', 'Vitor',
  'Ana', 'Bianca', 'Carla', 'Daniela', 'Elisa', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Júlia',
  'Karina', 'Lorena', 'Mariana', 'Natália', 'Olívia', 'Paula', 'Renata', 'Sofia', 'Tainá', 'Valentina',
]

const SOBRENOMES = [
  'Almeida', 'Barbosa', 'Camargo', 'Duarte', 'Esteves', 'Ferreira', 'Gomes', 'Henriques',
  'Ito', 'Jardim', 'Klein', 'Lima', 'Moraes', 'Nogueira', 'Oliveira', 'Pacheco', 'Queiroz',
  'Ramos', 'Santos', 'Teixeira', 'Uchôa', 'Vieira', 'Xavier', 'Zanetti',
]

const ANO_NASCIMENTO: Record<string, [number, number]> = {
  'sub-15': [2011, 2012],
  'sub-17': [2009, 2010],
  'sub-20': [2006, 2008],
  adulto: [1995, 2003],
  master: [1979, 1988],
}

function nomeDeAtleta(equipeId: string, indice: number, feminino: boolean): string {
  const base = hash(`${equipeId}:${indice}`)
  // Primeira metade da lista é masculina, segunda feminina; equipe mista mescla.
  const faixa = feminino ? NOMES.slice(20) : NOMES.slice(0, 20)
  const nome = faixa[base % faixa.length]!
  const sobrenome = SOBRENOMES[(base >>> 5) % SOBRENOMES.length]!
  return `${nome} ${sobrenome}`
}

function gerarElenco(equipe: Equipe): Atleta[] {
  const regras = regrasDe(equipe.modalidade)
  const quantidade = regras.elenco.min + (hash(equipe.id) % 4)
  const [anoInicio, anoFim] = ANO_NASCIMENTO[equipe.categoria] ?? [1995, 2003]

  return Array.from({ length: quantidade }, (_, i) => {
    const feminino = equipe.sexo === 'feminino' || (equipe.sexo === 'misto' && i % 2 === 1)
    const ano = sorteio(`${equipe.id}:nasc:${i}`, anoInicio, anoFim)
    const mes = sorteio(`${equipe.id}:mes:${i}`, 1, 12)
    const dia = sorteio(`${equipe.id}:dia:${i}`, 1, 28)
    return {
      id: `${equipe.id}-a${String(i + 1).padStart(2, '0')}`,
      equipeId: equipe.id,
      nome: nomeDeAtleta(equipe.id, i, feminino),
      posicao: regras.posicoes[i % regras.posicoes.length]!,
      numero: i + 1,
      nascimento: `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
    }
  })
}

export const ATLETAS: Atleta[] = EQUIPES.flatMap(gerarElenco)

/**
 * Agentes livres: atletas reais sem clube, disponíveis para vínculo na tela de
 * elenco. Gerados a partir das posições de cada modalidade.
 */
export const ATLETAS_LIVRES: Atleta[] = (['futebol', 'volei', 'basquete'] as Modalidade[]).flatMap(
  (modalidade) => {
    const posicoes = regrasDe(modalidade).posicoes
    return posicoes.map((posicao, i) => {
      const semente = `livre:${modalidade}:${i}`
      const feminino = i % 2 === 1
      return {
        id: `at-livre-${modalidade}-${String(i + 1).padStart(2, '0')}`,
        equipeId: null,
        nome: nomeDeAtleta(semente, i, feminino),
        posicao,
        numero: 0,
        nascimento: `${sorteio(`${semente}:ano`, 1994, 2005)}-${String(sorteio(`${semente}:mes`, 1, 12)).padStart(2, '0')}-${String(sorteio(`${semente}:dia`, 1, 28)).padStart(2, '0')}`,
      }
    })
  },
)

// ── Competições e confrontos ─────────────────────────────────────────────────

interface ConfigCompeticao {
  id: string
  nome: string
  modalidade: Modalidade
  equipeIds: string[]
  rodadaAtual: number
  /** Dia (YYYY-MM-DD) da rodada 1. */
  inicio: string
}

const CONFIGS: ConfigCompeticao[] = [
  {
    id: 'cp-fut-2026',
    nome: 'Liga Confrontos de Futebol',
    modalidade: 'futebol',
    equipeIds: ['e-fut-01', 'e-fut-02', 'e-fut-03', 'e-fut-04', 'e-fut-05', 'e-fut-06'],
    rodadaAtual: 7,
    inicio: '2026-06-27',
  },
  {
    id: 'cp-vol-2026',
    nome: 'Liga Confrontos de Vôlei',
    modalidade: 'volei',
    equipeIds: ['e-vol-01', 'e-vol-02', 'e-vol-03', 'e-vol-04'],
    rodadaAtual: 4,
    inicio: '2026-07-19',
  },
  {
    id: 'cp-bas-2026',
    nome: 'Liga Confrontos de Basquete',
    modalidade: 'basquete',
    equipeIds: ['e-bas-01', 'e-bas-02', 'e-bas-03', 'e-bas-04'],
    rodadaAtual: 5,
    inicio: '2026-07-13',
  },
]

/**
 * Tabela em turno e returno pelo método do círculo (round-robin).
 * Devolve, para cada rodada, os pares [mandanteId, visitanteId].
 */
function tabelaTurnoReturno(equipeIds: string[]): [string, string][][] {
  const times = [...equipeIds]
  const n = times.length
  const rodadasTurno: [string, string][][] = []

  for (let r = 0; r < n - 1; r++) {
    const jogos: [string, string][] = []
    for (let i = 0; i < n / 2; i++) {
      const casa = times[i]!
      const fora = times[n - 1 - i]!
      // Alterna o mando a cada rodada para a tabela não ficar viciada.
      jogos.push(r % 2 === 0 ? [casa, fora] : [fora, casa])
    }
    rodadasTurno.push(jogos)
    // Rotaciona mantendo o primeiro fixo.
    times.splice(1, 0, times.pop()!)
  }

  const returno = rodadasTurno.map((jogos) => jogos.map(([a, b]) => [b, a] as [string, string]))
  return [...rodadasTurno, ...returno]
}

/** Placar plausível para a modalidade, derivado apenas da semente. */
export function placarSimulado(modalidade: Modalidade, semente: string): Placar {
  if (modalidade === 'volei') {
    const mandanteVence = hash(`${semente}:v`) % 2 === 0
    const setsPerdedor = sorteio(`${semente}:sets`, 0, 2)
    return mandanteVence
      ? { mandante: 3, visitante: setsPerdedor }
      : { mandante: setsPerdedor, visitante: 3 }
  }

  if (modalidade === 'basquete') {
    const mandante = sorteio(`${semente}:m`, 58, 99)
    let visitante = sorteio(`${semente}:v`, 58, 99)
    // Basquete não admite empate.
    if (visitante === mandante) visitante += hash(semente) % 2 === 0 ? 2 : -2
    return { mandante, visitante }
  }

  return {
    mandante: sorteio(`${semente}:m`, 0, 4),
    visitante: sorteio(`${semente}:v`, 0, 4),
  }
}

const HORARIOS = ['15:00', '17:00', '19:00']

function gerarCompeticao(config: ConfigCompeticao): {
  competicao: Competicao
  confrontos: Confronto[]
} {
  const rodadas = tabelaTurnoReturno(config.equipeIds)
  const confrontos: Confronto[] = []

  rodadas.forEach((jogos, indice) => {
    const rodada = indice + 1
    const dia = adicionarDias(config.inicio, indice * 7)

    jogos.forEach(([mandanteId, visitanteId], j) => {
      const id = `cf-${config.modalidade}-r${String(rodada).padStart(2, '0')}-${j + 1}`
      const mandante = EQUIPES.find((e) => e.id === mandanteId)!

      let status: Confronto['status'] = 'agendado'
      if (rodada < config.rodadaAtual) status = 'encerrado'
      // Na rodada atual, o primeiro jogo está ao vivo e o segundo já encerrou:
      // é o que faz a tela de rodada ter algo para atualizar em tempo real.
      else if (rodada === config.rodadaAtual) status = j === 0 ? 'ao_vivo' : j === 1 ? 'encerrado' : 'agendado'

      const placarFinal = placarSimulado(config.modalidade, id)
      const placar: Placar | null =
        status === 'encerrado'
          ? placarFinal
          : status === 'ao_vivo'
            ? // Ao vivo começa parcial: o placar caminha para o final via polling.
              { mandante: Math.max(0, placarFinal.mandante - 1), visitante: Math.max(0, placarFinal.visitante - 1) }
            : null

      confrontos.push({
        id,
        modalidade: config.modalidade,
        tipo: 'oficial',
        competicaoId: config.id,
        rodada,
        mandanteId,
        visitanteId,
        data: dataHora(dia, HORARIOS[j % HORARIOS.length]!),
        localId: mandante.localId,
        status,
        placar,
      })
    })
  })

  return {
    competicao: {
      id: config.id,
      nome: config.nome,
      modalidade: config.modalidade,
      temporada: 2026,
      rodadaAtual: config.rodadaAtual,
      totalRodadas: rodadas.length,
      equipeIds: config.equipeIds,
    },
    confrontos,
  }
}

const GERADAS = CONFIGS.map(gerarCompeticao)

export const COMPETICOES: Competicao[] = GERADAS.map((g) => g.competicao)

const CONFRONTOS_OFICIAIS: Confronto[] = GERADAS.flatMap((g) => g.confrontos)

/** Amistosos nascidos de desafios já aceitos. */
const AMISTOSOS: Confronto[] = [
  {
    id: 'cf-ami-01', modalidade: 'futebol', tipo: 'amistoso', competicaoId: null, rodada: null,
    mandanteId: 'e-fut-05', visitanteId: 'e-fut-01', data: dataHora('2026-08-22', '10:00'),
    localId: 'l-05', status: 'agendado', placar: null,
  },
  {
    id: 'cf-ami-02', modalidade: 'volei', tipo: 'amistoso', competicaoId: null, rodada: null,
    mandanteId: 'e-vol-02', visitanteId: 'e-vol-01', data: dataHora('2026-07-11', '16:00'),
    localId: 'l-08', status: 'encerrado', placar: { mandante: 1, visitante: 3 },
  },
  {
    id: 'cf-ami-03', modalidade: 'basquete', tipo: 'amistoso', competicaoId: null, rodada: null,
    mandanteId: 'e-bas-01', visitanteId: 'e-bas-04', data: dataHora('2026-06-20', '11:00'),
    localId: 'l-07', status: 'encerrado', placar: { mandante: 88, visitante: 71 },
  },
  {
    id: 'cf-ami-04', modalidade: 'futebol', tipo: 'amistoso', competicaoId: null, rodada: null,
    mandanteId: 'e-fut-01', visitanteId: 'e-fut-07', data: dataHora('2026-09-05', '09:00'),
    localId: 'l-01', status: 'agendado', placar: null,
  },
]

export const CONFRONTOS: Confronto[] = [...CONFRONTOS_OFICIAIS, ...AMISTOSOS]

// ── Desafios ─────────────────────────────────────────────────────────────────

export const DESAFIOS: Desafio[] = [
  {
    id: 'ds-01', desafianteId: 'e-fut-02', desafiadoId: 'e-fut-01',
    data: dataHora('2026-08-29', '10:00'), localId: 'l-02',
    mensagem: 'Amistoso de preparação para o returno. Bola nossa.',
    status: 'pendente', motivo: null, criadoEm: '2026-08-05T13:20:00-03:00', confrontoId: null,
  },
  {
    id: 'ds-02', desafianteId: 'e-bas-03', desafiadoId: 'e-bas-01',
    data: dataHora('2026-09-12', '19:00'), localId: 'l-12',
    mensagem: 'Vocês vêm pra Pampulha? Quadra reservada.',
    status: 'pendente', motivo: null, criadoEm: '2026-08-07T09:05:00-03:00', confrontoId: null,
  },
  {
    id: 'ds-03', desafianteId: 'e-vol-01', desafiadoId: 'e-vol-03',
    data: dataHora('2026-09-19', '15:00'), localId: 'l-07',
    mensagem: 'Topam um amistoso em São Paulo?',
    status: 'pendente', motivo: null, criadoEm: '2026-08-08T20:40:00-03:00', confrontoId: null,
  },
  {
    id: 'ds-04', desafianteId: 'e-fut-05', desafiadoId: 'e-fut-01',
    data: dataHora('2026-08-22', '10:00'), localId: 'l-05',
    mensagem: 'Clássico dos veteranos, como no ano passado.',
    status: 'aceito', motivo: null, criadoEm: '2026-07-28T18:00:00-03:00', confrontoId: 'cf-ami-01',
  },
  {
    id: 'ds-05', desafianteId: 'e-fut-03', desafiadoId: 'e-fut-01',
    data: dataHora('2026-08-15', '08:00'), localId: 'l-03',
    mensagem: 'Sábado de manhã serve?',
    status: 'recusado', motivo: 'Já temos jogo da liga nesse fim de semana.',
    criadoEm: '2026-07-30T11:15:00-03:00', confrontoId: null,
  },
  {
    id: 'ds-06', desafianteId: 'e-vol-02', desafiadoId: 'e-vol-01',
    data: dataHora('2026-07-11', '16:00'), localId: 'l-08',
    mensagem: 'Revanche da final do ano passado.',
    status: 'aceito', motivo: null, criadoEm: '2026-06-25T14:10:00-03:00', confrontoId: 'cf-ami-02',
  },
]

// ── Avaliações ───────────────────────────────────────────────────────────────

/** Último confronto encerrado entre duas equipes — base da elegibilidade. */
function confrontoEntre(equipeA: string, equipeB: string): Confronto | undefined {
  return CONFRONTOS.filter(
    (c) =>
      c.status === 'encerrado' &&
      ((c.mandanteId === equipeA && c.visitanteId === equipeB) ||
        (c.mandanteId === equipeB && c.visitanteId === equipeA)),
  ).sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0]
}

interface SementeAvaliacao {
  id: string
  equipeId: string
  autorEquipeId: string
  nota: number
  comentario: string
  criadoEm: string
}

const SEMENTES_AVALIACAO: SementeAvaliacao[] = [
  {
    id: 'av-01', equipeId: 'e-vol-01', autorEquipeId: 'e-vol-02', nota: 5,
    comentario: 'Ginásio impecável e time pontualíssimo. Jogo duro e limpo.',
    criadoEm: '2026-07-12T09:00:00-03:00',
  },
  {
    id: 'av-02', equipeId: 'e-fut-01', autorEquipeId: 'e-fut-05', nota: 4,
    comentario: 'Campo em boas condições. Faltou combinar o material de arbitragem.',
    criadoEm: '2026-07-06T21:30:00-03:00',
  },
  {
    id: 'av-03', equipeId: 'e-fut-01', autorEquipeId: 'e-fut-03', nota: 5,
    comentario: 'Recepção excelente, sem confusão dentro nem fora de campo.',
    criadoEm: '2026-07-20T10:12:00-03:00',
  },
  {
    id: 'av-04', equipeId: 'e-fut-02', autorEquipeId: 'e-fut-01', nota: 3,
    comentario: 'Bom nível técnico, mas o jogo começou 40 minutos atrasado.',
    criadoEm: '2026-07-15T19:45:00-03:00',
  },
  {
    id: 'av-05', equipeId: 'e-bas-01', autorEquipeId: 'e-bas-04', nota: 5,
    comentario: 'Melhor quadra que jogamos na temporada. Voltaremos.',
    criadoEm: '2026-06-21T12:00:00-03:00',
  },
  {
    id: 'av-06', equipeId: 'e-bas-02', autorEquipeId: 'e-bas-03', nota: 4,
    comentario: 'Time competitivo e organizado; placar justo.',
    criadoEm: '2026-07-27T18:20:00-03:00',
  },
]

export const AVALIACOES: Avaliacao[] = SEMENTES_AVALIACAO.flatMap((semente) => {
  const confronto = confrontoEntre(semente.equipeId, semente.autorEquipeId)
  const autor = EQUIPES.find((e) => e.id === semente.autorEquipeId)
  if (!confronto || !autor) return []
  return [
    {
      id: semente.id,
      equipeId: semente.equipeId,
      autorCartolaId: autor.cartolaId,
      autorEquipeId: semente.autorEquipeId,
      confrontoId: confronto.id,
      nota: semente.nota,
      comentario: semente.comentario,
      criadoEm: semente.criadoEm,
      denunciada: false,
    },
  ]
})
