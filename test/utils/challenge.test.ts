import { countPending, groupChallenges, validateChallenge } from '~/utils/challenge'
import type { Category, Challenge, Match, Sport, Team } from '~/types'

const NOW = '2026-08-11T12:00:00-03:00'

function team(id: string, sport: Sport = 'soccer', category: Category = 'adult'): Team {
  return {
    id,
    name: id,
    crestUrl: null,
    colors: { primary: '#000000', secondary: '#ffffff' },
    foundedOn: '2020-01-01',
    managerId: 'm-01',
    sport,
    gender: 'male',
    category,
    style: 'competitive',
    region: { neighborhood: 'Downtown', city: 'São Paulo', state: 'SP' },
    venueId: null,
  }
}

function challenge(
  id: string,
  challengerId: string,
  challengedId: string,
  status: Challenge['status'],
): Challenge {
  return {
    id,
    challengerId,
    challengedId,
    date: '2026-09-01T15:00:00-03:00',
    venueId: null,
    message: '',
    status,
    reason: null,
    createdAt: '2026-08-01T10:00:00-03:00',
    matchId: null,
  }
}

const home = team('home')
const away = team('away')
const emptyContext = { matches: [], challenges: [], now: NOW }

const baseDraft = {
  challenger: home,
  challenged: away,
  date: '2026-09-01T15:00:00-03:00',
  venueId: null,
  message: 'Up for it?',
}

describe('validateChallenge', () => {
  it('accepts a compatible challenge with a future date', () => {
    expect(validateChallenge(baseDraft, emptyContext)).toEqual({ ok: true, errors: [] })
  })

  it('blocks different sports with an explicit message', () => {
    const result = validateChallenge(
      { ...baseDraft, challenged: team('volley', 'volleyball') },
      emptyContext,
    )

    expect(result.ok).toBe(false)
    expect(result.errors.join(' ')).toContain('Soccer')
    expect(result.errors.join(' ')).toContain('Volleyball')
  })

  it('blocks incompatible categories', () => {
    const result = validateChallenge(
      { ...baseDraft, challenged: team('youth', 'soccer', 'u17') },
      emptyContext,
    )

    expect(result.ok).toBe(false)
    expect(result.errors.some((error) => error.includes('Incompatible categories'))).toBe(true)
  })

  it('blocks challenging your own team', () => {
    const result = validateChallenge({ ...baseDraft, challenged: home }, emptyContext)

    expect(result.errors).toContain('A team cannot challenge itself.')
  })

  it('rejects a date in the past', () => {
    const result = validateChallenge({ ...baseDraft, date: '2026-08-01T15:00:00-03:00' }, emptyContext)

    expect(result.ok).toBe(false)
    expect(result.errors).toContain('The friendly must be scheduled in the future.')
  })

  it('requires a valid date', () => {
    expect(validateChallenge({ ...baseDraft, date: '' }, emptyContext).errors).toContain(
      'Enter the date and time for the friendly.',
    )
  })

  it('prevents duplicates when a pending challenge exists in either direction', () => {
    const pending = challenge('ch-01', away.id, home.id, 'pending')
    const result = validateChallenge(baseDraft, { ...emptyContext, challenges: [pending] })

    expect(result.ok).toBe(false)
    expect(result.errors).toContain('There is already a pending challenge between these two teams.')
  })

  it('does not let an already declined challenge block a new one', () => {
    const declined = challenge('ch-01', away.id, home.id, 'declined')

    expect(validateChallenge(baseDraft, { ...emptyContext, challenges: [declined] }).ok).toBe(true)
  })

  it('prevents a clash with a match already scheduled', () => {
    const scheduled: Match = {
      id: 'mt-01',
      sport: 'soccer',
      kind: 'official',
      competitionId: 'cp-01',
      round: 3,
      homeId: home.id,
      awayId: 'third-party',
      date: '2026-09-01T15:30:00-03:00',
      venueId: null,
      status: 'scheduled',
      score: null,
    }

    const result = validateChallenge(baseDraft, { ...emptyContext, matches: [scheduled] })

    expect(result.ok).toBe(false)
    expect(result.errors).toContain('One of the teams already has a match scheduled at that time.')
  })

  it('does not treat a finished match at the same time as a clash', () => {
    const finished: Match = {
      id: 'mt-01',
      sport: 'soccer',
      kind: 'official',
      competitionId: 'cp-01',
      round: 3,
      homeId: home.id,
      awayId: 'third-party',
      date: '2026-09-01T15:00:00-03:00',
      venueId: null,
      status: 'finished',
      score: { home: 1, away: 0 },
    }

    expect(validateChallenge(baseDraft, { ...emptyContext, matches: [finished] }).ok).toBe(true)
  })

  it('collects every error at once', () => {
    const result = validateChallenge(
      {
        ...baseDraft,
        challenged: team('other', 'basketball', 'masters'),
        date: '2020-01-01T10:00:00-03:00',
      },
      emptyContext,
    )

    expect(result.errors).toHaveLength(3)
  })
})

describe('groupChallenges', () => {
  const challenges = [
    challenge('ch-01', 'rival', 'mine', 'pending'),
    challenge('ch-02', 'mine', 'rival', 'pending'),
    challenge('ch-03', 'mine', 'rival', 'accepted'),
    challenge('ch-04', 'rival', 'mine', 'declined'),
    challenge('ch-05', 'third', 'fourth', 'pending'),
  ]

  it('splits received, sent and history, ignoring other managers’ challenges', () => {
    const boxes = groupChallenges(challenges, ['mine'])

    expect(boxes.received.map((entry) => entry.id)).toEqual(['ch-01'])
    expect(boxes.sent.map((entry) => entry.id)).toEqual(['ch-02'])
    expect(boxes.history.map((entry) => entry.id).sort()).toEqual(['ch-03', 'ch-04'])
  })

  it('counts only pending received challenges as pending work', () => {
    expect(countPending(challenges, ['mine'])).toBe(1)
    expect(countPending(challenges, [])).toBe(0)
  })

  it('orders each box newest first', () => {
    const older = [
      { ...challenge('ch-a', 'rival', 'mine', 'pending'), createdAt: '2026-07-01T10:00:00-03:00' },
      { ...challenge('ch-b', 'rival', 'mine', 'pending'), createdAt: '2026-08-05T10:00:00-03:00' },
    ]

    expect(groupChallenges(older, ['mine']).received.map((entry) => entry.id)).toEqual(['ch-b', 'ch-a'])
  })
})
