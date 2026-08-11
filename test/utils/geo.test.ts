import { coordinatesOf, distanceKm, formatDistance, sortByProximity, withinRadius } from '~/utils/geo'
import type { Region, Team } from '~/types'

const VILA_MARIANA = { lat: -23.5893, lng: -46.6345 }
const PINHEIROS = { lat: -23.5646, lng: -46.702 }
const COPACABANA = { lat: -22.9711, lng: -43.1822 }

function team(id: string, name: string, region: Region): Team {
  return {
    id,
    name,
    crestUrl: null,
    colors: { primary: '#000000', secondary: '#ffffff' },
    foundedOn: '2020-01-01',
    managerId: 'm-01',
    sport: 'soccer',
    gender: 'male',
    category: 'adult',
    style: 'competitive',
    region,
    venueId: null,
  }
}

describe('distanceKm', () => {
  it('is zero between the same point', () => {
    expect(distanceKm(VILA_MARIANA, VILA_MARIANA)).toBe(0)
  })

  it('measures neighboring São Paulo districts in a few km', () => {
    const distance = distanceKm(VILA_MARIANA, PINHEIROS)

    expect(distance).toBeGreaterThan(6)
    expect(distance).toBeLessThan(9)
  })

  it('measures São Paulo–Rio de Janeiro at around 360 km', () => {
    const distance = distanceKm(VILA_MARIANA, COPACABANA)

    expect(distance).toBeGreaterThan(340)
    expect(distance).toBeLessThan(380)
  })

  it('is symmetric', () => {
    expect(distanceKm(PINHEIROS, COPACABANA)).toBe(distanceKm(COPACABANA, PINHEIROS))
  })
})

describe('coordinatesOf', () => {
  it('returns null when the region has no coordinates', () => {
    expect(coordinatesOf({ neighborhood: 'Itaquera', city: 'São Paulo', state: 'SP' })).toBeNull()
    expect(coordinatesOf(null)).toBeNull()
  })
})

describe('sortByProximity', () => {
  const near = team('near', 'Near', { neighborhood: 'Pinheiros', city: 'São Paulo', state: 'SP', ...PINHEIROS })
  const far = team('far', 'Far', { neighborhood: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ', ...COPACABANA })
  const unknown = team('unknown', 'No coordinates', { neighborhood: 'Itaquera', city: 'São Paulo', state: 'SP' })

  it('sorts nearest first and pushes coordinate-less teams to the end', () => {
    const result = sortByProximity([far, unknown, near], VILA_MARIANA)

    expect(result.map((entry) => entry.team.id)).toEqual(['near', 'far', 'unknown'])
    expect(result[2]!.distanceKm).toBeNull()
  })

  it('computes no distance and does not reorder without an origin', () => {
    const result = sortByProximity([far, near], null)

    expect(result.map((entry) => entry.team.id)).toEqual(['far', 'near'])
    expect(result.every((entry) => entry.distanceKm === null)).toBe(true)
  })

  it('drops nobody from the list', () => {
    expect(sortByProximity([far, unknown, near], VILA_MARIANA)).toHaveLength(3)
  })
})

describe('withinRadius', () => {
  const items = [
    { team: team('a', 'A', { neighborhood: 'x', city: 'y', state: 'SP' }), distanceKm: 3 },
    { team: team('b', 'B', { neighborhood: 'x', city: 'y', state: 'SP' }), distanceKm: 40 },
    { team: team('c', 'C', { neighborhood: 'x', city: 'y', state: 'SP' }), distanceKm: null },
  ]

  it('treats a zero radius as no limit', () => {
    expect(withinRadius(items, 0)).toHaveLength(3)
  })

  it('cuts by distance but keeps teams without coordinates on file', () => {
    const result = withinRadius(items, 15)

    expect(result.map((entry) => entry.team.id)).toEqual(['a', 'c'])
  })
})

describe('formatDistance', () => {
  it('uses meters below 1 km, km above, and its own text for absence', () => {
    expect(formatDistance(0.4)).toBe('400 m')
    expect(formatDistance(7.4)).toBe('7.4 km')
    expect(formatDistance(null)).toBe('distance not provided')
  })
})
