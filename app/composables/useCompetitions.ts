import { buildStandings } from '~/utils/standings'
import type { Competition, Match, StandingsRow, Team } from '~/types'

export function useCompetitions() {
  const db = useDatabase()

  const competitions = computed<Competition[]>(() => db.value.competitions)

  /** The official competition the team is entered in, if any. */
  function competitionOfTeam(team: Team | null): Competition | null {
    if (!team) return null
    return (
      competitions.value.find(
        (competition) =>
          competition.sport === team.sport && competition.teamIds.includes(team.id),
      ) ?? null
    )
  }

  function findCompetition(id: string | null): Competition | null {
    if (!id) return null
    return competitions.value.find((competition) => competition.id === id) ?? null
  }

  function matchesOfRound(competitionId: string, round: number): Match[] {
    return db.value.matches
      .filter((match) => match.competitionId === competitionId && match.round === round)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  function standingsOf(competitionId: string): StandingsRow[] {
    const competition = findCompetition(competitionId)
    if (!competition) return []

    const teams = competition.teamIds
      .map((id) => db.value.teams.find((team) => team.id === id))
      .filter((team): team is Team => !!team)

    // Only matches from this competition count — a friendly scores no points.
    const official = db.value.matches.filter((match) => match.competitionId === competitionId)
    return buildStandings(teams, official)
  }

  return { competitions, competitionOfTeam, findCompetition, matchesOfRound, standingsOf }
}
