import { montarClassificacao } from '~/utils/tabela'
import type { Competicao, Confronto, Equipe, LinhaClassificacao } from '~/types'

export function useCompeticoes() {
  const banco = useBanco()

  const competicoes = computed<Competicao[]>(() => banco.value.competicoes)

  /** A competição oficial em que a equipe está inscrita, se houver. */
  function competicaoDaEquipe(equipe: Equipe | null): Competicao | null {
    if (!equipe) return null
    return (
      competicoes.value.find(
        (c) => c.modalidade === equipe.modalidade && c.equipeIds.includes(equipe.id),
      ) ?? null
    )
  }

  function buscarCompeticao(id: string | null): Competicao | null {
    if (!id) return null
    return competicoes.value.find((c) => c.id === id) ?? null
  }

  function confrontosDaRodada(competicaoId: string, rodada: number): Confronto[] {
    return banco.value.confrontos
      .filter((c) => c.competicaoId === competicaoId && c.rodada === rodada)
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
  }

  function classificacao(competicaoId: string): LinhaClassificacao[] {
    const competicao = buscarCompeticao(competicaoId)
    if (!competicao) return []

    const equipes = competicao.equipeIds
      .map((id) => banco.value.equipes.find((e) => e.id === id))
      .filter((e): e is Equipe => !!e)

    // Só confrontos da própria competição entram na tabela — amistoso não pontua.
    const oficiais = banco.value.confrontos.filter((c) => c.competicaoId === competicaoId)
    return montarClassificacao(equipes, oficiais)
  }

  return { competicoes, competicaoDaEquipe, buscarCompeticao, confrontosDaRodada, classificacao }
}
