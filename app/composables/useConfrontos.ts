import { estatisticasDaEquipe, posicaoNoRanking } from '~/utils/tabela'
import type { Confronto, Equipe, EstatisticasEquipe, PosicaoRanking } from '~/types'

export type FiltroTipoConfronto = 'todos' | 'oficial' | 'amistoso'

export function useConfrontos() {
  const banco = useBanco()

  const confrontos = computed<Confronto[]>(() => banco.value.confrontos)

  function participa(confronto: Confronto, equipeId: string): boolean {
    return confronto.mandanteId === equipeId || confronto.visitanteId === equipeId
  }

  function confrontosDaEquipe(equipeId: string, tipo: FiltroTipoConfronto = 'todos'): Confronto[] {
    return confrontos.value.filter(
      (c) => participa(c, equipeId) && (tipo === 'todos' || c.tipo === tipo),
    )
  }

  /**
   * Agenda: o que ainda não encerrou, do mais próximo para o mais distante.
   * O corte é por `status`, não por comparação com o relógio.
   */
  function agendaDaEquipe(equipeId: string, tipo: FiltroTipoConfronto = 'todos'): Confronto[] {
    return confrontosDaEquipe(equipeId, tipo)
      .filter((c) => c.status !== 'encerrado')
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
  }

  /** Histórico: encerrados, do mais recente para o mais antigo. */
  function historicoDaEquipe(equipeId: string, tipo: FiltroTipoConfronto = 'todos'): Confronto[] {
    return confrontosDaEquipe(equipeId, tipo)
      .filter((c) => c.status === 'encerrado')
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
  }

  function proximoConfronto(equipeId: string): Confronto | null {
    return agendaDaEquipe(equipeId)[0] ?? null
  }

  function estatisticas(equipe: Equipe): EstatisticasEquipe {
    return estatisticasDaEquipe(equipe, confrontos.value)
  }

  /** Ranking geral da modalidade da equipe — nunca cruzando esportes. */
  function ranking(equipe: Equipe): PosicaoRanking {
    const daModalidade = banco.value.equipes.filter((e) => e.modalidade === equipe.modalidade)
    return posicaoNoRanking(equipe, daModalidade, confrontos.value)
  }

  function buscarConfronto(id: string): Confronto | null {
    return confrontos.value.find((c) => c.id === id) ?? null
  }

  return {
    confrontos,
    confrontosDaEquipe,
    agendaDaEquipe,
    historicoDaEquipe,
    proximoConfronto,
    estatisticas,
    ranking,
    buscarConfronto,
  }
}
