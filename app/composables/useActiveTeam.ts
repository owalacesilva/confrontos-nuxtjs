import type { Team } from '~/types'

/**
 * The team currently being managed. It is the context the round screen,
 * challenges and roster follow — the manager switches between their clubs
 * without leaving the page.
 */
export function useActiveTeam() {
  const activeTeamId = useState<string | null>('confrontos:active-team', () => null)
  const { myTeams } = useTeams()

  const activeTeam = computed<Team | null>(() => {
    if (myTeams.value.length === 0) return null
    const chosen = myTeams.value.find((team) => team.id === activeTeamId.value)
    // An invalid id (deleted team, another manager's session) falls back to the first.
    return chosen ?? myTeams.value[0] ?? null
  })

  function setActiveTeam(id: string): void {
    activeTeamId.value = id
  }

  const canSwitch = computed(() => myTeams.value.length > 1)

  return { activeTeam, activeTeamId, setActiveTeam, canSwitch }
}
