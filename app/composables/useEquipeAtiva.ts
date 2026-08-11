import type { Equipe } from '~/types'

/**
 * Equipe em administração. É o contexto que a rodada, os desafios e o elenco
 * seguem — o cartola alterna entre seus times sem sair da tela.
 */
export function useEquipeAtiva() {
  const equipeAtivaId = useState<string | null>('confrontos:equipe-ativa', () => null)
  const { minhasEquipes } = useEquipes()

  const equipeAtiva = computed<Equipe | null>(() => {
    if (minhasEquipes.value.length === 0) return null
    const escolhida = minhasEquipes.value.find((e) => e.id === equipeAtivaId.value)
    // Id inválido (equipe removida, sessão de outro cartola) cai na primeira.
    return escolhida ?? minhasEquipes.value[0] ?? null
  })

  function definirEquipeAtiva(id: string): void {
    equipeAtivaId.value = id
  }

  const podeAlternar = computed(() => minhasEquipes.value.length > 1)

  return { equipeAtiva, equipeAtivaId, definirEquipeAtiva, podeAlternar }
}
