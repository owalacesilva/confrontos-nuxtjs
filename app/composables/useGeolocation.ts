import { coordinatesOf } from '~/utils/geo'
import { formatRegion } from '~/utils/text'
import type { Coordinates, Region } from '~/types'

export type GeoStatus = 'idle' | 'locating' | 'ready' | 'denied' | 'unavailable'

/**
 * Origin for the proximity search.
 *
 * A denied permission must not break the radar: there is always the manual path
 * (pick a registered neighborhood) as an alternative to geolocation.
 */
export function useGeolocation() {
  const origin = useState<Coordinates | null>('confrontos:geo:origin', () => null)
  const status = useState<GeoStatus>('confrontos:geo:status', () => 'idle')
  const label = useState<string>('confrontos:geo:label', () => '')

  const hasOrigin = computed(() => origin.value !== null)

  const message = computed(() => {
    switch (status.value) {
      case 'locating':
        return 'Getting your location…'
      case 'denied':
        return 'Location permission denied. Pick a reference neighborhood to sort by proximity.'
      case 'unavailable':
        return 'Your browser does not expose geolocation. Pick a reference neighborhood.'
      case 'ready':
        return `Sorting from ${label.value}.`
      default:
        return ''
    }
  })

  async function locateMe(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      status.value = 'unavailable'
      return false
    }

    status.value = 'locating'
    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          origin.value = { lat: position.coords.latitude, lng: position.coords.longitude }
          label.value = 'your current location'
          status.value = 'ready'
          resolve(true)
        },
        (error) => {
          status.value = error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'
          resolve(false)
        },
        { timeout: 8000, maximumAge: 60_000 },
      )
    })
  }

  /** Alternative path: use the coordinates of a known neighborhood. */
  function setManualOrigin(region: Region): boolean {
    const coordinates = coordinatesOf(region)
    if (!coordinates) return false
    origin.value = coordinates
    label.value = formatRegion(region)
    status.value = 'ready'
    return true
  }

  function clearOrigin(): void {
    origin.value = null
    label.value = ''
    status.value = 'idle'
  }

  return { origin, status, label, message, hasOrigin, locateMe, setManualOrigin, clearOrigin }
}
