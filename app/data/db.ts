/**
 * Camada de dados.
 *
 * Enquanto não existe backend, o "banco" é este objeto em memória, semeado
 * pelas fixtures e persistido no localStorage pelo plugin `persistencia`.
 * Nenhum componente importa fixtures direto: tudo passa pelos composables, que
 * leem e escrevem neste formato. Trocar por HTTP significa reimplementar os
 * composables — o resto do app não muda.
 */
import {
  ATLETAS,
  ATLETAS_LIVRES,
  AVALIACOES,
  CARTOLAS,
  COMPETICOES,
  CONFRONTOS,
  DESAFIOS,
  EQUIPES,
  LOCAIS,
} from './fixtures'
import type {
  Atleta,
  Avaliacao,
  Cartola,
  Competicao,
  Confronto,
  Desafio,
  Equipe,
  Local,
} from '~/types'

export interface Banco {
  cartolas: Cartola[]
  equipes: Equipe[]
  atletas: Atleta[]
  confrontos: Confronto[]
  desafios: Desafio[]
  avaliacoes: Avaliacao[]
  competicoes: Competicao[]
  locais: Local[]
}

/** Versão no nome da chave: mudança de formato invalida o cache antigo. */
export const CHAVE_BANCO = 'confrontos:banco:v1'
export const CHAVE_SESSAO = 'confrontos:sessao:v1'
export const CHAVE_EQUIPE_ATIVA = 'confrontos:equipe-ativa:v1'

function clonar<T>(valor: T): T {
  return typeof structuredClone === 'function'
    ? structuredClone(valor)
    : (JSON.parse(JSON.stringify(valor)) as T)
}

export function bancoInicial(): Banco {
  return clonar({
    cartolas: CARTOLAS,
    equipes: EQUIPES,
    atletas: [...ATLETAS, ...ATLETAS_LIVRES],
    confrontos: CONFRONTOS,
    desafios: DESAFIOS,
    avaliacoes: AVALIACOES,
    competicoes: COMPETICOES,
    locais: LOCAIS,
  })
}

/**
 * Próximo id sequencial para um prefixo (`e-nova-03`, `ds-07`…).
 * Sequencial e não aleatório para o estado ser reproduzível em teste.
 */
export function proximoId(prefixo: string, existentes: { id: string }[]): string {
  const usados = existentes
    .map((item) => item.id)
    .filter((id) => id.startsWith(`${prefixo}-`))
    .map((id) => Number(id.slice(prefixo.length + 1)))
    .filter((n) => Number.isFinite(n))
  const proximo = (usados.length ? Math.max(...usados) : 0) + 1
  return `${prefixo}-${String(proximo).padStart(2, '0')}`
}

/** Latência simulada, só para as telas exercitarem estado de carregamento. */
export function esperar(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function validarBanco(valor: unknown): valor is Banco {
  if (!valor || typeof valor !== 'object') return false
  const b = valor as Partial<Banco>
  return (
    Array.isArray(b.cartolas) &&
    Array.isArray(b.equipes) &&
    Array.isArray(b.atletas) &&
    Array.isArray(b.confrontos) &&
    Array.isArray(b.desafios) &&
    Array.isArray(b.avaliacoes) &&
    Array.isArray(b.competicoes) &&
    Array.isArray(b.locais)
  )
}
