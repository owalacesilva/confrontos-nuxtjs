import { delay } from '~/data/db'
import type { Manager } from '~/types'

export interface LoginResult {
  ok: boolean
  error?: string
}

export function useAuth() {
  const db = useDatabase()
  const managerId = useState<string | null>('confrontos:session', () => null)
  const activeTeamId = useState<string | null>('confrontos:active-team', () => null)

  const manager = computed<Manager | null>(
    () => db.value.managers.find((candidate) => candidate.id === managerId.value) ?? null,
  )
  const isAuthenticated = computed(() => manager.value !== null)

  async function signIn(username: string, password: string): Promise<LoginResult> {
    await delay()
    const found = db.value.managers.find(
      (candidate) => candidate.username.toLowerCase() === username.trim().toLowerCase(),
    )
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid username or password.' }
    }

    managerId.value = found.id
    // Start out managing the first team, so the app never opens without context.
    const firstTeam = db.value.teams.find((team) => team.managerId === found.id)
    activeTeamId.value = firstTeam?.id ?? null
    return { ok: true }
  }

  function signOut(): void {
    managerId.value = null
    activeTeamId.value = null
  }

  return { manager, managerId, isAuthenticated, signIn, signOut }
}
