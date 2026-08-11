import { simulatedScore } from '~/data/fixtures'
import type { Match } from '~/types'

export interface LiveScoreOptions {
  intervalMs?: number
  /** Warn the user only after N consecutive failures. */
  failureTolerance?: number
}

/**
 * Live scores.
 *
 * `fetchScores()` below is the only place a real backend would replace (with
 * HTTP polling, SSE or a WebSocket) — the rest of the contract with the screen
 * stays the same: `lastUpdatedAt`, `error` and pausing when the tab loses focus.
 */
export function useLiveScores(options: LiveScoreOptions = {}) {
  const intervalMs = options.intervalMs ?? 6000
  const failureTolerance = options.failureTolerance ?? 3

  const db = useDatabase()
  const active = ref(false)
  const paused = ref(false)
  const lastUpdatedAt = ref<string | null>(null)
  const consecutiveFailures = ref(0)
  const error = ref<string | null>(null)

  let timer: ReturnType<typeof setInterval> | null = null

  const hasLiveMatch = computed(() => db.value.matches.some((match) => match.status === 'live'))

  /** Moves the partial score toward the final result, one step per cycle. */
  function advance(match: Match): void {
    const target = simulatedScore(match.sport, match.id)
    const current = match.score ?? { home: 0, away: 0 }
    const step = match.sport === 'basketball' ? 3 : 1

    const home = Math.min(target.home, current.home + (current.home < target.home ? step : 0))
    const away = Math.min(target.away, current.away + (current.away < target.away ? step : 0))

    match.score = { home, away }
    if (home === target.home && away === target.away) {
      match.status = 'finished'
    }
  }

  async function fetchScores(): Promise<void> {
    // With no backend, the "response" is the deterministic progress of live matches.
    for (const match of db.value.matches) {
      if (match.status === 'live') advance(match)
    }
  }

  async function refresh(): Promise<void> {
    try {
      await fetchScores()
      consecutiveFailures.value = 0
      error.value = null
      lastUpdatedAt.value = now()
    } catch {
      consecutiveFailures.value += 1
      // A one-off failure stays silent: the score already on screen still holds.
      if (consecutiveFailures.value >= failureTolerance) {
        error.value = 'Could not refresh the scores. Retrying…'
      }
    }
  }

  function schedule(): void {
    if (timer !== null) return
    timer = setInterval(() => {
      if (!paused.value) void refresh()
    }, intervalMs)
  }

  function unschedule(): void {
    if (timer === null) return
    clearInterval(timer)
    timer = null
  }

  /** A backgrounded tab spends no requests. */
  function onVisibilityChange(): void {
    paused.value = document.hidden
    if (document.hidden) unschedule()
    else if (active.value) {
      void refresh()
      schedule()
    }
  }

  function start(): void {
    if (active.value) return
    active.value = true
    paused.value = typeof document !== 'undefined' ? document.hidden : false
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange)
    }
    if (!paused.value) schedule()
  }

  function stop(): void {
    active.value = false
    unschedule()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }

  onScopeDispose(stop)

  return { active, paused, lastUpdatedAt, error, consecutiveFailures, hasLiveMatch, start, stop, refresh }
}
