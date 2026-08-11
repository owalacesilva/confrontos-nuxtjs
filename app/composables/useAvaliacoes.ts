import { esperar, proximoId } from '~/data/db'
import { podeAvaliar, resumirAvaliacoes, type Elegibilidade } from '~/utils/avaliacao'
import type { Avaliacao, Equipe } from '~/types'

export type OrdemAvaliacao = 'recentes' | 'melhores'

export function useAvaliacoes() {
  const banco = useBanco()
  const { cartola } = useAuth()
  const { minhasEquipes } = useEquipes()

  function avaliacoesDaEquipe(equipeId: string, ordem: OrdemAvaliacao = 'recentes'): Avaliacao[] {
    const lista = banco.value.avaliacoes.filter((a) => a.equipeId === equipeId)
    return lista.sort((a, b) =>
      ordem === 'melhores'
        ? b.nota - a.nota || new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
        : new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime(),
    )
  }

  function resumoDaEquipe(equipeId: string) {
    return resumirAvaliacoes(avaliacoesDaEquipe(equipeId))
  }

  function elegibilidade(equipe: Equipe): Elegibilidade {
    return podeAvaliar({
      equipe,
      autorCartolaId: cartola.value?.id ?? null,
      equipesDoAutor: minhasEquipes.value,
      confrontos: banco.value.confrontos,
      avaliacoes: banco.value.avaliacoes,
    })
  }

  async function avaliar(
    equipe: Equipe,
    nota: number,
    comentario: string,
  ): Promise<{ ok: boolean; erro?: string }> {
    const permissao = elegibilidade(equipe)
    if (!permissao.permitido) return { ok: false, erro: permissao.motivo }
    if (!Number.isFinite(nota) || nota < 1 || nota > 5) {
      return { ok: false, erro: 'Escolha uma nota de 1 a 5.' }
    }

    await esperar()
    banco.value.avaliacoes.push({
      id: proximoId('av', banco.value.avaliacoes),
      equipeId: equipe.id,
      autorCartolaId: cartola.value!.id,
      autorEquipeId: permissao.autorEquipeId!,
      confrontoId: permissao.confrontoId!,
      nota: Math.round(nota),
      comentario: comentario.trim(),
      criadoEm: agora(),
      denunciada: false,
    })
    return { ok: true }
  }

  async function denunciar(avaliacaoId: string): Promise<void> {
    await esperar()
    const avaliacao = banco.value.avaliacoes.find((a) => a.id === avaliacaoId)
    if (avaliacao) avaliacao.denunciada = true
  }

  return { avaliacoesDaEquipe, resumoDaEquipe, elegibilidade, avaliar, denunciar }
}
