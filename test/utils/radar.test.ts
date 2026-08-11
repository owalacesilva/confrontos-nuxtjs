import { EMPTY_FILTER, filterTeams, filterToQuery, hasActiveFilter, queryToFilter } from '~/utils/radar'
import type { Sport, Team } from '~/types'

function team(id: string, name: string, sport: Sport, extras: Partial<Team> = {}): Team {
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
    region: { neighborhood: 'Vila Mariana', city: 'São Paulo', state: 'SP' },
    venueId: null,
    ...extras,
  }
}

const teams: Team[] = [
  team('1', 'Grêmio Vila Mariana', 'soccer'),
  team('2', 'Atlético Pinheiros', 'soccer', {
    region: { neighborhood: 'Pinheiros', city: 'São Paulo', state: 'SP' },
    style: 'recreational',
  }),
  team('3', 'Copacabana Volleyball', 'volleyball', {
    region: { neighborhood: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ' },
    gender: 'female',
    category: 'u20',
  }),
  team('4', 'Tijuca Ballers', 'basketball', {
    region: { neighborhood: 'Tijuca', city: 'Rio de Janeiro', state: 'RJ' },
  }),
]

describe('filterTeams', () => {
  it('returns everything with no filter', () => {
    expect(filterTeams(teams, {})).toHaveLength(4)
    expect(filterTeams(teams, EMPTY_FILTER)).toHaveLength(4)
  })

  it('never leaks another sport through the sport filter', () => {
    const volleyball = filterTeams(teams, { sport: 'volleyball' })

    expect(volleyball).toHaveLength(1)
    expect(volleyball.every((entry) => entry.sport === 'volleyball')).toBe(true)
  })

  it('searches by name ignoring accents and case, and accepts partials', () => {
    expect(filterTeams(teams, { search: 'gremio' }).map((entry) => entry.id)).toEqual(['1'])
    expect(filterTeams(teams, { search: 'GRÊMIO' }).map((entry) => entry.id)).toEqual(['1'])
    expect(filterTeams(teams, { search: 'volleyball' }).map((entry) => entry.id)).toEqual(['3'])
    expect(filterTeams(teams, { search: 'ball' }).map((entry) => entry.id)).toEqual(['3', '4'])
  })

  it('does not filter on an empty or whitespace-only search', () => {
    expect(filterTeams(teams, { search: '   ' })).toHaveLength(4)
  })

  it('combines criteria with AND', () => {
    expect(filterTeams(teams, { state: 'RJ', sport: 'basketball' }).map((e) => e.id)).toEqual(['4'])
    expect(filterTeams(teams, { state: 'RJ', sport: 'soccer' })).toHaveLength(0)
  })

  it('filters by city, neighborhood, style, category and division', () => {
    expect(filterTeams(teams, { city: 'rio' })).toHaveLength(2)
    expect(filterTeams(teams, { neighborhood: 'pinheiros' }).map((e) => e.id)).toEqual(['2'])
    expect(filterTeams(teams, { style: 'recreational' }).map((e) => e.id)).toEqual(['2'])
    expect(filterTeams(teams, { category: 'u20' }).map((e) => e.id)).toEqual(['3'])
    expect(filterTeams(teams, { gender: 'female' }).map((e) => e.id)).toEqual(['3'])
  })
})

describe('hasActiveFilter', () => {
  it('tells a cleared filter from a filled one', () => {
    expect(hasActiveFilter(EMPTY_FILTER)).toBe(false)
    expect(hasActiveFilter({ ...EMPTY_FILTER, search: 'x' })).toBe(true)
    expect(hasActiveFilter({ ...EMPTY_FILTER, radiusKm: 15 })).toBe(true)
    expect(hasActiveFilter({ ...EMPTY_FILTER, radiusKm: 0 })).toBe(false)
  })
})

describe('query string serialization', () => {
  it('leaves empty fields out', () => {
    expect(filterToQuery(EMPTY_FILTER)).toEqual({})
    expect(filterToQuery({ ...EMPTY_FILTER, sport: 'volleyball', radiusKm: 5 })).toEqual({
      sport: 'volleyball',
      radiusKm: '5',
    })
  })

  it('round-trips the filter', () => {
    const filter = {
      ...EMPTY_FILTER,
      sport: 'basketball' as const,
      search: 'ballers',
      city: 'Rio de Janeiro',
      state: 'RJ',
      style: 'competitive' as const,
      radiusKm: 15,
    }

    expect(queryToFilter(filterToQuery(filter))).toEqual(filter)
  })

  it('drops invalid values coming from the URL', () => {
    const filter = queryToFilter({
      sport: 'chess',
      style: 'nothing',
      category: 'u99',
      gender: 'other',
      radiusKm: 'lots',
    })

    expect(filter.sport).toBe('')
    expect(filter.style).toBe('')
    expect(filter.category).toBe('')
    expect(filter.gender).toBe('')
    expect(filter.radiusKm).toBe(0)
  })

  it('accepts an array in the query (repeated parameter)', () => {
    expect(queryToFilter({ search: ['gremio', 'other'] }).search).toBe('gremio')
  })
})
