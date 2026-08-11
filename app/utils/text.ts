import type { Region } from '~/types'

/** Normalizes for search: no accents, no case, no surrounding whitespace. */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

export function includesText(target: string, term: string): boolean {
  const needle = normalize(term)
  if (!needle) return true
  return normalize(target).includes(needle)
}

/** Initials used on the generated crest when the team has no image. */
export function initials(name: string, max = 2): string {
  const words = name.split(/\s+/).filter((word) => word.length > 2 || /^[A-Z]{2,}$/.test(word))
  const source = words.length ? words : name.split(/\s+/)
  return source
    .slice(0, max)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function formatRegion(region: Region): string {
  return `${region.neighborhood}, ${region.city} — ${region.state}`
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
}

export function yearOf(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : String(date.getUTCFullYear())
}

export function formatPercentage(value: number): string {
  return `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`
}

/**
 * Picks light or dark text for a background color, so the club header never
 * loses contrast against the official colors on file.
 */
export function textColorOn(hex: string): '#ffffff' | '#1a1a1a' {
  const raw = hex.replace('#', '')
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((char) => char + char)
          .join('')
      : raw
  if (full.length !== 6) return '#ffffff'
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  // Relative luminance (WCAG), simplified with the sRGB approximation.
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return luminance > 0.6 ? '#1a1a1a' : '#ffffff'
}
