import { canReview, summarizeReviews } from '~/utils/review'
import type { Match, Review, Sport, Team } from '~/types'

function team(id: string, managerId: string, sport: Sport = 'soccer'): Team {
  return {
    id,
    name: id,
    crestUrl: null,
    colors: { primary: '#000000', secondary: '#ffffff' },
    foundedOn: '2020-01-01',
    managerId,
    sport,
    gender: 'male',
    category: 'adult',
    style: 'competitive',
    region: { neighborhood: 'Downtown', city: 'São Paulo', state: 'SP' },
    venueId: null,
  }
}

function match(id: string, homeId: string, awayId: string, finished = true): Match {
  return {
    id,
    sport: 'soccer',
    kind: 'friendly',
    competitionId: null,
    round: null,
    homeId,
    awayId,
    date: '2026-07-01T15:00:00-03:00',
    venueId: null,
    status: finished ? 'finished' : 'scheduled',
    score: finished ? { home: 1, away: 0 } : null,
  }
}

function review(id: string, teamId: string, authorManagerId: string, matchId: string, rating = 5): Review {
  return {
    id,
    teamId,
    authorManagerId,
    authorTeamId: 'mine',
    matchId,
    rating,
    comment: '',
    createdAt: '2026-07-02T10:00:00-03:00',
    flagged: false,
  }
}

const reviewed = team('reviewed', 'm-owner')
const mine = team('mine', 'm-author')

describe('summarizeReviews', () => {
  it('returns a null average with no reviews, not zero', () => {
    const summary = summarizeReviews([])

    expect(summary.total).toBe(0)
    expect(summary.average).toBeNull()
    expect(summary.distribution).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })
  })

  it('computes the average with one decimal and distributes per rating', () => {
    const summary = summarizeReviews([
      review('rv-1', 'reviewed', 'm-1', 'mt-1', 5),
      review('rv-2', 'reviewed', 'm-2', 'mt-2', 4),
      review('rv-3', 'reviewed', 'm-3', 'mt-3', 3),
    ])

    expect(summary.total).toBe(3)
    expect(summary.average).toBe(4)
    expect(summary.distribution[5]).toBe(1)
    expect(summary.distribution[3]).toBe(1)
  })

  it('rounds the average to one decimal place', () => {
    const summary = summarizeReviews([
      review('rv-1', 'reviewed', 'm-1', 'mt-1', 5),
      review('rv-2', 'reviewed', 'm-2', 'mt-2', 4),
      review('rv-3', 'reviewed', 'm-3', 'mt-3', 4),
    ])

    expect(summary.average).toBe(4.3)
  })
})

describe('canReview', () => {
  const base = {
    team: reviewed,
    authorManagerId: 'm-author',
    authorTeams: [mine],
    matches: [match('mt-1', 'mine', 'reviewed')],
    reviews: [] as Review[],
  }

  it('allows someone who faced the team and has not reviewed that match yet', () => {
    const result = canReview(base)

    expect(result.allowed).toBe(true)
    expect(result.matchId).toBe('mt-1')
    expect(result.authorTeamId).toBe('mine')
  })

  it('blocks someone who never faced the team', () => {
    const result = canReview({ ...base, matches: [] })

    expect(result.allowed).toBe(false)
    expect(result.reason).toContain('after facing it')
  })

  it('ignores a match that has not finished', () => {
    const result = canReview({ ...base, matches: [match('mt-1', 'mine', 'reviewed', false)] })

    expect(result.allowed).toBe(false)
  })

  it('blocks a second review for the same match', () => {
    const result = canReview({
      ...base,
      reviews: [review('rv-1', 'reviewed', 'm-author', 'mt-1')],
    })

    expect(result.allowed).toBe(false)
    expect(result.reason).toContain('already reviewed')
  })

  it('allows again when a second unreviewed match exists', () => {
    const result = canReview({
      ...base,
      matches: [match('mt-1', 'mine', 'reviewed'), match('mt-2', 'reviewed', 'mine')],
      reviews: [review('rv-1', 'reviewed', 'm-author', 'mt-1')],
    })

    expect(result.allowed).toBe(true)
    expect(result.matchId).toBe('mt-2')
  })

  it('stops a manager from reviewing their own team', () => {
    const result = canReview({ ...base, team: team('my-other', 'm-author') })

    expect(result.allowed).toBe(false)
    expect(result.reason).toContain('your own team')
  })

  it('requires a session', () => {
    const result = canReview({ ...base, authorManagerId: null })

    expect(result.allowed).toBe(false)
    expect(result.reason).toContain('Sign in')
  })

  it('requires a team in the same sport', () => {
    const result = canReview({ ...base, authorTeams: [team('my-volley', 'm-author', 'volleyball')] })

    expect(result.allowed).toBe(false)
    expect(result.reason).toContain('sport')
  })
})
