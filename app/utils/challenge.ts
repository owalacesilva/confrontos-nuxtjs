import { categoryLabel, sportLabel } from '~/data/rules'
import type { Challenge, Match, Team } from '~/types'

export interface ChallengeDraft {
  challenger: Team
  challenged: Team
  /** ISO date/time agreed for the friendly. */
  date: string
  venueId: string | null
  message: string
}

export interface ChallengeContext {
  matches: Match[]
  challenges: Challenge[]
  /** Reference for "now" — injected so tests do not depend on the clock. */
  now: string
}

export interface ValidationResult {
  ok: boolean
  errors: string[]
}

const ONE_HOUR = 60 * 60 * 1000

/**
 * Rules for a friendly challenge.
 *
 * Blocks what makes no sporting sense (different sport or category,
 * challenging yourself), what makes no sense in time (a date in the past) and
 * what would create duplicates (an identical pending challenge, or a match
 * already scheduled at the same time for either team).
 */
export function validateChallenge(
  draft: ChallengeDraft,
  context: ChallengeContext,
): ValidationResult {
  const errors: string[] = []
  const { challenger, challenged } = draft

  if (challenger.id === challenged.id) {
    errors.push('A team cannot challenge itself.')
  }

  if (challenger.sport !== challenged.sport) {
    errors.push(
      `Different sports: ${sportLabel(challenger.sport)} does not face ${sportLabel(challenged.sport)}.`,
    )
  }

  if (challenger.category !== challenged.category) {
    errors.push(
      `Incompatible categories: ${categoryLabel(challenger.category)} against ${categoryLabel(challenged.category)}.`,
    )
  }

  const when = new Date(draft.date).getTime()
  if (!draft.date || Number.isNaN(when)) {
    errors.push('Enter the date and time for the friendly.')
  } else if (when <= new Date(context.now).getTime()) {
    errors.push('The friendly must be scheduled in the future.')
  }

  const alreadyPending = context.challenges.some(
    (challenge) =>
      challenge.status === 'pending' &&
      ((challenge.challengerId === challenger.id && challenge.challengedId === challenged.id) ||
        (challenge.challengerId === challenged.id && challenge.challengedId === challenger.id)),
  )
  if (alreadyPending) {
    errors.push('There is already a pending challenge between these two teams.')
  }

  if (!Number.isNaN(when)) {
    const clash = context.matches.find(
      (match) =>
        match.status !== 'finished' &&
        (match.homeId === challenger.id ||
          match.awayId === challenger.id ||
          match.homeId === challenged.id ||
          match.awayId === challenged.id) &&
        Math.abs(new Date(match.date).getTime() - when) < ONE_HOUR,
    )
    if (clash) {
      errors.push('One of the teams already has a match scheduled at that time.')
    }
  }

  return { ok: errors.length === 0, errors }
}

export type ChallengeBox = 'received' | 'sent' | 'history'

/**
 * Splits the challenges of a set of teams into the three boxes.
 * Pending ones go to received/sent; everything else is history.
 */
export function groupChallenges(
  challenges: Challenge[],
  teamIds: string[],
): Record<ChallengeBox, Challenge[]> {
  const mine = new Set(teamIds)
  const boxes: Record<ChallengeBox, Challenge[]> = { received: [], sent: [], history: [] }

  for (const challenge of challenges) {
    const iAmChallenged = mine.has(challenge.challengedId)
    const iAmChallenger = mine.has(challenge.challengerId)
    if (!iAmChallenged && !iAmChallenger) continue

    if (challenge.status === 'pending') {
      if (iAmChallenged) boxes.received.push(challenge)
      else boxes.sent.push(challenge)
    } else {
      boxes.history.push(challenge)
    }
  }

  const newestFirst = (a: Challenge, b: Challenge) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()

  boxes.received.sort(newestFirst)
  boxes.sent.sort(newestFirst)
  boxes.history.sort(newestFirst)
  return boxes
}

/** How many challenges await the manager's answer (navbar badge). */
export function countPending(challenges: Challenge[], teamIds: string[]): number {
  return groupChallenges(challenges, teamIds).received.length
}
