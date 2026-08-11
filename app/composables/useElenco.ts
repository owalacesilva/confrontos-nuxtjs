import { esperar, proximoId } from '~/data/db'
import { regrasDe } from '~/data/regras'
import { validarVinculo } from '~/utils/elenco'
import { contemTexto } from '~/utils/texto'
import type { Atleta, Equipe } from '~/types'

export interface NovoAtleta {
  nome: string
  posicao: string
  numero: number
  nascimento: string
}

export function useElenco() {
  const banco = useBanco()

  function elencoDe(equipeId: string): Atleta[] {
    return banco.value.atletas
      .filter((a) => a.equipeId === equipeId)
      .sort((a, b) => a.numero - b.numero)
  }

  /** Atletas sem clube, filtráveis por posição da modalidade e por nome. */
  function agentesLivres(equipe: Equipe, busca = ''): Atleta[] {
    const posicoes = new Set(regrasDe(equipe.modalidade).posicoes)
    return banco.value.atletas
      .filter((a) => a.equipeId === null && posicoes.has(a.posicao))
      .filter((a) => contemTexto(a.nome, busca))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }

  async function vincularAtleta(
    equipe: Equipe,
    atletaId: string,
    numero: number,
  ): Promise<{ ok: boolean; erros: string[] }> {
    const atleta = banco.value.atletas.find((a) => a.id === atletaId)
    if (!atleta) return { ok: false, erros: ['Atleta não encontrado.'] }
    if (atleta.equipeId !== null) return { ok: false, erros: ['Este atleta já tem clube.'] }

    const validacao = validarVinculo(equipe, elencoDe(equipe.id), {
      nome: atleta.nome,
      posicao: atleta.posicao,
      numero,
    })
    if (!validacao.ok) return { ok: false, erros: validacao.erros }

    await esperar()
    atleta.equipeId = equipe.id
    atleta.numero = numero
    return { ok: true, erros: [] }
  }

  async function criarAtleta(
    equipe: Equipe,
    novo: NovoAtleta,
  ): Promise<{ ok: boolean; erros: string[] }> {
    const validacao = validarVinculo(equipe, elencoDe(equipe.id), novo)
    if (!validacao.ok) return { ok: false, erros: validacao.erros }

    await esperar()
    banco.value.atletas.push({
      id: proximoId('at-novo', banco.value.atletas),
      equipeId: equipe.id,
      nome: novo.nome.trim(),
      posicao: novo.posicao,
      numero: novo.numero,
      nascimento: novo.nascimento,
    })
    return { ok: true, erros: [] }
  }

  /** Desvincular devolve o atleta ao mercado, não o apaga da base. */
  async function desvincularAtleta(atletaId: string): Promise<void> {
    await esperar()
    const atleta = banco.value.atletas.find((a) => a.id === atletaId)
    if (!atleta) return
    atleta.equipeId = null
    atleta.numero = 0
  }

  return { elencoDe, agentesLivres, vincularAtleta, criarAtleta, desvincularAtleta }
}
