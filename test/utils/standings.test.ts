import {
  buildStandings,
  outcomeFor,
  rankingPosition,
  scoreFor,
  teamStats,
} from '~/utils/standings'
import type { Match, Sport, Team } from '~/types'

function team(id: string, sport: Sport = 'soccer', name = id): Team {
  return {
    id,
    name,
    crestUrl: null,
    colors: { primary: '#000000', secondary: '#ffffff' },
    foundedOn: '2020-01-01',
    managerId: 'm-01',
    sport,
    gender: 'male',
    category: 'adult',
    style: 'competitive',
    region: { neighborhood: 'Downtown', city: 'São Paulo', state: 'SP' },
    venueId: null,
  }
}

function match(
  id: string,
  homeId: string,
  awayId: string,
  score: [number, number] | null,
  extras: Partial<Match> = {},
): Match {
  return {
    id,
    sport: 'soccer',
    kind: 'official',
    competitionId: 'cp-01',
    round: 1,
    homeId,
    awayId,
    date: '2026-07-01T15:00:00-03:00',
    venueId: null,
    status: score ? 'finished' : 'scheduled',
    score: score ? { home: score[0], away: score[1] } : null,
    ...extras,
  }
}

describe('scoreFor and outcomeFor', () => {
  const fixture = match('mt-1', 'a', 'b', [2, 1])

  it('flips scored and conceded according to the ground', () => {
    expect(scoreFor(fixture, 'a')).toEqual({ scored: 2, conceded: 1, atHome: true })
    expect(scoreFor(fixture, 'b')).toEqual({ scored: 1, conceded: 2, atHome: false })
  })

  it('returns null for a team that did not play', () => {
    expect(scoreFor(fixture, 'c')).toBeNull()
    expect(outcomeFor(fixture, 'c')).toBeNull()
  })

  it('classifies win, loss and draw', () => {
    expect(outcomeFor(fixture, 'a')).toBe('W')
    expect(outcomeFor(fixture, 'b')).toBe('L')
    expect(outcomeFor(match('mt-2', 'a', 'b', [1, 1]), 'a')).toBe('D')
  })
})

describe('teamStats', () => {
  it('zeroes everything for a team with no finished matches, with no division by zero', () => {
    const stats = teamStats(team('a'), [match('mt-1', 'a', 'b', null)])

    expect(stats.played).toBe(0)
    expect(stats.pointsPercentage).toBe(0)
    expect(stats.form).toEqual([])
    expect(stats.biggestWins).toEqual([])
    expect(stats.worstLosses).toEqual([])
  })

  it('counts a single match at 100% of the available points', () => {
    const stats = teamStats(team('a'), [match('mt-1', 'a', 'b', [3, 0])])

    expect(stats.played).toBe(1)
    expect(stats.wins).toBe(1)
    expect(stats.difference).toBe(3)
    expect(stats.pointsPercentage).toBe(100)
    expect(stats.form).toEqual(['W'])
  })

  it('sorts biggest wins by difference and worst losses by the worst difference', () => {
    const stats = teamStats(team('a'), [
      match('mt-1', 'a', 'b', [2, 1], { date: '2026-06-01T15:00:00-03:00' }),
      match('mt-2', 'a', 'c', [5, 0], { date: '2026-06-08T15:00:00-03:00' }),
      match('mt-3', 'd', 'a', [4, 0], { date: '2026-06-15T15:00:00-03:00' }),
      match('mt-4', 'e', 'a', [1, 0], { date: '2026-06-22T15:00:00-03:00' }),
    ])

    expect(stats.biggestWins.map((entry) => entry.matchId)).toEqual(['mt-2', 'mt-1'])
    expect(stats.worstLosses.map((entry) => entry.matchId)).toEqual(['mt-3', 'mt-4'])
    expect(stats.biggestWins[0]!.opponentId).toBe('c')
  })

  it('limits recent form to the five latest matches, newest first', () => {
    const fixtures = Array.from({ length: 7 }, (_, i) =>
      match(`mt-${i}`, 'a', 'b', [i % 2 === 0 ? 1 : 0, i % 2 === 0 ? 0 : 1], {
        date: `2026-06-0${i + 1}T15:00:00-03:00`,
      }),
    )
    const stats = teamStats(team('a'), fixtures)

    expect(stats.form).toHaveLength(5)
    // mt-6 is the most recent and has an even index → win.
    expect(stats.form[0]).toBe('W')
  })

  it('applies basketball scoring (2 for a win, 1 for a loss)', () => {
    const stats = teamStats(team('a', 'basketball'), [
      { ...match('mt-1', 'a', 'b', [90, 80]), sport: 'basketball' },
      { ...match('mt-2', 'a', 'b', [70, 88]), sport: 'basketball' },
    ])

    // 2 + 1 = 3 points out of 4 available.
    expect(stats.pointsPercentage).toBe(75)
  })
})

describe('buildStandings', () => {
  it('orders by points and counts draws in soccer', () => {
    const teams = [team('a'), team('b'), team('c')]
    const fixtures = [
      match('mt-1', 'a', 'b', [1, 0]),
      match('mt-2', 'b', 'c', [2, 2]),
      match('mt-3', 'c', 'a', [0, 0]),
    ]

    const table = buildStandings(teams, fixtures)

    // a: W + D = 4 pts · c: two draws = 2 pts · b: D + L = 1 pt
    expect(table.map((row) => row.teamId)).toEqual(['a', 'c', 'b'])
    expect(table[0]).toMatchObject({ position: 1, points: 4, wins: 1, draws: 1 })
    expect(table[1]).toMatchObject({ position: 2, points: 2, draws: 2 })
    expect(table[2]).toMatchObject({ position: 3, points: 1, draws: 1, losses: 1 })
  })

  it('breaks ties by wins, then difference, then scored, then by name', () => {
    const teams = [team('z', 'soccer', 'Zebra'), team('a', 'soccer', 'Antelope')]
    // Same points, same wins, same difference and same goals: the name decides.
    const fixtures = [match('mt-1', 'z', 'x', [2, 1]), match('mt-2', 'a', 'y', [2, 1])]

    const table = buildStandings(teams, fixtures)

    expect(table.map((row) => row.teamId)).toEqual(['a', 'z'])
  })

  it('returns an empty list with no teams', () => {
    expect(buildStandings([], [])).toEqual([])
  })

  it('never records draws for volleyball, which has no draw', () => {
    const teams = [team('a', 'volleyball'), team('b', 'volleyball')]
    const fixtures = [
      { ...match('mt-1', 'a', 'b', [3, 1]), sport: 'volleyball' as Sport },
      { ...match('mt-2', 'b', 'a', [3, 2]), sport: 'volleyball' as Sport },
    ]

    const table = buildStandings(teams, fixtures)

    expect(table.every((row) => row.draws === 0)).toBe(true)
    expect(table.map((row) => row.points)).toEqual([3, 3])
  })
})

describe('rankingPosition', () => {
  const soccerA = team('sa', 'soccer', 'Soccer A')
  const soccerB = team('sb', 'soccer', 'Soccer B')
  const volleyA = team('va', 'volleyball', 'Volley A')

  const fixtures: Match[] = [
    match('mt-1', 'sa', 'sb', [3, 0]),
    { ...match('mt-2', 'va', 'sb', [3, 0]), sport: 'volleyball' },
  ]

  it('ranks only within the sport', () => {
    const ranking = rankingPosition(soccerA, [soccerA, soccerB, volleyA], fixtures)

    expect(ranking.total).toBe(2)
    expect(ranking.position).toBe(1)
  })

  it('leaves out teams with no finished match', () => {
    const noMatches = team('sc', 'soccer', 'Soccer C')
    const ranking = rankingPosition(noMatches, [soccerA, soccerB, noMatches], fixtures)

    expect(ranking.position).toBeNull()
    expect(ranking.total).toBe(2)
  })
})
