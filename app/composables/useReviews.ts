import { delay, nextId } from '~/data/db'
import { canReview, summarizeReviews, type ReviewEligibility } from '~/utils/review'
import type { Review, Team } from '~/types'

export type ReviewOrder = 'recent' | 'best'

export function useReviews() {
  const db = useDatabase()
  const { manager } = useAuth()
  const { myTeams } = useTeams()

  function reviewsOfTeam(teamId: string, order: ReviewOrder = 'recent'): Review[] {
    const list = db.value.reviews.filter((review) => review.teamId === teamId)
    return list.sort((a, b) =>
      order === 'best'
        ? b.rating - a.rating || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }

  function summaryOfTeam(teamId: string) {
    return summarizeReviews(reviewsOfTeam(teamId))
  }

  function eligibilityFor(team: Team): ReviewEligibility {
    return canReview({
      team,
      authorManagerId: manager.value?.id ?? null,
      authorTeams: myTeams.value,
      matches: db.value.matches,
      reviews: db.value.reviews,
    })
  }

  async function submitReview(
    team: Team,
    rating: number,
    comment: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const eligibility = eligibilityFor(team)
    if (!eligibility.allowed) return { ok: false, error: eligibility.reason }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return { ok: false, error: 'Pick a rating from 1 to 5.' }
    }

    await delay()
    db.value.reviews.push({
      id: nextId('rv', db.value.reviews),
      teamId: team.id,
      authorManagerId: manager.value!.id,
      authorTeamId: eligibility.authorTeamId!,
      matchId: eligibility.matchId!,
      rating: Math.round(rating),
      comment: comment.trim(),
      createdAt: now(),
      flagged: false,
    })
    return { ok: true }
  }

  async function flagReview(reviewId: string): Promise<void> {
    await delay()
    const review = db.value.reviews.find((candidate) => candidate.id === reviewId)
    if (review) review.flagged = true
  }

  return { reviewsOfTeam, summaryOfTeam, eligibilityFor, submitReview, flagReview }
}
