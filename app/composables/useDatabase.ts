import { initialDatabase, type Database } from '~/data/db'

/**
 * The single application state. Every data composable reads and writes here;
 * the `persistence` plugin takes care of saving/restoring it in localStorage.
 */
export function useDatabase() {
  return useState<Database>('confrontos:database', () => initialDatabase())
}

/** Reference for "now", used by date validations. */
export function now(): string {
  return new Date().toISOString()
}
