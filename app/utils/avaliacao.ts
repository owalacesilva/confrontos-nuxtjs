import type { Avaliacao, Confronto, Equipe } from '~/types'
import { ehComputavel, participa } from './tabela'

export interface ResumoAvaliacoes {
  total: number
  /** Média de 1 a 5 com uma casa; `null` quando não há avaliação. */
  media: number | null
  /** Quantidade por nota, de 1 a 5. */
  distribuicao: Record<1 | 2 | 3 | 4 | 5, number>
}

export function resumirAvaliacoes(avaliacoes: Avaliacao[]): ResumoAvaliacoes {
  const distribuicao: ResumoAvaliacoes['distribuicao'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const avaliacao of avaliacoes) {
    const nota = Math.min(5, Math.max(1, Math.round(avaliacao.nota))) as 1 | 2 | 3 | 4 | 5
    distribuicao[nota] += 1
  }

  if (avaliacoes.length === 0) return { total: 0, media: null, distribuicao }

  const soma = avaliacoes.reduce((acc, a) => acc + a.nota, 0)
  return {
    total: avaliacoes.length,
    media: Math.round((soma / avaliacoes.length) * 10) / 10,
    distribuicao,
  }
}

export interface Elegibilidade {
  permitido: boolean
  /** Motivo do bloqueio, para exibir ao usuário. */
  motivo?: string
  /** Confronto que dá direito à avaliação. */
  confrontoId?: string
  /** Equipe do autor que participou desse confronto. */
  autorEquipeId?: string
}

export interface ContextoElegibilidade {
  /** Equipe que será avaliada. */
  equipe: Equipe
  autorCartolaId: string | null
  /** Equipes do autor (ele pode ter várias). */
  equipesDoAutor: Equipe[]
  confrontos: Confronto[]
  avaliacoes: Avaliacao[]
}

/**
 * Só avalia quem já enfrentou a equipe, e apenas uma vez por confronto.
 * Ninguém avalia a própria equipe.
 */
export function podeAvaliar(contexto: ContextoElegibilidade): Elegibilidade {
  const { equipe, autorCartolaId, equipesDoAutor, confrontos, avaliacoes } = contexto

  if (!autorCartolaId) {
    return { permitido: false, motivo: 'Entre na sua conta para avaliar uma equipe.' }
  }

  if (equipe.cartolaId === autorCartolaId) {
    return { permitido: false, motivo: 'Você não pode avaliar a sua própria equipe.' }
  }

  const minhasEquipes = equipesDoAutor.filter((e) => e.modalidade === equipe.modalidade)
  if (minhasEquipes.length === 0) {
    return {
      permitido: false,
      motivo: 'Você não tem equipe nesta modalidade para ter enfrentado este clube.',
    }
  }

  const jaAvaliados = new Set(
    avaliacoes
      .filter((a) => a.equipeId === equipe.id && a.autorCartolaId === autorCartolaId)
      .map((a) => a.confrontoId),
  )

  const disputados = confrontos
    .filter(
      (c) =>
        ehComputavel(c) &&
        participa(c, equipe.id) &&
        minhasEquipes.some((minha) => participa(c, minha.id)),
    )
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())

  if (disputados.length === 0) {
    return {
      permitido: false,
      motivo: 'Só é possível avaliar uma equipe depois de enfrentá-la.',
    }
  }

  const disponivel = disputados.find((c) => !jaAvaliados.has(c.id))
  if (!disponivel) {
    return {
      permitido: false,
      motivo: 'Você já avaliou esta equipe por todos os confrontos que disputaram.',
    }
  }

  const autorEquipe = minhasEquipes.find((minha) => participa(disponivel, minha.id))!
  return { permitido: true, confrontoId: disponivel.id, autorEquipeId: autorEquipe.id }
}
