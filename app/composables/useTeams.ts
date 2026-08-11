import { delay, nextId } from '~/data/db'
import type { Team, TeamInput, Venue } from '~/types'

export function useTeams() {
  const db = useDatabase()
  const { manager } = useAuth()

  const teams = computed<Team[]>(() => db.value.teams)

  const myTeams = computed<Team[]>(() =>
    manager.value ? teams.value.filter((team) => team.managerId === manager.value!.id) : [],
  )

  function findTeam(id: string | undefined | null): Team | null {
    if (!id) return null
    return teams.value.find((team) => team.id === id) ?? null
  }

  function teamsOfManager(managerId: string): Team[] {
    return teams.value.filter((team) => team.managerId === managerId)
  }

  function managerName(managerId: string): string {
    return db.value.managers.find((candidate) => candidate.id === managerId)?.name ?? 'Manager'
  }

  function findVenue(venueId: string | null | undefined): Venue | null {
    if (!venueId) return null
    return db.value.venues.find((venue) => venue.id === venueId) ?? null
  }

  function isMine(team: Team | null): boolean {
    return !!team && !!manager.value && team.managerId === manager.value.id
  }

  async function createTeam(input: TeamInput): Promise<Team> {
    if (!manager.value) throw new Error('You must be signed in to create a team.')
    await delay()

    const team: Team = {
      ...input,
      id: nextId('t-new', db.value.teams),
      managerId: manager.value.id,
    }
    db.value.teams.push(team)
    return team
  }

  async function updateTeam(id: string, input: TeamInput): Promise<Team | null> {
    await delay()
    const index = db.value.teams.findIndex((team) => team.id === id)
    if (index === -1) return null

    const current = db.value.teams[index]!
    const updated: Team = { ...current, ...input, id: current.id, managerId: current.managerId }
    db.value.teams.splice(index, 1, updated)
    return updated
  }

  /** Venues registered on the platform, to pick a home ground from. */
  const venues = computed<Venue[]>(() => db.value.venues)

  return {
    teams,
    myTeams,
    venues,
    findTeam,
    teamsOfManager,
    managerName,
    findVenue,
    isMine,
    createTeam,
    updateTeam,
  }
}
