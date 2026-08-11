import { rankingPosition, teamStats } from '~/utils/standings'
import type { Match, RankingPosition, Team, TeamStats } from '~/types'

export type MatchKindFilter = 'all' | 'official' | 'friendly'

export function useMatches() {
  const db = useDatabase()

  const matches = computed<Match[]>(() => db.value.matches)

  function involves(match: Match, teamId: string): boolean {
    return match.homeId === teamId || match.awayId === teamId
  }

  function matchesOfTeam(teamId: string, kind: MatchKindFilter = 'all'): Match[] {
    return matches.value.filter(
      (match) => involves(match, teamId) && (kind === 'all' || match.kind === kind),
    )
  }

  /**
   * Upcoming: whatever has not finished, from the nearest to the furthest date.
   * The cut is by `status`, not by comparing against the clock.
   */
  function upcomingMatches(teamId: string, kind: MatchKindFilter = 'all'): Match[] {
    return matchesOfTeam(teamId, kind)
      .filter((match) => match.status !== 'finished')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  /** Past: finished matches, most recent first. */
  function pastMatches(teamId: string, kind: MatchKindFilter = 'all'): Match[] {
    return matchesOfTeam(teamId, kind)
      .filter((match) => match.status === 'finished')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  function nextMatch(teamId: string): Match | null {
    return upcomingMatches(teamId)[0] ?? null
  }

  function statsOf(team: Team): TeamStats {
    return teamStats(team, matches.value)
  }

  /** Overall ranking for the team's sport — never across sports. */
  function rankingOf(team: Team): RankingPosition {
    const sameSport = db.value.teams.filter((candidate) => candidate.sport === team.sport)
    return rankingPosition(team, sameSport, matches.value)
  }

  function findMatch(id: string): Match | null {
    return matches.value.find((match) => match.id === id) ?? null
  }

  return {
    matches,
    matchesOfTeam,
    upcomingMatches,
    pastMatches,
    nextMatch,
    statsOf,
    rankingOf,
    findMatch,
  }
}
