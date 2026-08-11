import { delay, nextId } from '~/data/db'
import { rulesFor } from '~/data/rules'
import { validateRosterEntry } from '~/utils/roster'
import { includesText } from '~/utils/text'
import type { Athlete, Team } from '~/types'

export interface NewAthlete {
  name: string
  position: string
  number: number
  birthDate: string
}

export function useRoster() {
  const db = useDatabase()

  function rosterOf(teamId: string): Athlete[] {
    return db.value.athletes
      .filter((athlete) => athlete.teamId === teamId)
      .sort((a, b) => a.number - b.number)
  }

  /** Athletes without a club, filterable by the sport's positions and by name. */
  function freeAgents(team: Team, search = ''): Athlete[] {
    const positions = new Set(rulesFor(team.sport).positions)
    return db.value.athletes
      .filter((athlete) => athlete.teamId === null && positions.has(athlete.position))
      .filter((athlete) => includesText(athlete.name, search))
      .sort((a, b) => a.name.localeCompare(b.name, 'en'))
  }

  async function signAthlete(
    team: Team,
    athleteId: string,
    number: number,
  ): Promise<{ ok: boolean; errors: string[] }> {
    const athlete = db.value.athletes.find((candidate) => candidate.id === athleteId)
    if (!athlete) return { ok: false, errors: ['Athlete not found.'] }
    if (athlete.teamId !== null) return { ok: false, errors: ['This athlete already has a club.'] }

    const validation = validateRosterEntry(team, rosterOf(team.id), {
      name: athlete.name,
      position: athlete.position,
      number,
    })
    if (!validation.ok) return { ok: false, errors: validation.errors }

    await delay()
    athlete.teamId = team.id
    athlete.number = number
    return { ok: true, errors: [] }
  }

  async function createAthlete(
    team: Team,
    entry: NewAthlete,
  ): Promise<{ ok: boolean; errors: string[] }> {
    const validation = validateRosterEntry(team, rosterOf(team.id), entry)
    if (!validation.ok) return { ok: false, errors: validation.errors }

    await delay()
    db.value.athletes.push({
      id: nextId('at-new', db.value.athletes),
      teamId: team.id,
      name: entry.name.trim(),
      position: entry.position,
      number: entry.number,
      birthDate: entry.birthDate,
    })
    return { ok: true, errors: [] }
  }

  /** Releasing sends the athlete back to the market; it does not delete them. */
  async function releaseAthlete(athleteId: string): Promise<void> {
    await delay()
    const athlete = db.value.athletes.find((candidate) => candidate.id === athleteId)
    if (!athlete) return
    athlete.teamId = null
    athlete.number = 0
  }

  return { rosterOf, freeAgents, signAthlete, createAthlete, releaseAthlete }
}
