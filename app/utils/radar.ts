import type { RadarFilter, Team } from '~/types'
import { includesText, normalize } from './text'

export const EMPTY_FILTER: RadarFilter = {
  sport: '',
  search: '',
  neighborhood: '',
  city: '',
  state: '',
  style: '',
  category: '',
  gender: '',
  radiusKm: 0,
}

/**
 * Opponent radar filter. Every criterion combines with AND; text is compared
 * without accents or case; an empty field does not filter.
 */
export function filterTeams(teams: Team[], filter: Partial<RadarFilter>): Team[] {
  const f = { ...EMPTY_FILTER, ...filter }

  return teams.filter((team) => {
    if (f.sport && team.sport !== f.sport) return false
    if (f.style && team.style !== f.style) return false
    if (f.category && team.category !== f.category) return false
    if (f.gender && team.gender !== f.gender) return false
    if (f.state && normalize(team.region.state) !== normalize(f.state)) return false
    if (f.city && !includesText(team.region.city, f.city)) return false
    if (f.neighborhood && !includesText(team.region.neighborhood, f.neighborhood)) return false
    if (f.search && !includesText(team.name, f.search)) return false
    return true
  })
}

export function hasActiveFilter(filter: Partial<RadarFilter>): boolean {
  const f = { ...EMPTY_FILTER, ...filter }
  return Object.entries(f).some(([key, value]) =>
    key === 'radiusKm' ? Number(value) > 0 : String(value ?? '') !== '',
  )
}

/** Serializes the filter into the query string, leaving out empty fields. */
export function filterToQuery(filter: Partial<RadarFilter>): Record<string, string> {
  const f = { ...EMPTY_FILTER, ...filter }
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries(f)) {
    if (key === 'radiusKm') {
      if (Number(value) > 0) query.radiusKm = String(value)
      continue
    }
    if (String(value ?? '') !== '') query[key] = String(value)
  }
  return query
}

/** Rebuilds the filter from the query string, ignoring invalid values. */
export function queryToFilter(query: Record<string, unknown>): RadarFilter {
  const text = (key: keyof RadarFilter): string => {
    const value = query[key]
    return typeof value === 'string' ? value : Array.isArray(value) ? String(value[0] ?? '') : ''
  }
  const radius = Number(text('radiusKm'))

  return {
    ...EMPTY_FILTER,
    sport: (['soccer', 'volleyball', 'basketball'].includes(text('sport'))
      ? text('sport')
      : '') as RadarFilter['sport'],
    search: text('search'),
    neighborhood: text('neighborhood'),
    city: text('city'),
    state: text('state'),
    style: (['competitive', 'recreational', 'development', 'veterans'].includes(text('style'))
      ? text('style')
      : '') as RadarFilter['style'],
    category: (['u15', 'u17', 'u20', 'adult', 'masters'].includes(text('category'))
      ? text('category')
      : '') as RadarFilter['category'],
    gender: (['male', 'female', 'mixed'].includes(text('gender'))
      ? text('gender')
      : '') as RadarFilter['gender'],
    radiusKm: Number.isFinite(radius) && radius > 0 ? radius : 0,
  }
}
