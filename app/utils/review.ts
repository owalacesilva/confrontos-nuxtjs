import type { Match, Review, Team } from '~/types'
import { countsForStats, involves } from './standings'

export interface ReviewSummary {
  total: number
  /** Average from 1 to 5 with one decimal; `null` when there are no reviews. */
  average: number | null
  /** Count per rating, from 1 to 5. */
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
}

export function summarizeReviews(reviews: Review[]): ReviewSummary {
  const distribution: ReviewSummary['distribution'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const review of reviews) {
    const rating = Math.min(5, Math.max(1, Math.round(review.rating))) as 1 | 2 | 3 | 4 | 5
    distribution[rating] += 1
  }

  if (reviews.length === 0) return { total: 0, average: null, distribution }

  const sum = reviews.reduce((total, review) => total + review.rating, 0)
  return {
    total: reviews.length,
    average: Math.round((sum / reviews.length) * 10) / 10,
    distribution,
  }
}

export interface ReviewEligibility {
  allowed: boolean
  /** Reason for the block, to show the user. */
  reason?: string
  /** Match that grants the right to review. */
  matchId?: string
  /** The author's team that played that match. */
  authorTeamId?: string
}

export interface EligibilityContext {
  /** Team that would be reviewed. */
  team: Team
  authorManagerId: string | null
  /** The author's teams (they may have several). */
  authorTeams: Team[]
  matches: Match[]
  reviews: Review[]
}

/**
 * Only someone who has already faced the team can review it, and only once per
 * match. Nobody reviews their own team.
 */
export function canReview(context: EligibilityContext): ReviewEligibility {
  const { team, authorManagerId, authorTeams, matches, reviews } = context

  if (!authorManagerId) {
    return { allowed: false, reason: 'Sign in to review a team.' }
  }

  if (team.managerId === authorManagerId) {
    return { allowed: false, reason: 'You cannot review your own team.' }
  }

  const myTeams = authorTeams.filter((candidate) => candidate.sport === team.sport)
  if (myTeams.length === 0) {
    return {
      allowed: false,
      reason: 'You have no team in this sport, so you could not have faced this club.',
    }
  }

  const alreadyReviewed = new Set(
    reviews
      .filter((review) => review.teamId === team.id && review.authorManagerId === authorManagerId)
      .map((review) => review.matchId),
  )

  const contested = matches
    .filter(
      (match) =>
        countsForStats(match) &&
        involves(match, team.id) &&
        myTeams.some((mine) => involves(match, mine.id)),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  if (contested.length === 0) {
    return { allowed: false, reason: 'You can only review a team after facing it.' }
  }

  const available = contested.find((match) => !alreadyReviewed.has(match.id))
  if (!available) {
    return {
      allowed: false,
      reason: 'You have already reviewed this team for every match you played.',
    }
  }

  const authorTeam = myTeams.find((mine) => involves(available, mine.id))!
  return { allowed: true, matchId: available.id, authorTeamId: authorTeam.id }
}
