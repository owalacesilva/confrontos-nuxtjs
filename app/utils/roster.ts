import { rulesFor } from '~/data/rules'
import type { Athlete, Team } from '~/types'

export interface PositionGroup {
  position: string
  athletes: Athlete[]
}

/**
 * Groups the roster by the positions of the team's sport, in the official
 * order. An unknown position (legacy data) falls into "Other" instead of
 * disappearing.
 */
export function groupByPosition(team: Team, roster: Athlete[]): PositionGroup[] {
  const positions = rulesFor(team.sport).positions
  const groups: PositionGroup[] = positions.map((position) => ({
    position,
    athletes: roster.filter((athlete) => athlete.position === position).sort((a, b) => a.number - b.number),
  }))

  const others = roster.filter((athlete) => !positions.includes(athlete.position))
  if (others.length) {
    groups.push({ position: 'Other', athletes: others.sort((a, b) => a.number - b.number) })
  }

  return groups.filter((group) => group.athletes.length > 0)
}

export interface RosterValidation {
  ok: boolean
  errors: string[]
}

/** Signing rules: the sport's roster limit and a unique number within the team. */
export function validateRosterEntry(
  team: Team,
  roster: Athlete[],
  entry: { number: number; position: string; name: string },
): RosterValidation {
  const rules = rulesFor(team.sport)
  const errors: string[] = []

  if (!entry.name.trim()) {
    errors.push("Enter the athlete's name.")
  }

  if (roster.length >= rules.roster.max) {
    errors.push(`Roster is full: ${rules.name} allows at most ${rules.roster.max} signed athletes.`)
  }

  if (!Number.isInteger(entry.number) || entry.number < 1 || entry.number > 99) {
    errors.push("The athlete's number must be between 1 and 99.")
  } else if (roster.some((athlete) => athlete.number === entry.number)) {
    errors.push(`Number ${entry.number} is already taken on this roster.`)
  }

  if (!rules.positions.includes(entry.position)) {
    errors.push(`Invalid position for ${rules.name}.`)
  }

  return { ok: errors.length === 0, errors }
}

/** Roster below the sport's minimum — a warning, not a block. */
export function isRosterIncomplete(team: Team, roster: Athlete[]): boolean {
  return roster.length < rulesFor(team.sport).roster.min
}

export function ageOn(birthDate: string, reference: string): number | null {
  const born = new Date(birthDate)
  const ref = new Date(reference)
  if (Number.isNaN(born.getTime()) || Number.isNaN(ref.getTime())) return null
  let age = ref.getUTCFullYear() - born.getUTCFullYear()
  const months = ref.getUTCMonth() - born.getUTCMonth()
  if (months < 0 || (months === 0 && ref.getUTCDate() < born.getUTCDate())) age -= 1
  return age
}
