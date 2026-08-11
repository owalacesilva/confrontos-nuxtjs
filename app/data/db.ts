/**
 * Data layer.
 *
 * While there is no backend, the "database" is this in-memory object, seeded by
 * the fixtures and persisted to localStorage by the `persistence` plugin. No
 * component imports fixtures directly: everything goes through the composables,
 * which read and write this shape. Swapping in HTTP means reimplementing the
 * composables — the rest of the app does not change.
 */
import {
  ATHLETES,
  CHALLENGES,
  COMPETITIONS,
  FREE_AGENTS,
  MANAGERS,
  MATCHES,
  REVIEWS,
  TEAMS,
  VENUES,
} from './fixtures'
import type {
  Athlete,
  Challenge,
  Competition,
  Manager,
  Match,
  Review,
  Team,
  Venue,
} from '~/types'

export interface Database {
  managers: Manager[]
  teams: Team[]
  athletes: Athlete[]
  matches: Match[]
  challenges: Challenge[]
  reviews: Review[]
  competitions: Competition[]
  venues: Venue[]
}

/** The key carries a version: a format change invalidates the old cache. */
export const DATABASE_KEY = 'confrontos:database:v1'
export const SESSION_KEY = 'confrontos:session:v1'
export const ACTIVE_TEAM_KEY = 'confrontos:active-team:v1'

function clone<T>(value: T): T {
  return typeof structuredClone === 'function'
    ? structuredClone(value)
    : (JSON.parse(JSON.stringify(value)) as T)
}

export function initialDatabase(): Database {
  return clone({
    managers: MANAGERS,
    teams: TEAMS,
    athletes: [...ATHLETES, ...FREE_AGENTS],
    matches: MATCHES,
    challenges: CHALLENGES,
    reviews: REVIEWS,
    competitions: COMPETITIONS,
    venues: VENUES,
  })
}

/**
 * Next sequential id for a prefix (`t-new-03`, `ch-07`…).
 * Sequential rather than random so the state stays reproducible in tests.
 */
export function nextId(prefix: string, existing: { id: string }[]): string {
  const used = existing
    .map((item) => item.id)
    .filter((id) => id.startsWith(`${prefix}-`))
    .map((id) => Number(id.slice(prefix.length + 1)))
    .filter((value) => Number.isFinite(value))
  const next = (used.length ? Math.max(...used) : 0) + 1
  return `${prefix}-${String(next).padStart(2, '0')}`
}

/** Simulated latency, only so the screens exercise their loading state. */
export function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function isDatabase(value: unknown): value is Database {
  if (!value || typeof value !== 'object') return false
  const db = value as Partial<Database>
  return (
    Array.isArray(db.managers) &&
    Array.isArray(db.teams) &&
    Array.isArray(db.athletes) &&
    Array.isArray(db.matches) &&
    Array.isArray(db.challenges) &&
    Array.isArray(db.reviews) &&
    Array.isArray(db.competitions) &&
    Array.isArray(db.venues)
  )
}
