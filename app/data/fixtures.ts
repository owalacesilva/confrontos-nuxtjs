/**
 * Demo database.
 *
 * There is no backend: these fixtures are the seed of the data layer
 * (app/data/db.ts). Two rules apply here:
 *
 * 1. No `Math.random()` and no `new Date()` — the seed has to be identical on
 *    the server and on the client, otherwise hydration would diverge, and tests
 *    need stable values.
 * 2. Past and future are defined by `status`, not by comparing against "now",
 *    so the schedule does not empty out as real time passes.
 */
import { rulesFor } from './rules'
import type {
  Athlete,
  Challenge,
  Competition,
  Manager,
  Match,
  Region,
  Review,
  Score,
  Sport,
  Team,
  Venue,
} from '~/types'

// ── Regions ───────────────────────────────────────────────────────────────────

const REGIONS = {
  vilaMariana: { neighborhood: 'Vila Mariana', city: 'São Paulo', state: 'SP', lat: -23.5893, lng: -46.6345 },
  pinheiros: { neighborhood: 'Pinheiros', city: 'São Paulo', state: 'SP', lat: -23.5646, lng: -46.702 },
  tatuape: { neighborhood: 'Tatuapé', city: 'São Paulo', state: 'SP', lat: -23.5405, lng: -46.576 },
  santana: { neighborhood: 'Santana', city: 'São Paulo', state: 'SP', lat: -23.5023, lng: -46.6249 },
  guarulhos: { neighborhood: 'Downtown', city: 'Guarulhos', state: 'SP', lat: -23.4628, lng: -46.5333 },
  osasco: { neighborhood: 'Bela Vista', city: 'Osasco', state: 'SP', lat: -23.5324, lng: -46.7916 },
  copacabana: { neighborhood: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ', lat: -22.9711, lng: -43.1822 },
  tijuca: { neighborhood: 'Tijuca', city: 'Rio de Janeiro', state: 'RJ', lat: -22.9249, lng: -43.2277 },
  savassi: { neighborhood: 'Savassi', city: 'Belo Horizonte', state: 'MG', lat: -19.9386, lng: -43.9333 },
  pampulha: { neighborhood: 'Pampulha', city: 'Belo Horizonte', state: 'MG', lat: -19.8517, lng: -43.9782 },
  // No coordinates: exercises the "team without geolocation on file" path.
  itaquera: { neighborhood: 'Itaquera', city: 'São Paulo', state: 'SP' },
} satisfies Record<string, Region>

export const VENUES: Venue[] = [
  { id: 'v-01', name: 'Vila Mariana Field', address: '1200 Domingos de Morais St', region: REGIONS.vilaMariana },
  { id: 'v-02', name: 'Pinheiros Arena', address: '540 dos Pinheiros St', region: REGIONS.pinheiros },
  { id: 'v-03', name: 'Tatuapé Field', address: '830 Tuiuti St', region: REGIONS.tatuape },
  { id: 'v-04', name: 'Santana Stadium', address: '2100 Braz Leme Ave', region: REGIONS.santana },
  { id: 'v-05', name: 'Guarulhos Sports Complex', address: '700 Tiradentes Ave', region: REGIONS.guarulhos },
  { id: 'v-06', name: 'Bulldogs Field', address: '310 Antônio Agu St', region: REGIONS.osasco },
  { id: 'v-07', name: 'Vila Mariana Gym', address: '3500 Vergueiro St', region: REGIONS.vilaMariana },
  { id: 'v-08', name: 'Pinheiros Gym', address: '2100 Cardeal Arcoverde St', region: REGIONS.pinheiros },
  { id: 'v-09', name: 'Posto 6 Gym', address: '4200 Atlântica Ave', region: REGIONS.copacabana },
  { id: 'v-10', name: 'Savassi Gym', address: '1400 Pernambuco St', region: REGIONS.savassi },
  { id: 'v-11', name: 'Tijuca Court', address: '900 Conde de Bonfim St', region: REGIONS.tijuca },
  { id: 'v-12', name: 'Pampulha Gym', address: '3500 Otacílio Negrão de Lima Ave', region: REGIONS.pampulha },
  { id: 'v-13', name: 'Dragons Gym', address: '88 Dom Pedro II St', region: REGIONS.guarulhos },
]

// ── Managers ─────────────────────────────────────────────────────────────────

export const MANAGERS: Manager[] = [
  { id: 'm-01', username: 'walace', password: 'confrontos', name: 'Walace Silva', memberSince: '2021-03-01' },
  { id: 'm-02', username: 'ana', password: 'confrontos', name: 'Ana Prado', memberSince: '2021-08-17' },
  { id: 'm-03', username: 'bruno', password: 'confrontos', name: 'Bruno Aoki', memberSince: '2022-01-09' },
  { id: 'm-04', username: 'carla', password: 'confrontos', name: 'Carla Menezes', memberSince: '2022-05-23' },
  { id: 'm-05', username: 'diego', password: 'confrontos', name: 'Diego Nunes', memberSince: '2023-02-14' },
  // Manager with no teams: exercises the empty dashboard state and onboarding.
  { id: 'm-06', username: 'rookie', password: 'confrontos', name: 'Rita Campos', memberSince: '2026-07-30' },
]

// ── Teams ────────────────────────────────────────────────────────────────────

export const TEAMS: Team[] = [
  {
    id: 't-soc-01', name: 'Grêmio Vila Mariana', crestUrl: null,
    colors: { primary: '#0d47a1', secondary: '#ffffff' }, foundedOn: '2014-03-12',
    managerId: 'm-01', sport: 'soccer', gender: 'male', category: 'adult',
    style: 'competitive', region: REGIONS.vilaMariana, venueId: 'v-01',
  },
  {
    id: 't-soc-02', name: 'Atlético Pinheiros', crestUrl: null,
    colors: { primary: '#b71c1c', secondary: '#212121' }, foundedOn: '2009-07-21',
    managerId: 'm-02', sport: 'soccer', gender: 'male', category: 'adult',
    style: 'competitive', region: REGIONS.pinheiros, venueId: 'v-02',
  },
  {
    id: 't-soc-03', name: 'Tatuapé Football Club', crestUrl: null,
    colors: { primary: '#1b5e20', secondary: '#f9a825' }, foundedOn: '2016-05-02',
    managerId: 'm-03', sport: 'soccer', gender: 'mixed', category: 'adult',
    style: 'recreational', region: REGIONS.tatuape, venueId: 'v-03',
  },
  {
    id: 't-soc-04', name: 'Santana Athletic', crestUrl: null,
    colors: { primary: '#4a148c', secondary: '#e1bee7' }, foundedOn: '2018-09-30',
    managerId: 'm-04', sport: 'soccer', gender: 'male', category: 'u20',
    style: 'competitive', region: REGIONS.santana, venueId: 'v-04',
  },
  {
    id: 't-soc-05', name: 'Guarulhos United', crestUrl: null,
    colors: { primary: '#e65100', secondary: '#212121' }, foundedOn: '2005-02-18',
    managerId: 'm-05', sport: 'soccer', gender: 'male', category: 'masters',
    style: 'veterans', region: REGIONS.guarulhos, venueId: 'v-05',
  },
  {
    id: 't-soc-06', name: 'Osasco Bulldogs', crestUrl: null,
    colors: { primary: '#37474f', secondary: '#eceff1' }, foundedOn: '2019-11-08',
    managerId: 'm-02', sport: 'soccer', gender: 'male', category: 'u17',
    style: 'development', region: REGIONS.osasco, venueId: 'v-06',
  },
  {
    id: 't-soc-07', name: 'Itaquera Independent', crestUrl: null,
    colors: { primary: '#00838f', secondary: '#ffffff' }, foundedOn: '2021-01-16',
    managerId: 'm-05', sport: 'soccer', gender: 'mixed', category: 'adult',
    style: 'recreational', region: REGIONS.itaquera, venueId: null,
  },
  {
    id: 't-vol-01', name: 'Vila Mariana Volleyball', crestUrl: null,
    colors: { primary: '#00695c', secondary: '#b2dfdb' }, foundedOn: '2017-04-19',
    managerId: 'm-01', sport: 'volleyball', gender: 'female', category: 'adult',
    style: 'competitive', region: REGIONS.vilaMariana, venueId: 'v-07',
  },
  {
    id: 't-vol-02', name: 'Pinheiros Aces', crestUrl: null,
    colors: { primary: '#ad1457', secondary: '#f8bbd0' }, foundedOn: '2012-08-14',
    managerId: 'm-03', sport: 'volleyball', gender: 'female', category: 'adult',
    style: 'competitive', region: REGIONS.pinheiros, venueId: 'v-08',
  },
  {
    id: 't-vol-03', name: 'Copacabana Volleyball', crestUrl: null,
    colors: { primary: '#0277bd', secondary: '#ffe082' }, foundedOn: '2015-01-25',
    managerId: 'm-04', sport: 'volleyball', gender: 'female', category: 'adult',
    style: 'recreational', region: REGIONS.copacabana, venueId: 'v-09',
  },
  {
    id: 't-vol-04', name: 'Savassi Volleyball', crestUrl: null,
    colors: { primary: '#6a1b9a', secondary: '#ffffff' }, foundedOn: '2013-06-11',
    managerId: 'm-05', sport: 'volleyball', gender: 'female', category: 'u20',
    style: 'competitive', region: REGIONS.savassi, venueId: 'v-10',
  },
  {
    id: 't-bas-01', name: 'Vila Mariana Hoops', crestUrl: null,
    colors: { primary: '#ef6c00', secondary: '#212121' }, foundedOn: '2019-02-27',
    managerId: 'm-01', sport: 'basketball', gender: 'male', category: 'adult',
    style: 'competitive', region: REGIONS.vilaMariana, venueId: 'v-07',
  },
  {
    id: 't-bas-02', name: 'Tijuca Ballers', crestUrl: null,
    colors: { primary: '#283593', secondary: '#c5cae9' }, foundedOn: '2011-10-05',
    managerId: 'm-03', sport: 'basketball', gender: 'male', category: 'adult',
    style: 'competitive', region: REGIONS.tijuca, venueId: 'v-11',
  },
  {
    id: 't-bas-03', name: 'Pampulha Lakers', crestUrl: null,
    colors: { primary: '#f9a825', secondary: '#4a148c' }, foundedOn: '2014-12-01',
    managerId: 'm-04', sport: 'basketball', gender: 'mixed', category: 'adult',
    style: 'recreational', region: REGIONS.pampulha, venueId: 'v-12',
  },
  {
    id: 't-bas-04', name: 'Guarulhos Dragons', crestUrl: null,
    colors: { primary: '#c62828', secondary: '#212121' }, foundedOn: '2020-07-15',
    managerId: 'm-05', sport: 'basketball', gender: 'male', category: 'u17',
    style: 'development', region: REGIONS.guarulhos, venueId: 'v-13',
  },
]

// ── Deterministic helpers ────────────────────────────────────────────────────

/** Stable hash (32-bit FNV-1a) used as the source of pseudo-randomness. */
function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return Math.abs(h >>> 0)
}

function pick(seed: string, min: number, max: number): number {
  const range = max - min + 1
  return min + (hash(seed) % range)
}

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Builds an ISO string with an explicit Brazil offset, so it never depends on the host. */
function dateTime(day: string, time: string): string {
  return `${day}T${time}:00-03:00`
}

// ── Rosters ──────────────────────────────────────────────────────────────────

const FIRST_NAMES = [
  'Alex', 'Bruno', 'Caio', 'Diego', 'Enzo', 'Fábio', 'Gabriel', 'Heitor', 'Igor', 'João',
  'Kauê', 'Lucas', 'Murilo', 'Nícolas', 'Otávio', 'Pedro', 'Rafael', 'Samuel', 'Thiago', 'Vitor',
  'Ana', 'Bianca', 'Carla', 'Daniela', 'Elisa', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Júlia',
  'Karina', 'Lorena', 'Mariana', 'Natália', 'Olívia', 'Paula', 'Renata', 'Sofia', 'Tainá', 'Valentina',
]

const LAST_NAMES = [
  'Almeida', 'Barbosa', 'Camargo', 'Duarte', 'Esteves', 'Ferreira', 'Gomes', 'Henriques',
  'Ito', 'Jardim', 'Klein', 'Lima', 'Moraes', 'Nogueira', 'Oliveira', 'Pacheco', 'Queiroz',
  'Ramos', 'Santos', 'Teixeira', 'Uchôa', 'Vieira', 'Xavier', 'Zanetti',
]

const BIRTH_YEARS: Record<string, [number, number]> = {
  u15: [2011, 2012],
  u17: [2009, 2010],
  u20: [2006, 2008],
  adult: [1995, 2003],
  masters: [1979, 1988],
}

function athleteName(seed: string, index: number, female: boolean): string {
  const base = hash(`${seed}:${index}`)
  // The first half of the list is male, the second female; mixed teams blend both.
  const pool = female ? FIRST_NAMES.slice(20) : FIRST_NAMES.slice(0, 20)
  const first = pool[base % pool.length]!
  const last = LAST_NAMES[(base >>> 5) % LAST_NAMES.length]!
  return `${first} ${last}`
}

function generateRoster(team: Team): Athlete[] {
  const rules = rulesFor(team.sport)
  const size = rules.roster.min + (hash(team.id) % 4)
  const [firstYear, lastYear] = BIRTH_YEARS[team.category] ?? [1995, 2003]

  return Array.from({ length: size }, (_, i) => {
    const female = team.gender === 'female' || (team.gender === 'mixed' && i % 2 === 1)
    const year = pick(`${team.id}:year:${i}`, firstYear, lastYear)
    const month = pick(`${team.id}:month:${i}`, 1, 12)
    const day = pick(`${team.id}:day:${i}`, 1, 28)
    return {
      id: `${team.id}-a${String(i + 1).padStart(2, '0')}`,
      teamId: team.id,
      name: athleteName(team.id, i, female),
      position: rules.positions[i % rules.positions.length]!,
      number: i + 1,
      birthDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    }
  })
}

export const ATHLETES: Athlete[] = TEAMS.flatMap(generateRoster)

/**
 * Free agents: real athletes without a club, available to sign on the roster
 * screen. Generated from each sport's positions.
 */
export const FREE_AGENTS: Athlete[] = (['soccer', 'volleyball', 'basketball'] as Sport[]).flatMap(
  (sport) => {
    const positions = rulesFor(sport).positions
    return positions.map((position, i) => {
      const seed = `free:${sport}:${i}`
      const female = i % 2 === 1
      return {
        id: `fa-${sport}-${String(i + 1).padStart(2, '0')}`,
        teamId: null,
        name: athleteName(seed, i, female),
        position,
        number: 0,
        birthDate: `${pick(`${seed}:year`, 1994, 2005)}-${String(pick(`${seed}:month`, 1, 12)).padStart(2, '0')}-${String(pick(`${seed}:day`, 1, 28)).padStart(2, '0')}`,
      }
    })
  },
)

// ── Competitions and matches ─────────────────────────────────────────────────

interface CompetitionSeed {
  id: string
  slug: string
  name: string
  sport: Sport
  teamIds: string[]
  currentRound: number
  /** Day (YYYY-MM-DD) of round 1. */
  start: string
}

const SEEDS: CompetitionSeed[] = [
  {
    id: 'cp-soc-2026',
    slug: 'soc',
    name: 'Confrontos Soccer League',
    sport: 'soccer',
    teamIds: ['t-soc-01', 't-soc-02', 't-soc-03', 't-soc-04', 't-soc-05', 't-soc-06'],
    currentRound: 7,
    start: '2026-06-27',
  },
  {
    id: 'cp-vol-2026',
    slug: 'vol',
    name: 'Confrontos Volleyball League',
    sport: 'volleyball',
    teamIds: ['t-vol-01', 't-vol-02', 't-vol-03', 't-vol-04'],
    currentRound: 4,
    start: '2026-07-19',
  },
  {
    id: 'cp-bas-2026',
    slug: 'bas',
    name: 'Confrontos Basketball League',
    sport: 'basketball',
    teamIds: ['t-bas-01', 't-bas-02', 't-bas-03', 't-bas-04'],
    currentRound: 5,
    start: '2026-07-13',
  },
]

/**
 * Home-and-away schedule built with the circle method (round robin).
 * Returns, for each round, the [homeId, awayId] pairs.
 */
function doubleRoundRobin(teamIds: string[]): [string, string][][] {
  const teams = [...teamIds]
  const n = teams.length
  const firstLeg: [string, string][][] = []

  for (let r = 0; r < n - 1; r++) {
    const fixtures: [string, string][] = []
    for (let i = 0; i < n / 2; i++) {
      const home = teams[i]!
      const away = teams[n - 1 - i]!
      // Alternate the home side every round so the schedule is not biased.
      fixtures.push(r % 2 === 0 ? [home, away] : [away, home])
    }
    firstLeg.push(fixtures)
    // Rotate, keeping the first team fixed.
    teams.splice(1, 0, teams.pop()!)
  }

  const secondLeg = firstLeg.map((fixtures) =>
    fixtures.map(([home, away]) => [away, home] as [string, string]),
  )
  return [...firstLeg, ...secondLeg]
}

/** A plausible score for the sport, derived only from the seed. */
export function simulatedScore(sport: Sport, seed: string): Score {
  if (sport === 'volleyball') {
    const homeWins = hash(`${seed}:w`) % 2 === 0
    const loserSets = pick(`${seed}:sets`, 0, 2)
    return homeWins ? { home: 3, away: loserSets } : { home: loserSets, away: 3 }
  }

  if (sport === 'basketball') {
    const home = pick(`${seed}:h`, 58, 99)
    let away = pick(`${seed}:a`, 58, 99)
    // Basketball has no draw.
    if (away === home) away += hash(seed) % 2 === 0 ? 2 : -2
    return { home, away }
  }

  return {
    home: pick(`${seed}:h`, 0, 4),
    away: pick(`${seed}:a`, 0, 4),
  }
}

const KICKOFF_TIMES = ['15:00', '17:00', '19:00']

function generateCompetition(seed: CompetitionSeed): {
  competition: Competition
  matches: Match[]
} {
  const rounds = doubleRoundRobin(seed.teamIds)
  const matches: Match[] = []

  rounds.forEach((fixtures, index) => {
    const round = index + 1
    const day = addDays(seed.start, index * 7)

    fixtures.forEach(([homeId, awayId], slot) => {
      const id = `mt-${seed.slug}-r${String(round).padStart(2, '0')}-${slot + 1}`
      const home = TEAMS.find((team) => team.id === homeId)!

      let status: Match['status'] = 'scheduled'
      if (round < seed.currentRound) status = 'finished'
      // In the current round the first fixture is live and the second is already
      // finished: that is what gives the round screen something to update live.
      else if (round === seed.currentRound) {
        status = slot === 0 ? 'live' : slot === 1 ? 'finished' : 'scheduled'
      }

      const finalScore = simulatedScore(seed.sport, id)
      const score: Score | null =
        status === 'finished'
          ? finalScore
          : status === 'live'
            ? // A live match starts partial: the score walks toward the final one.
              { home: Math.max(0, finalScore.home - 1), away: Math.max(0, finalScore.away - 1) }
            : null

      matches.push({
        id,
        sport: seed.sport,
        kind: 'official',
        competitionId: seed.id,
        round,
        homeId,
        awayId,
        date: dateTime(day, KICKOFF_TIMES[slot % KICKOFF_TIMES.length]!),
        venueId: home.venueId,
        status,
        score,
      })
    })
  })

  return {
    competition: {
      id: seed.id,
      name: seed.name,
      sport: seed.sport,
      season: 2026,
      currentRound: seed.currentRound,
      totalRounds: rounds.length,
      teamIds: seed.teamIds,
    },
    matches,
  }
}

const GENERATED = SEEDS.map(generateCompetition)

export const COMPETITIONS: Competition[] = GENERATED.map((entry) => entry.competition)

const OFFICIAL_MATCHES: Match[] = GENERATED.flatMap((entry) => entry.matches)

/** Friendlies born from challenges that were already accepted. */
const FRIENDLIES: Match[] = [
  {
    id: 'mt-fr-01', sport: 'soccer', kind: 'friendly', competitionId: null, round: null,
    homeId: 't-soc-05', awayId: 't-soc-01', date: dateTime('2026-08-22', '10:00'),
    venueId: 'v-05', status: 'scheduled', score: null,
  },
  {
    id: 'mt-fr-02', sport: 'volleyball', kind: 'friendly', competitionId: null, round: null,
    homeId: 't-vol-02', awayId: 't-vol-01', date: dateTime('2026-07-11', '16:00'),
    venueId: 'v-08', status: 'finished', score: { home: 1, away: 3 },
  },
  {
    id: 'mt-fr-03', sport: 'basketball', kind: 'friendly', competitionId: null, round: null,
    homeId: 't-bas-01', awayId: 't-bas-04', date: dateTime('2026-06-20', '11:00'),
    venueId: 'v-07', status: 'finished', score: { home: 88, away: 71 },
  },
  {
    id: 'mt-fr-04', sport: 'soccer', kind: 'friendly', competitionId: null, round: null,
    homeId: 't-soc-01', awayId: 't-soc-07', date: dateTime('2026-09-05', '09:00'),
    venueId: 'v-01', status: 'scheduled', score: null,
  },
]

export const MATCHES: Match[] = [...OFFICIAL_MATCHES, ...FRIENDLIES]

// ── Challenges ───────────────────────────────────────────────────────────────

export const CHALLENGES: Challenge[] = [
  {
    id: 'ch-01', challengerId: 't-soc-02', challengedId: 't-soc-01',
    date: dateTime('2026-08-29', '10:00'), venueId: 'v-02',
    message: 'Warm-up friendly before the second leg. The ball is ours.',
    status: 'pending', reason: null, createdAt: '2026-08-05T13:20:00-03:00', matchId: null,
  },
  {
    id: 'ch-02', challengerId: 't-bas-03', challengedId: 't-bas-01',
    date: dateTime('2026-09-12', '19:00'), venueId: 'v-12',
    message: 'Can you come to Pampulha? Court is booked.',
    status: 'pending', reason: null, createdAt: '2026-08-07T09:05:00-03:00', matchId: null,
  },
  {
    id: 'ch-03', challengerId: 't-vol-01', challengedId: 't-vol-03',
    date: dateTime('2026-09-19', '15:00'), venueId: 'v-07',
    message: 'Up for a friendly in São Paulo?',
    status: 'pending', reason: null, createdAt: '2026-08-08T20:40:00-03:00', matchId: null,
  },
  {
    id: 'ch-04', challengerId: 't-soc-05', challengedId: 't-soc-01',
    date: dateTime('2026-08-22', '10:00'), venueId: 'v-05',
    message: 'The veterans derby, same as last year.',
    status: 'accepted', reason: null, createdAt: '2026-07-28T18:00:00-03:00', matchId: 'mt-fr-01',
  },
  {
    id: 'ch-05', challengerId: 't-soc-03', challengedId: 't-soc-01',
    date: dateTime('2026-08-15', '08:00'), venueId: 'v-03',
    message: 'Does Saturday morning work?',
    status: 'declined', reason: 'We already have a league fixture that weekend.',
    createdAt: '2026-07-30T11:15:00-03:00', matchId: null,
  },
  {
    id: 'ch-06', challengerId: 't-vol-02', challengedId: 't-vol-01',
    date: dateTime('2026-07-11', '16:00'), venueId: 'v-08',
    message: 'Rematch of last year’s final.',
    status: 'accepted', reason: null, createdAt: '2026-06-25T14:10:00-03:00', matchId: 'mt-fr-02',
  },
]

// ── Reviews ──────────────────────────────────────────────────────────────────

/** Latest finished match between two teams — the basis for eligibility. */
function matchBetween(teamA: string, teamB: string): Match | undefined {
  return MATCHES.filter(
    (match) =>
      match.status === 'finished' &&
      ((match.homeId === teamA && match.awayId === teamB) ||
        (match.homeId === teamB && match.awayId === teamA)),
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
}

interface ReviewSeed {
  id: string
  teamId: string
  authorTeamId: string
  rating: number
  comment: string
  createdAt: string
}

const REVIEW_SEEDS: ReviewSeed[] = [
  {
    id: 'rv-01', teamId: 't-vol-01', authorTeamId: 't-vol-02', rating: 5,
    comment: 'Spotless gym and a team that showed up right on time. Hard, clean game.',
    createdAt: '2026-07-12T09:00:00-03:00',
  },
  {
    id: 'rv-02', teamId: 't-soc-01', authorTeamId: 't-soc-05', rating: 4,
    comment: 'Pitch in good condition. We should have agreed on refereeing gear beforehand.',
    createdAt: '2026-07-06T21:30:00-03:00',
  },
  {
    id: 'rv-03', teamId: 't-soc-01', authorTeamId: 't-soc-03', rating: 5,
    comment: 'Excellent hosts, no trouble on or off the pitch.',
    createdAt: '2026-07-20T10:12:00-03:00',
  },
  {
    id: 'rv-04', teamId: 't-soc-02', authorTeamId: 't-soc-01', rating: 3,
    comment: 'Good technical level, but the game kicked off 40 minutes late.',
    createdAt: '2026-07-15T19:45:00-03:00',
  },
  {
    id: 'rv-05', teamId: 't-bas-01', authorTeamId: 't-bas-04', rating: 5,
    comment: 'Best court we played on this season. We will be back.',
    createdAt: '2026-06-21T12:00:00-03:00',
  },
  {
    id: 'rv-06', teamId: 't-bas-02', authorTeamId: 't-bas-03', rating: 4,
    comment: 'Competitive, well-organized team; the scoreline was fair.',
    createdAt: '2026-07-27T18:20:00-03:00',
  },
]

export const REVIEWS: Review[] = REVIEW_SEEDS.flatMap((seed) => {
  const match = matchBetween(seed.teamId, seed.authorTeamId)
  const author = TEAMS.find((team) => team.id === seed.authorTeamId)
  if (!match || !author) return []
  return [
    {
      id: seed.id,
      teamId: seed.teamId,
      authorManagerId: author.managerId,
      authorTeamId: seed.authorTeamId,
      matchId: match.id,
      rating: seed.rating,
      comment: seed.comment,
      createdAt: seed.createdAt,
      flagged: false,
    },
  ]
})
