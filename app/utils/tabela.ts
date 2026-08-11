import { regrasDe } from '~/data/regras'
import type {
  Confronto,
  Equipe,
  EstatisticasEquipe,
  LinhaClassificacao,
  Modalidade,
  PosicaoRanking,
  Resultado,
} from '~/types'

/** Só confronto encerrado com placar entra em estatística e classificação. */
export function ehComputavel(confronto: Confronto): boolean {
  return confronto.status === 'encerrado' && confronto.placar !== null
}

export function participa(confronto: Confronto, equipeId: string): boolean {
  return confronto.mandanteId === equipeId || confronto.visitanteId === equipeId
}

/** Placar do ponto de vista de uma das equipes. */
export function placarDaEquipe(
  confronto: Confronto,
  equipeId: string,
): { marcados: number; sofridos: number; emCasa: boolean } | null {
  if (!confronto.placar || !participa(confronto, equipeId)) return null
  const emCasa = confronto.mandanteId === equipeId
  return {
    marcados: emCasa ? confronto.placar.mandante : confronto.placar.visitante,
    sofridos: emCasa ? confronto.placar.visitante : confronto.placar.mandante,
    emCasa,
  }
}

export function resultadoDe(confronto: Confronto, equipeId: string): Resultado | null {
  const placar = placarDaEquipe(confronto, equipeId)
  if (!placar) return null
  if (placar.marcados > placar.sofridos) return 'V'
  if (placar.marcados < placar.sofridos) return 'D'
  return 'E'
}

function aproveitamento(pontos: number, jogos: number, modalidade: Modalidade): number {
  if (jogos === 0) return 0
  const maximo = jogos * regrasDe(modalidade).pontos.vitoria
  if (maximo === 0) return 0
  return Math.round((pontos / maximo) * 1000) / 10
}

/**
 * Estatísticas de uma equipe sobre um conjunto de confrontos.
 * Equipe sem jogos encerrados devolve tudo zerado — sem divisão por zero.
 */
export function estatisticasDaEquipe(
  equipe: Equipe,
  confrontos: Confronto[],
  opcoes: { limiteDestaques?: number } = {},
): EstatisticasEquipe {
  const limite = opcoes.limiteDestaques ?? 3
  const jogados = confrontos
    .filter((c) => ehComputavel(c) && participa(c, equipe.id))
    .slice()
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())

  const stats: EstatisticasEquipe = {
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    marcados: 0,
    sofridos: 0,
    saldo: 0,
    aproveitamento: 0,
    serie: [],
    maioresVitorias: [],
    pioresDerrotas: [],
  }

  const vitorias: EstatisticasEquipe['maioresVitorias'] = []
  const derrotas: EstatisticasEquipe['pioresDerrotas'] = []

  for (const confronto of jogados) {
    const placar = placarDaEquipe(confronto, equipe.id)!
    const resultado = resultadoDe(confronto, equipe.id)!
    const destaque = {
      confrontoId: confronto.id,
      adversarioId: placar.emCasa ? confronto.visitanteId : confronto.mandanteId,
      marcados: placar.marcados,
      sofridos: placar.sofridos,
      saldo: placar.marcados - placar.sofridos,
      data: confronto.data,
      emCasa: placar.emCasa,
    }

    stats.jogos += 1
    stats.marcados += placar.marcados
    stats.sofridos += placar.sofridos
    if (resultado === 'V') {
      stats.vitorias += 1
      vitorias.push(destaque)
    } else if (resultado === 'E') {
      stats.empates += 1
    } else {
      stats.derrotas += 1
      derrotas.push(destaque)
    }
    if (stats.serie.length < 5) stats.serie.push(resultado)
  }

  const regras = regrasDe(equipe.modalidade)
  const pontos =
    stats.vitorias * regras.pontos.vitoria +
    stats.empates * regras.pontos.empate +
    stats.derrotas * regras.pontos.derrota

  stats.saldo = stats.marcados - stats.sofridos
  stats.aproveitamento = aproveitamento(pontos, stats.jogos, equipe.modalidade)
  stats.maioresVitorias = vitorias
    .sort((a, b) => b.saldo - a.saldo || b.marcados - a.marcados)
    .slice(0, limite)
  stats.pioresDerrotas = derrotas
    .sort((a, b) => a.saldo - b.saldo || b.sofridos - a.sofridos)
    .slice(0, limite)

  return stats
}

function pontosDe(linha: LinhaClassificacao, modalidade: Modalidade): number {
  const p = regrasDe(modalidade).pontos
  return linha.vitorias * p.vitoria + linha.empates * p.empate + linha.derrotas * p.derrota
}

/**
 * Classificação de um conjunto de equipes da MESMA modalidade.
 *
 * Desempate na ordem publicada em `regras.criteriosDesempate`: pontos,
 * vitórias, saldo, marcados e — para nunca depender da ordem de entrada —
 * nome da equipe.
 */
export function montarClassificacao(
  equipes: Equipe[],
  confrontos: Confronto[],
): LinhaClassificacao[] {
  if (equipes.length === 0) return []
  const modalidade = equipes[0]!.modalidade
  const nomePorId = new Map(equipes.map((e) => [e.id, e.nome]))

  const linhas: LinhaClassificacao[] = equipes.map((equipe) => {
    const stats = estatisticasDaEquipe(equipe, confrontos)
    const parcial: LinhaClassificacao = {
      equipeId: equipe.id,
      posicao: 0,
      pontos: 0,
      jogos: stats.jogos,
      vitorias: stats.vitorias,
      empates: stats.empates,
      derrotas: stats.derrotas,
      marcados: stats.marcados,
      sofridos: stats.sofridos,
      saldo: stats.saldo,
      aproveitamento: stats.aproveitamento,
    }
    parcial.pontos = pontosDe(parcial, modalidade)
    return parcial
  })

  linhas.sort((a, b) => {
    if (a.pontos !== b.pontos) return b.pontos - a.pontos
    if (a.vitorias !== b.vitorias) return b.vitorias - a.vitorias
    if (a.saldo !== b.saldo) return b.saldo - a.saldo
    if (a.marcados !== b.marcados) return b.marcados - a.marcados
    return (nomePorId.get(a.equipeId) ?? '').localeCompare(nomePorId.get(b.equipeId) ?? '', 'pt-BR')
  })

  return linhas.map((linha, indice) => ({ ...linha, posicao: indice + 1 }))
}

/**
 * Posição no ranking geral da modalidade — nunca cruzando esportes.
 * Equipe sem jogos encerrados fica fora do ranking (`posicao: null`).
 */
export function posicaoNoRanking(
  equipe: Equipe,
  equipesDaModalidade: Equipe[],
  confrontos: Confronto[],
): PosicaoRanking {
  const elegiveis = equipesDaModalidade.filter(
    (e) =>
      e.modalidade === equipe.modalidade &&
      confrontos.some((c) => ehComputavel(c) && participa(c, e.id)),
  )
  const classificacao = montarClassificacao(elegiveis, confrontos)
  const linha = classificacao.find((l) => l.equipeId === equipe.id)
  return { posicao: linha?.posicao ?? null, total: classificacao.length }
}
