/**
 * Domain contract for Confrontos.
 *
 * This is the shape a future backend has to return: the data layer
 * (app/data/db.ts) currently serves in-memory fixtures, but no component knows
 * that — they all consume the composables typed by these interfaces.
 */

export type Sport = 'soccer' | 'volleyball' | 'basketball'

export type Gender = 'male' | 'female' | 'mixed'

export type Category = 'u15' | 'u17' | 'u20' | 'adult' | 'masters'

/** Team style, used as a filter in the opponent radar. */
export type Style = 'competitive' | 'recreational' | 'development' | 'veterans'

export type MatchStatus = 'scheduled' | 'live' | 'finished'

export type MatchKind = 'official' | 'friendly'

export type ChallengeStatus = 'pending' | 'accepted' | 'declined' | 'canceled'

/** Win, draw or loss. */
export type Outcome = 'W' | 'D' | 'L'

export interface Region {
  neighborhood: string
  city: string
  state: string
  /** Approximate neighborhood coordinates; absent when the manager left them out. */
  lat?: number
  lng?: number
}

/** Stadium or arena where a team plays its home games. */
export interface Venue {
  id: string
  name: string
  address: string
  region: Region
}

export interface Manager {
  id: string
  username: string
  /** Only exists because authentication is simulated with fixtures. */
  password: string
  name: string
  memberSince: string
}

export interface Athlete {
  id: string
  /** `null` when the athlete is a free agent. */
  teamId: string | null
  name: string
  position: string
  number: number
  birthDate: string
}

export interface TeamColors {
  primary: string
  secondary: string
}

export interface Team {
  id: string
  name: string
  /** Data URI of the crest uploaded by the manager; `null` falls back to the generated crest. */
  crestUrl: string | null
  colors: TeamColors
  foundedOn: string
  managerId: string
  sport: Sport
  gender: Gender
  category: Category
  style: Style
  region: Region
  venueId: string | null
}

/** Payload for creating/updating a team (the id is assigned by the data layer). */
export type TeamInput = Omit<Team, 'id' | 'managerId'>

export interface Score {
  home: number
  away: number
}

export interface Match {
  id: string
  sport: Sport
  kind: MatchKind
  competitionId: string | null
  round: number | null
  homeId: string
  awayId: string
  date: string
  venueId: string | null
  status: MatchStatus
  /** `null` while the match has not started. */
  score: Score | null
}

export interface Challenge {
  id: string
  challengerId: string
  challengedId: string
  date: string
  venueId: string | null
  message: string
  status: ChallengeStatus
  /** Reason for declining, when provided. */
  reason: string | null
  createdAt: string
  /** Friendly match created when the challenge is accepted. */
  matchId: string | null
}

export interface Review {
  id: string
  /** Team being reviewed. */
  teamId: string
  authorManagerId: string
  /** The author's team in the match that grants the right to review. */
  authorTeamId: string
  matchId: string
  /** 1 to 5. */
  rating: number
  comment: string
  createdAt: string
  flagged: boolean
}

export interface Competition {
  id: string
  name: string
  sport: Sport
  season: number
  currentRound: number
  totalRounds: number
  teamIds: string[]
}

export interface StandingsRow {
  teamId: string
  position: number
  points: number
  played: number
  wins: number
  draws: number
  losses: number
  scored: number
  conceded: number
  difference: number
  /** Percentage from 0 to 100 of the points available. */
  pointsPercentage: number
}

/** Summary of a finished match from one team's point of view. */
export interface MatchHighlight {
  matchId: string
  opponentId: string
  scored: number
  conceded: number
  difference: number
  date: string
  atHome: boolean
}

export interface TeamStats {
  played: number
  wins: number
  draws: number
  losses: number
  scored: number
  conceded: number
  difference: number
  pointsPercentage: number
  /** Outcomes of the latest matches, most recent first. */
  form: Outcome[]
  biggestWins: MatchHighlight[]
  worstLosses: MatchHighlight[]
}

/** Position in the overall ranking for a sport. */
export interface RankingPosition {
  position: number | null
  total: number
}

export interface RadarFilter {
  sport: Sport | ''
  search: string
  neighborhood: string
  city: string
  state: string
  style: Style | ''
  category: Category | ''
  gender: Gender | ''
  /** Radius in km from the origin; `0` means no limit. */
  radiusKm: number
}

export interface Coordinates {
  lat: number
  lng: number
}

/** A team enriched with its distance from the search origin. */
export interface TeamWithDistance {
  team: Team
  /** `null` when the team has no coordinates on file. */
  distanceKm: number | null
}
