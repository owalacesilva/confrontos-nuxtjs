import { rotuloCategoria, rotuloModalidade } from '~/data/regras'
import type { Confronto, Desafio, Equipe } from '~/types'

export interface EntradaDesafio {
  desafiante: Equipe
  desafiado: Equipe
  /** ISO da data/hora combinada. */
  data: string
  localId: string | null
  mensagem: string
}

export interface ContextoDesafio {
  confrontos: Confronto[]
  desafios: Desafio[]
  /** Referência de "agora" — injetada para o teste não depender do relógio. */
  agora: string
}

export interface Validacao {
  ok: boolean
  erros: string[]
}

const UMA_HORA = 60 * 60 * 1000

/**
 * Regras de um desafio de amistoso.
 *
 * Bloqueia o que não faz sentido esportivo (modalidade ou categoria diferente,
 * desafiar a si mesmo), o que não faz sentido no tempo (data no passado) e o
 * que geraria duplicidade (desafio pendente igual, ou jogo já marcado no
 * mesmo horário para qualquer uma das duas equipes).
 */
export function validarDesafio(entrada: EntradaDesafio, contexto: ContextoDesafio): Validacao {
  const erros: string[] = []
  const { desafiante, desafiado } = entrada

  if (desafiante.id === desafiado.id) {
    erros.push('Uma equipe não pode desafiar a si mesma.')
  }

  if (desafiante.modalidade !== desafiado.modalidade) {
    erros.push(
      `Modalidades diferentes: ${rotuloModalidade(desafiante.modalidade)} não enfrenta ${rotuloModalidade(desafiado.modalidade)}.`,
    )
  }

  if (desafiante.categoria !== desafiado.categoria) {
    erros.push(
      `Categorias incompatíveis: ${rotuloCategoria(desafiante.categoria)} contra ${rotuloCategoria(desafiado.categoria)}.`,
    )
  }

  const quando = new Date(entrada.data).getTime()
  if (!entrada.data || Number.isNaN(quando)) {
    erros.push('Informe a data e a hora do amistoso.')
  } else if (quando <= new Date(contexto.agora).getTime()) {
    erros.push('A data do amistoso precisa estar no futuro.')
  }

  const jaPendente = contexto.desafios.some(
    (d) =>
      d.status === 'pendente' &&
      ((d.desafianteId === desafiante.id && d.desafiadoId === desafiado.id) ||
        (d.desafianteId === desafiado.id && d.desafiadoId === desafiante.id)),
  )
  if (jaPendente) {
    erros.push('Já existe um desafio pendente entre estas duas equipes.')
  }

  if (!Number.isNaN(quando)) {
    const conflito = contexto.confrontos.find(
      (c) =>
        c.status !== 'encerrado' &&
        (c.mandanteId === desafiante.id ||
          c.visitanteId === desafiante.id ||
          c.mandanteId === desafiado.id ||
          c.visitanteId === desafiado.id) &&
        Math.abs(new Date(c.data).getTime() - quando) < UMA_HORA,
    )
    if (conflito) {
      erros.push('Uma das equipes já tem confronto marcado nesse horário.')
    }
  }

  return { ok: erros.length === 0, erros }
}

export type CaixaDesafio = 'recebidos' | 'enviados' | 'historico'

/**
 * Separa os desafios de um conjunto de equipes nas três abas da caixa.
 * Pendentes vão para recebidos/enviados; o resto é histórico.
 */
export function classificarDesafios(
  desafios: Desafio[],
  equipeIds: string[],
): Record<CaixaDesafio, Desafio[]> {
  const meus = new Set(equipeIds)
  const caixas: Record<CaixaDesafio, Desafio[]> = { recebidos: [], enviados: [], historico: [] }

  for (const desafio of desafios) {
    const souDesafiado = meus.has(desafio.desafiadoId)
    const souDesafiante = meus.has(desafio.desafianteId)
    if (!souDesafiado && !souDesafiante) continue

    if (desafio.status === 'pendente') {
      if (souDesafiado) caixas.recebidos.push(desafio)
      else caixas.enviados.push(desafio)
    } else {
      caixas.historico.push(desafio)
    }
  }

  const maisRecentePrimeiro = (a: Desafio, b: Desafio) =>
    new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()

  caixas.recebidos.sort(maisRecentePrimeiro)
  caixas.enviados.sort(maisRecentePrimeiro)
  caixas.historico.sort(maisRecentePrimeiro)
  return caixas
}

/** Quantos desafios pendentes aguardam resposta do cartola (badge da navbar). */
export function contarPendencias(desafios: Desafio[], equipeIds: string[]): number {
  return classificarDesafios(desafios, equipeIds).recebidos.length
}
