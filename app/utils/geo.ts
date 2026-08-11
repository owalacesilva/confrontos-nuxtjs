import type { Coordinates, Region, Team, TeamWithDistance } from '~/types'

const EARTH_RADIUS_KM = 6371

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/**
 * Distance in km between two coordinates (Haversine formula).
 * Rounded to one decimal — street-level precision changes no matchmaking call.
 */
export function distanceKm(origin: Coordinates, target: Coordinates): number {
  const dLat = toRadians(target.lat - origin.lat)
  const dLng = toRadians(target.lng - origin.lng)
  const lat1 = toRadians(origin.lat)
  const lat2 = toRadians(target.lat)

  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return Math.round(EARTH_RADIUS_KM * c * 10) / 10
}

export function coordinatesOf(region: Region | undefined | null): Coordinates | null {
  if (!region || typeof region.lat !== 'number' || typeof region.lng !== 'number') return null
  return { lat: region.lat, lng: region.lng }
}

/**
 * Annotates each team with its distance from the origin and sorts from nearest
 * to farthest. Teams without coordinates on file are not dropped: they go to
 * the end of the list with `distanceKm: null`.
 */
export function sortByProximity(teams: Team[], origin: Coordinates | null): TeamWithDistance[] {
  const annotated: TeamWithDistance[] = teams.map((team) => {
    const target = coordinatesOf(team.region)
    return {
      team,
      distanceKm: origin && target ? distanceKm(origin, target) : null,
    }
  })

  if (!origin) return annotated

  return annotated.sort((a, b) => {
    if (a.distanceKm === null && b.distanceKm === null) {
      return a.team.name.localeCompare(b.team.name, 'en')
    }
    if (a.distanceKm === null) return 1
    if (b.distanceKm === null) return -1
    if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm
    return a.team.name.localeCompare(b.team.name, 'en')
  })
}

/**
 * Applies the search radius. Teams without coordinates are kept — dropping them
 * would hide valid opponents because of missing data, not because of distance.
 */
export function withinRadius(items: TeamWithDistance[], radiusKm: number): TeamWithDistance[] {
  if (!radiusKm) return items
  return items.filter((item) => item.distanceKm === null || item.distanceKm <= radiusKm)
}

export function formatDistance(distanceInKm: number | null): string {
  if (distanceInKm === null) return 'distance not provided'
  if (distanceInKm < 1) return `${Math.round(distanceInKm * 1000)} m`
  return `${distanceInKm.toLocaleString('en-US', { maximumFractionDigits: 1 })} km`
}
