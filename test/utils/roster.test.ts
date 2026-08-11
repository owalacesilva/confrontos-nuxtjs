import { ageOn, groupByPosition, isRosterIncomplete, validateRosterEntry } from '~/utils/roster'
import { rulesFor } from '~/data/rules'
import type { Athlete, Sport, Team } from '~/types'

function team(sport: Sport): Team {
  return {
    id: 't-01',
    name: 'Team',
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

function athlete(number: number, position: string, name = `Athlete ${number}`): Athlete {
  return { id: `a-${number}`, teamId: 't-01', name, position, number, birthDate: '2000-05-10' }
}

describe('positions per sport', () => {
  it('gives each sport its own set of positions', () => {
    expect(rulesFor('soccer').positions).toContain('Goalkeeper')
    expect(rulesFor('volleyball').positions).toContain('Libero')
    expect(rulesFor('basketball').positions).toContain('Center')
    expect(rulesFor('volleyball').positions).not.toContain('Goalkeeper')
  })
})

describe('validateRosterEntry', () => {
  it('accepts a valid athlete when there is room on the roster', () => {
    const result = validateRosterEntry(team('soccer'), [], {
      name: 'New Athlete',
      position: 'Goalkeeper',
      number: 1,
    })

    expect(result).toEqual({ ok: true, errors: [] })
  })

  it('rejects a number already used on the roster', () => {
    const result = validateRosterEntry(team('soccer'), [athlete(10, 'Midfielder')], {
      name: 'Other',
      position: 'Midfielder',
      number: 10,
    })

    expect(result.ok).toBe(false)
    expect(result.errors).toContain('Number 10 is already taken on this roster.')
  })

  it('rejects a number outside 1–99', () => {
    expect(validateRosterEntry(team('soccer'), [], { name: 'X', position: 'Midfielder', number: 0 }).ok).toBe(false)
    expect(validateRosterEntry(team('soccer'), [], { name: 'X', position: 'Midfielder', number: 100 }).ok).toBe(false)
  })

  it('rejects a position from another sport', () => {
    const result = validateRosterEntry(team('volleyball'), [], {
      name: 'X',
      position: 'Goalkeeper',
      number: 5,
    })

    expect(result.errors.some((error) => error.includes('Invalid position'))).toBe(true)
  })

  it('rejects an empty name', () => {
    expect(validateRosterEntry(team('soccer'), [], { name: '   ', position: 'Midfielder', number: 7 }).ok).toBe(false)
  })

  it('blocks signing when the roster hits the sport limit', () => {
    const limit = rulesFor('basketball').roster.max
    const full = Array.from({ length: limit }, (_, i) => athlete(i + 1, 'Small forward'))

    const result = validateRosterEntry(team('basketball'), full, {
      name: 'One too many',
      position: 'Small forward',
      number: 99,
    })

    expect(result.ok).toBe(false)
    expect(result.errors.some((error) => error.includes('Roster is full'))).toBe(true)
  })
})

describe('groupByPosition', () => {
  it('groups in the sport official order and sorts by number', () => {
    const groups = groupByPosition(team('soccer'), [
      athlete(10, 'Midfielder'),
      athlete(1, 'Goalkeeper'),
      athlete(5, 'Midfielder'),
    ])

    expect(groups.map((group) => group.position)).toEqual(['Goalkeeper', 'Midfielder'])
    expect(groups[1]!.athletes.map((entry) => entry.number)).toEqual([5, 10])
  })

  it('creates no empty group', () => {
    const groups = groupByPosition(team('soccer'), [athlete(1, 'Goalkeeper')])

    expect(groups).toHaveLength(1)
  })

  it('puts an unknown position under "Other" instead of hiding the athlete', () => {
    const groups = groupByPosition(team('volleyball'), [athlete(7, 'Left wing')])

    expect(groups.map((group) => group.position)).toEqual(['Other'])
    expect(groups[0]!.athletes[0]!.number).toBe(7)
  })
})

describe('isRosterIncomplete', () => {
  it('warns below the sport minimum', () => {
    expect(isRosterIncomplete(team('soccer'), [athlete(1, 'Goalkeeper')])).toBe(true)

    const minimum = rulesFor('basketball').roster.min
    const complete = Array.from({ length: minimum }, (_, i) => athlete(i + 1, 'Small forward'))
    expect(isRosterIncomplete(team('basketball'), complete)).toBe(false)
  })
})

describe('ageOn', () => {
  it('computes the age on the reference date', () => {
    expect(ageOn('2000-05-10', '2026-08-11')).toBe(26)
  })

  it('subtracts a year when the birthday has not arrived yet', () => {
    expect(ageOn('2000-12-31', '2026-08-11')).toBe(25)
  })

  it('returns null for an invalid date', () => {
    expect(ageOn('not a date', '2026-08-11')).toBeNull()
  })
})
