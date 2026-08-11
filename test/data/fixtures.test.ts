/**
 * The fixtures are the application's "database": if they are inconsistent, the
 * screens lie. This suite locks down referential integrity and the score rules
 * of each sport.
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
  simulatedScore,
} from '~/data/fixtures'
import { rulesFor } from '~/data/rules'
import { initialDatabase } from '~/data/db'

function uniqueIds(items: { id: string }[]): boolean {
  return new Set(items.map((item) => item.id)).size === items.length
}

describe('collection integrity', () => {
  it('repeats no id in any collection', () => {
    expect(uniqueIds(MANAGERS)).toBe(true)
    expect(uniqueIds(TEAMS)).toBe(true)
    expect(uniqueIds(VENUES)).toBe(true)
    expect(uniqueIds(MATCHES)).toBe(true)
    expect(uniqueIds(CHALLENGES)).toBe(true)
    expect(uniqueIds(REVIEWS)).toBe(true)
    expect(uniqueIds([...ATHLETES, ...FREE_AGENTS])).toBe(true)
  })

  it('covers the three sports and at least three cities', () => {
    expect(new Set(TEAMS.map((team) => team.sport))).toEqual(
      new Set(['soccer', 'volleyball', 'basketball']),
    )
    expect(new Set(TEAMS.map((team) => team.region.city)).size).toBeGreaterThanOrEqual(3)
    expect(TEAMS.length).toBeGreaterThanOrEqual(12)
  })

  it('has a multi-team manager with clubs in different sports', () => {
    const walaceTeams = TEAMS.filter((team) => team.managerId === 'm-01')

    expect(walaceTeams.length).toBeGreaterThanOrEqual(3)
    expect(new Set(walaceTeams.map((team) => team.sport)).size).toBe(3)
  })

  it('has a manager with no team at all, for the empty dashboard state', () => {
    const withoutTeams = MANAGERS.filter(
      (manager) => !TEAMS.some((team) => team.managerId === manager.id),
    )

    expect(withoutTeams.length).toBeGreaterThanOrEqual(1)
  })

  it('has a team without coordinates, for the no-geolocation path', () => {
    expect(TEAMS.some((team) => team.region.lat === undefined)).toBe(true)
  })

  it('points teams at existing managers and venues', () => {
    const managers = new Set(MANAGERS.map((manager) => manager.id))
    const venues = new Set(VENUES.map((venue) => venue.id))

    for (const team of TEAMS) {
      expect(managers.has(team.managerId)).toBe(true)
      if (team.venueId !== null) expect(venues.has(team.venueId)).toBe(true)
    }
  })
})

describe('rosters', () => {
  const byId = new Map(TEAMS.map((team) => [team.id, team]))

  it('assigns every athlete to an existing team or leaves them a free agent', () => {
    for (const athlete of [...ATHLETES, ...FREE_AGENTS]) {
      if (athlete.teamId !== null) expect(byId.has(athlete.teamId)).toBe(true)
    }
  })

  it('respects the positions and roster limits of each sport', () => {
    for (const team of TEAMS) {
      const roster = ATHLETES.filter((athlete) => athlete.teamId === team.id)
      const rules = rulesFor(team.sport)

      expect(roster.length).toBeGreaterThanOrEqual(rules.roster.min)
      expect(roster.length).toBeLessThanOrEqual(rules.roster.max)
      for (const athlete of roster) {
        expect(rules.positions).toContain(athlete.position)
      }
    }
  })

  it('repeats no number within the same roster', () => {
    for (const team of TEAMS) {
      const numbers = ATHLETES.filter((athlete) => athlete.teamId === team.id).map(
        (athlete) => athlete.number,
      )

      expect(new Set(numbers).size).toBe(numbers.length)
    }
  })

  it('keeps free agents available for every sport', () => {
    for (const sport of ['soccer', 'volleyball', 'basketball'] as const) {
      const positions = new Set(rulesFor(sport).positions)
      expect(FREE_AGENTS.some((athlete) => positions.has(athlete.position))).toBe(true)
    }
  })
})

describe('matches', () => {
  const byId = new Map(TEAMS.map((team) => [team.id, team]))

  it('never puts a team against itself and always uses existing teams', () => {
    for (const match of MATCHES) {
      expect(match.homeId).not.toBe(match.awayId)
      expect(byId.has(match.homeId)).toBe(true)
      expect(byId.has(match.awayId)).toBe(true)
    }
  })

  it('only pairs teams from the same sport as the match', () => {
    for (const match of MATCHES) {
      expect(byId.get(match.homeId)!.sport).toBe(match.sport)
      expect(byId.get(match.awayId)!.sport).toBe(match.sport)
    }
  })

  it('leaves scheduled matches without a score and finished ones with a score', () => {
    for (const match of MATCHES) {
      if (match.status === 'scheduled') expect(match.score).toBeNull()
      if (match.status === 'finished') expect(match.score).not.toBeNull()
    }
  })

  it('never draws in volleyball or basketball, and always closes volleyball at 3 sets', () => {
    for (const match of MATCHES) {
      if (match.status !== 'finished' || !match.score) continue
      const { home, away } = match.score

      if (match.sport === 'volleyball') {
        expect(home).not.toBe(away)
        expect(Math.max(home, away)).toBe(3)
        expect(Math.min(home, away)).toBeLessThanOrEqual(2)
      }
      if (match.sport === 'basketball') {
        expect(home).not.toBe(away)
      }
    }
  })

  it('references an existing competition on every official match', () => {
    const competitions = new Set(COMPETITIONS.map((competition) => competition.id))

    for (const match of MATCHES) {
      if (match.kind === 'official') {
        expect(competitions.has(match.competitionId!)).toBe(true)
        expect(match.round).toBeGreaterThanOrEqual(1)
      } else {
        expect(match.competitionId).toBeNull()
        expect(match.round).toBeNull()
      }
    }
  })

  it('has a live match so the round screen can exercise live scoring', () => {
    expect(MATCHES.some((match) => match.status === 'live')).toBe(true)
  })
})

describe('competitions', () => {
  it('builds a full home-and-away schedule, one fixture per team each round', () => {
    for (const competition of COMPETITIONS) {
      const n = competition.teamIds.length
      expect(competition.totalRounds).toBe(2 * (n - 1))
      expect(competition.currentRound).toBeLessThanOrEqual(competition.totalRounds)

      for (let round = 1; round <= competition.totalRounds; round++) {
        const fixtures = MATCHES.filter(
          (match) => match.competitionId === competition.id && match.round === round,
        )
        expect(fixtures).toHaveLength(n / 2)

        const involved = fixtures.flatMap((match) => [match.homeId, match.awayId])
        expect(new Set(involved).size).toBe(n)
      }
    }
  })

  it('makes every pair meet twice, with the ground swapped', () => {
    for (const competition of COMPETITIONS) {
      const fixtures = MATCHES.filter((match) => match.competitionId === competition.id)
      const pairings: Map<string, string[]> = new Map()

      for (const match of fixtures) {
        const key = [match.homeId, match.awayId].sort().join('|')
        pairings.set(key, [...(pairings.get(key) ?? []), match.homeId])
      }

      for (const [, hosts] of pairings) {
        expect(hosts).toHaveLength(2)
        expect(new Set(hosts).size).toBe(2)
      }
    }
  })

  it('finishes every round before the current one', () => {
    for (const competition of COMPETITIONS) {
      const earlier = MATCHES.filter(
        (match) =>
          match.competitionId === competition.id && (match.round ?? 0) < competition.currentRound,
      )

      expect(earlier.every((match) => match.status === 'finished')).toBe(true)
    }
  })
})

describe('challenges and reviews', () => {
  const byId = new Map(TEAMS.map((team) => [team.id, team]))
  const matchById = new Map(MATCHES.map((match) => [match.id, match]))

  it('references existing teams from the same sport', () => {
    for (const challenge of CHALLENGES) {
      const challenger = byId.get(challenge.challengerId)
      const challenged = byId.get(challenge.challengedId)

      expect(challenger).toBeDefined()
      expect(challenged).toBeDefined()
      expect(challenger!.sport).toBe(challenged!.sport)
    }
  })

  it('points an accepted challenge at an existing friendly', () => {
    for (const challenge of CHALLENGES.filter((entry) => entry.status === 'accepted')) {
      const match = matchById.get(challenge.matchId!)

      expect(match).toBeDefined()
      expect(match!.kind).toBe('friendly')
    }
  })

  it('has a pending received challenge, for the pending badge', () => {
    const receivedByWalace = CHALLENGES.filter(
      (challenge) =>
        challenge.status === 'pending' && byId.get(challenge.challengedId)?.managerId === 'm-01',
    )

    expect(receivedByWalace.length).toBeGreaterThan(0)
  })

  it('always grounds a review in a finished match between the two teams', () => {
    expect(REVIEWS.length).toBeGreaterThan(0)

    for (const review of REVIEWS) {
      const match = matchById.get(review.matchId)

      expect(match).toBeDefined()
      expect(match!.status).toBe('finished')
      expect([match!.homeId, match!.awayId]).toContain(review.teamId)
      expect([match!.homeId, match!.awayId]).toContain(review.authorTeamId)
      expect(review.rating).toBeGreaterThanOrEqual(1)
      expect(review.rating).toBeLessThanOrEqual(5)
    }
  })

  it('lets nobody review their own team', () => {
    for (const review of REVIEWS) {
      expect(byId.get(review.teamId)!.managerId).not.toBe(review.authorManagerId)
      expect(byId.get(review.authorTeamId)!.managerId).toBe(review.authorManagerId)
    }
  })
})

describe('determinism', () => {
  it('always returns the same simulated score for the same seed', () => {
    expect(simulatedScore('soccer', 'mt-x')).toEqual(simulatedScore('soccer', 'mt-x'))
    expect(simulatedScore('volleyball', 'mt-x')).toEqual(simulatedScore('volleyball', 'mt-x'))
  })

  it('gives initialDatabase independent copies of the fixtures', () => {
    const a = initialDatabase()
    const b = initialDatabase()

    a.teams[0]!.name = 'Changed'

    expect(b.teams[0]!.name).not.toBe('Changed')
    expect(TEAMS[0]!.name).not.toBe('Changed')
  })
})
