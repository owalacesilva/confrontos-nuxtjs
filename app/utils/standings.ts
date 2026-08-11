import { rulesFor } from '~/data/rules'
import type {
  Match,
  Outcome,
  RankingPosition,
  Sport,
  StandingsRow,
  Team,
  TeamStats,
} from '~/types'

/** Only a finished match with a score feeds stats and standings. */
export function countsForStats(match: Match): boolean {
  return match.status === 'finished' && match.score !== null
}

export function involves(match: Match, teamId: string): boolean {
  return match.homeId === teamId || match.awayId === teamId
}

/** Score from one team's point of view. */
export function scoreFor(
  match: Match,
  teamId: string,
): { scored: number; conceded: number; atHome: boolean } | null {
  if (!match.score || !involves(match, teamId)) return null
  const atHome = match.homeId === teamId
  return {
    scored: atHome ? match.score.home : match.score.away,
    conceded: atHome ? match.score.away : match.score.home,
    atHome,
  }
}

export function outcomeFor(match: Match, teamId: string): Outcome | null {
  const score = scoreFor(match, teamId)
  if (!score) return null
  if (score.scored > score.conceded) return 'W'
  if (score.scored < score.conceded) return 'L'
  return 'D'
}

function percentageOf(points: number, played: number, sport: Sport): number {
  if (played === 0) return 0
  const maximum = played * rulesFor(sport).points.win
  if (maximum === 0) return 0
  return Math.round((points / maximum) * 1000) / 10
}

/**
 * Stats for a team over a set of matches.
 * A team with no finished matches returns everything at zero — no division by zero.
 */
export function teamStats(
  team: Team,
  matches: Match[],
  options: { highlightLimit?: number } = {},
): TeamStats {
  const limit = options.highlightLimit ?? 3
  const played = matches
    .filter((match) => countsForStats(match) && involves(match, team.id))
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const stats: TeamStats = {
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    scored: 0,
    conceded: 0,
    difference: 0,
    pointsPercentage: 0,
    form: [],
    biggestWins: [],
    worstLosses: [],
  }

  const wins: TeamStats['biggestWins'] = []
  const losses: TeamStats['worstLosses'] = []

  for (const match of played) {
    const score = scoreFor(match, team.id)!
    const outcome = outcomeFor(match, team.id)!
    const highlight = {
      matchId: match.id,
      opponentId: score.atHome ? match.awayId : match.homeId,
      scored: score.scored,
      conceded: score.conceded,
      difference: score.scored - score.conceded,
      date: match.date,
      atHome: score.atHome,
    }

    stats.played += 1
    stats.scored += score.scored
    stats.conceded += score.conceded
    if (outcome === 'W') {
      stats.wins += 1
      wins.push(highlight)
    } else if (outcome === 'D') {
      stats.draws += 1
    } else {
      stats.losses += 1
      losses.push(highlight)
    }
    if (stats.form.length < 5) stats.form.push(outcome)
  }

  const rules = rulesFor(team.sport)
  const points =
    stats.wins * rules.points.win + stats.draws * rules.points.draw + stats.losses * rules.points.loss

  stats.difference = stats.scored - stats.conceded
  stats.pointsPercentage = percentageOf(points, stats.played, team.sport)
  stats.biggestWins = wins
    .sort((a, b) => b.difference - a.difference || b.scored - a.scored)
    .slice(0, limit)
  stats.worstLosses = losses
    .sort((a, b) => a.difference - b.difference || b.conceded - a.conceded)
    .slice(0, limit)

  return stats
}

function pointsOf(row: StandingsRow, sport: Sport): number {
  const points = rulesFor(sport).points
  return row.wins * points.win + row.draws * points.draw + row.losses * points.loss
}

/**
 * Standings for a set of teams from the SAME sport.
 *
 * Tiebreakers follow the order published in `rules.tiebreakers`: points, wins,
 * difference, goals/sets/points for and — so the result never depends on input
 * order — the team name.
 */
export function buildStandings(teams: Team[], matches: Match[]): StandingsRow[] {
  if (teams.length === 0) return []
  const sport = teams[0]!.sport
  const nameById = new Map(teams.map((team) => [team.id, team.name]))

  const rows: StandingsRow[] = teams.map((team) => {
    const stats = teamStats(team, matches)
    const row: StandingsRow = {
      teamId: team.id,
      position: 0,
      points: 0,
      played: stats.played,
      wins: stats.wins,
      draws: stats.draws,
      losses: stats.losses,
      scored: stats.scored,
      conceded: stats.conceded,
      difference: stats.difference,
      pointsPercentage: stats.pointsPercentage,
    }
    row.points = pointsOf(row, sport)
    return row
  })

  rows.sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points
    if (a.wins !== b.wins) return b.wins - a.wins
    if (a.difference !== b.difference) return b.difference - a.difference
    if (a.scored !== b.scored) return b.scored - a.scored
    return (nameById.get(a.teamId) ?? '').localeCompare(nameById.get(b.teamId) ?? '', 'en')
  })

  return rows.map((row, index) => ({ ...row, position: index + 1 }))
}

/**
 * Position in the overall ranking for the team's sport — never across sports.
 * A team with no finished matches stays out of the ranking (`position: null`).
 */
export function rankingPosition(
  team: Team,
  teamsInSport: Team[],
  matches: Match[],
): RankingPosition {
  const eligible = teamsInSport.filter(
    (candidate) =>
      candidate.sport === team.sport &&
      matches.some((match) => countsForStats(match) && involves(match, candidate.id)),
  )
  const standings = buildStandings(eligible, matches)
  const row = standings.find((entry) => entry.teamId === team.id)
  return { position: row?.position ?? null, total: standings.length }
}
