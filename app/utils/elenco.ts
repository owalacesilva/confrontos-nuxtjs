import { regrasDe } from '~/data/regras'
import type { Atleta, Equipe } from '~/types'

export interface GrupoPosicao {
  posicao: string
  atletas: Atleta[]
}

/**
 * Agrupa o elenco pelas posições da modalidade da equipe, na ordem oficial.
 * Posição fora da lista (dado legado) cai em "Outros" em vez de desaparecer.
 */
export function agruparPorPosicao(equipe: Equipe, elenco: Atleta[]): GrupoPosicao[] {
  const posicoes = regrasDe(equipe.modalidade).posicoes
  const grupos: GrupoPosicao[] = posicoes.map((posicao) => ({
    posicao,
    atletas: elenco
      .filter((a) => a.posicao === posicao)
      .sort((a, b) => a.numero - b.numero),
  }))

  const outros = elenco.filter((a) => !posicoes.includes(a.posicao))
  if (outros.length) {
    grupos.push({ posicao: 'Outros', atletas: outros.sort((a, b) => a.numero - b.numero) })
  }

  return grupos.filter((grupo) => grupo.atletas.length > 0)
}

export interface ValidacaoVinculo {
  ok: boolean
  erros: string[]
}

/** Regras de vínculo: limite de elenco da modalidade e número único no time. */
export function validarVinculo(
  equipe: Equipe,
  elenco: Atleta[],
  novo: { numero: number; posicao: string; nome: string },
): ValidacaoVinculo {
  const regras = regrasDe(equipe.modalidade)
  const erros: string[] = []

  if (!novo.nome.trim()) {
    erros.push('Informe o nome do atleta.')
  }

  if (elenco.length >= regras.elenco.max) {
    erros.push(
      `Elenco cheio: ${regras.nome} permite no máximo ${regras.elenco.max} atletas vinculados.`,
    )
  }

  if (!Number.isInteger(novo.numero) || novo.numero < 1 || novo.numero > 99) {
    erros.push('O número do atleta deve estar entre 1 e 99.')
  } else if (elenco.some((a) => a.numero === novo.numero)) {
    erros.push(`O número ${novo.numero} já está em uso neste elenco.`)
  }

  if (!regras.posicoes.includes(novo.posicao)) {
    erros.push(`Posição inválida para ${regras.nome}.`)
  }

  return { ok: erros.length === 0, erros }
}

/** Elenco abaixo do mínimo da modalidade — alerta, não bloqueio. */
export function elencoIncompleto(equipe: Equipe, elenco: Atleta[]): boolean {
  return elenco.length < regrasDe(equipe.modalidade).elenco.min
}

export function idadeEm(nascimento: string, referencia: string): number | null {
  const nasc = new Date(nascimento)
  const ref = new Date(referencia)
  if (Number.isNaN(nasc.getTime()) || Number.isNaN(ref.getTime())) return null
  let idade = ref.getUTCFullYear() - nasc.getUTCFullYear()
  const mes = ref.getUTCMonth() - nasc.getUTCMonth()
  if (mes < 0 || (mes === 0 && ref.getUTCDate() < nasc.getUTCDate())) idade -= 1
  return idade
}
