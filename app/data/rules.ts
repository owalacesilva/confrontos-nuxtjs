import type { Category, Gender, Sport, Style } from '~/types'

/**
 * Everything that differs between soccer, volleyball and basketball lives here.
 *
 * The project rule is: a sport is data, not duplicated code. Rankings,
 * standings, rosters and labels read this table instead of branching per sport
 * all over the components.
 */
export interface SportRules {
  sport: Sport
  name: string
  /** Material Icons name. */
  icon: string
  /** CSS variable holding the sport accent color. */
  accent: string
  allowsDraw: boolean
  points: { win: number; draw: number; loss: number }
  /** What the scoreboard counts. */
  unit: { singular: string; plural: string; scoredAbbr: string; concededAbbr: string }
  positions: string[]
  roster: { min: number; max: number }
  /** Tiebreakers, in the order they are applied. */
  tiebreakers: string[]
}

export const RULES: Record<Sport, SportRules> = {
  soccer: {
    sport: 'soccer',
    name: 'Soccer',
    icon: 'sports_soccer',
    accent: '--accent-soccer',
    allowsDraw: true,
    points: { win: 3, draw: 1, loss: 0 },
    unit: { singular: 'goal', plural: 'goals', scoredAbbr: 'GF', concededAbbr: 'GA' },
    positions: [
      'Goalkeeper',
      'Center back',
      'Full back',
      'Defensive midfielder',
      'Midfielder',
      'Winger',
      'Forward',
    ],
    roster: { min: 11, max: 30 },
    tiebreakers: ['Points', 'Wins', 'Goal difference', 'Goals for', 'Alphabetical order'],
  },
  volleyball: {
    sport: 'volleyball',
    name: 'Volleyball',
    icon: 'sports_volleyball',
    accent: '--accent-volleyball',
    // Volleyball has no draw: the match runs until someone closes out the sets.
    allowsDraw: false,
    points: { win: 3, draw: 0, loss: 0 },
    unit: { singular: 'set', plural: 'sets', scoredAbbr: 'SW', concededAbbr: 'SL' },
    positions: ['Setter', 'Opposite', 'Outside hitter', 'Middle blocker', 'Libero'],
    roster: { min: 6, max: 18 },
    tiebreakers: ['Points', 'Wins', 'Set difference', 'Sets won', 'Alphabetical order'],
  },
  basketball: {
    sport: 'basketball',
    name: 'Basketball',
    icon: 'sports_basketball',
    accent: '--accent-basketball',
    // FIBA scoring: 2 points for a win, 1 for a loss, no draws.
    allowsDraw: false,
    points: { win: 2, draw: 0, loss: 1 },
    unit: { singular: 'point', plural: 'points', scoredAbbr: 'PF', concededAbbr: 'PA' },
    positions: ['Point guard', 'Shooting guard', 'Small forward', 'Power forward', 'Center'],
    roster: { min: 5, max: 15 },
    tiebreakers: ['Points', 'Wins', 'Point difference', 'Points for', 'Alphabetical order'],
  },
}

export const SPORTS: Sport[] = ['soccer', 'volleyball', 'basketball']

export const GENDERS: { value: Gender; label: string }[] = [
  { value: 'male', label: "Men's" },
  { value: 'female', label: "Women's" },
  { value: 'mixed', label: 'Mixed' },
]

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'u15', label: 'Under-15' },
  { value: 'u17', label: 'Under-17' },
  { value: 'u20', label: 'Under-20' },
  { value: 'adult', label: 'Adult' },
  { value: 'masters', label: 'Masters' },
]

export const STYLES: { value: Style; label: string; description: string }[] = [
  { value: 'competitive', label: 'Competitive', description: 'Focused on results and league play' },
  { value: 'recreational', label: 'Recreational', description: 'Casual play, no pressure on results' },
  { value: 'development', label: 'Development', description: 'Youth setup and athlete development' },
  { value: 'veterans', label: 'Veterans', description: 'Roster aged 35 and over' },
]

export function rulesFor(sport: Sport): SportRules {
  return RULES[sport]
}

export function sportLabel(sport: Sport): string {
  return RULES[sport].name
}

export function genderLabel(gender: Gender): string {
  return GENDERS.find((g) => g.value === gender)?.label ?? gender
}

export function categoryLabel(category: Category): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category
}

export function styleLabel(style: Style): string {
  return STYLES.find((s) => s.value === style)?.label ?? style
}
