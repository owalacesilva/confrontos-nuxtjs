import { ACTIVE_TEAM_KEY, DATABASE_KEY, SESSION_KEY, isDatabase } from '~/data/db'

/**
 * localStorage persistence — the "backend" of this version.
 *
 * It runs before route middleware, so the restored session already applies to
 * the first navigation: reloading the page does not drop the manager back to
 * the login screen. Corrupted data is discarded silently and the app falls back
 * to the fixtures.
 */
export default defineNuxtPlugin(() => {
  const db = useDatabase()
  const session = useState<string | null>('confrontos:session', () => null)
  const activeTeam = useState<string | null>('confrontos:active-team', () => null)

  try {
    const saved = localStorage.getItem(DATABASE_KEY)
    if (saved) {
      const restored = JSON.parse(saved)
      if (isDatabase(restored)) db.value = restored
      else localStorage.removeItem(DATABASE_KEY)
    }
    session.value = localStorage.getItem(SESSION_KEY) || null
    activeTeam.value = localStorage.getItem(ACTIVE_TEAM_KEY) || null
  } catch {
    localStorage.removeItem(DATABASE_KEY)
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(ACTIVE_TEAM_KEY)
  }

  function store(key: string, value: string | null): void {
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    } catch {
      // Quota exceeded or private mode: carrying on without persisting beats crashing.
    }
  }

  watch(db, (value) => store(DATABASE_KEY, JSON.stringify(value)), { deep: true })
  watch(session, (value) => store(SESSION_KEY, value))
  watch(activeTeam, (value) => store(ACTIVE_TEAM_KEY, value))
})
