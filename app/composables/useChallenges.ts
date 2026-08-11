import { delay, nextId } from '~/data/db'
import { countPending, groupChallenges, validateChallenge } from '~/utils/challenge'
import type { Challenge, Match, Team } from '~/types'

export interface ChallengeSubmission {
  challenger: Team
  challenged: Team
  date: string
  venueId: string | null
  message: string
}

export function useChallenges() {
  const db = useDatabase()
  const { myTeams, findTeam } = useTeams()

  const challenges = computed<Challenge[]>(() => db.value.challenges)

  const boxes = computed(() =>
    groupChallenges(
      challenges.value,
      myTeams.value.map((team) => team.id),
    ),
  )

  const pendingCount = computed(() =>
    countPending(
      challenges.value,
      myTeams.value.map((team) => team.id),
    ),
  )

  function challengesOfTeam(teamId: string): Challenge[] {
    return challenges.value.filter(
      (challenge) => challenge.challengerId === teamId || challenge.challengedId === teamId,
    )
  }

  async function sendChallenge(
    submission: ChallengeSubmission,
  ): Promise<{ ok: boolean; errors: string[] }> {
    const validation = validateChallenge(submission, {
      matches: db.value.matches,
      challenges: db.value.challenges,
      now: now(),
    })
    if (!validation.ok) return { ok: false, errors: validation.errors }

    await delay()
    db.value.challenges.push({
      id: nextId('ch', db.value.challenges),
      challengerId: submission.challenger.id,
      challengedId: submission.challenged.id,
      date: submission.date,
      venueId: submission.venueId,
      message: submission.message.trim(),
      status: 'pending',
      reason: null,
      createdAt: now(),
      matchId: null,
    })
    return { ok: true, errors: [] }
  }

  /** Accepting creates the friendly on both teams' schedules. */
  async function acceptChallenge(id: string): Promise<Match | null> {
    const challenge = db.value.challenges.find((candidate) => candidate.id === id)
    if (!challenge || challenge.status !== 'pending') return null

    const challenger = findTeam(challenge.challengerId)
    const challenged = findTeam(challenge.challengedId)
    if (!challenger || !challenged) return null

    await delay()
    const playsAtChallengedVenue = challenge.venueId === challenged.venueId
    const match: Match = {
      id: nextId('mt-fr', db.value.matches),
      sport: challenged.sport,
      kind: 'friendly',
      competitionId: null,
      round: null,
      // Whoever received the challenge decides the ground; the agreed venue wins.
      homeId: playsAtChallengedVenue ? challenged.id : challenger.id,
      awayId: playsAtChallengedVenue ? challenger.id : challenged.id,
      date: challenge.date,
      venueId: challenge.venueId,
      status: 'scheduled',
      score: null,
    }
    db.value.matches.push(match)
    challenge.status = 'accepted'
    challenge.matchId = match.id
    return match
  }

  async function declineChallenge(id: string, reason = ''): Promise<void> {
    await delay()
    const challenge = db.value.challenges.find((candidate) => candidate.id === id)
    if (!challenge || challenge.status !== 'pending') return
    challenge.status = 'declined'
    challenge.reason = reason.trim() || null
  }

  async function cancelChallenge(id: string): Promise<void> {
    await delay()
    const challenge = db.value.challenges.find((candidate) => candidate.id === id)
    if (!challenge || challenge.status !== 'pending') return
    challenge.status = 'canceled'
  }

  /**
   * Counterproposal: changes date/venue and hands the decision back to the
   * other side — whoever proposed becomes the one who answers.
   */
  async function counterChallenge(
    id: string,
    proposal: { date: string; venueId: string | null; message?: string },
  ): Promise<{ ok: boolean; errors: string[] }> {
    const challenge = db.value.challenges.find((candidate) => candidate.id === id)
    if (!challenge || challenge.status !== 'pending') {
      return { ok: false, errors: ['This challenge is no longer pending.'] }
    }

    const challenger = findTeam(challenge.challengerId)
    const challenged = findTeam(challenge.challengedId)
    if (!challenger || !challenged) return { ok: false, errors: ['Team not found.'] }

    const validation = validateChallenge(
      {
        challenger: challenged,
        challenged: challenger,
        date: proposal.date,
        venueId: proposal.venueId,
        message: proposal.message ?? '',
      },
      {
        matches: db.value.matches,
        // The challenge itself does not count as a duplicate of its counterproposal.
        challenges: db.value.challenges.filter((candidate) => candidate.id !== id),
        now: now(),
      },
    )
    if (!validation.ok) return { ok: false, errors: validation.errors }

    await delay()
    challenge.challengerId = challenged.id
    challenge.challengedId = challenger.id
    challenge.date = proposal.date
    challenge.venueId = proposal.venueId
    challenge.message = (proposal.message ?? '').trim() || challenge.message
    challenge.createdAt = now()
    return { ok: true, errors: [] }
  }

  return {
    challenges,
    boxes,
    pendingCount,
    challengesOfTeam,
    sendChallenge,
    acceptChallenge,
    declineChallenge,
    cancelChallenge,
    counterChallenge,
  }
}
