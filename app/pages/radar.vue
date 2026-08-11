<script setup lang="ts">
import { sortByProximity, withinRadius } from '~/utils/geo'
import { filterTeams, filterToQuery, queryToFilter } from '~/utils/radar'
import type { RadarFilter, Team } from '~/types'

useSeoMeta({ title: 'Find Opponents' })

const route = useRoute()
const router = useRouter()

const { teams } = useTeams()
const { activeTeam } = useActiveTeam()
const { origin } = useGeolocation()

/** The filter is born from the query string: a search link is shareable and restorable. */
const filter = ref<RadarFilter>(queryToFilter(route.query))
const appliedSearch = ref(filter.value.search)
const loading = ref(true)
const perPage = 12
const visible = ref(perPage)

let timer: ReturnType<typeof setTimeout> | null = null

// Debounce only the free-text field: the selects apply immediately.
watch(
  () => filter.value.search,
  (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      appliedSearch.value = value
    }, 250)
  },
)

watch(
  filter,
  (value) => {
    visible.value = perPage
    router.replace({ query: filterToQuery(value) })
  },
  { deep: true },
)

onMounted(() => {
  // The first render shows a skeleton: this is where an API call would go.
  setTimeout(() => {
    loading.value = false
  }, 220)
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

/** The team being managed never shows up as its own opponent. */
const candidates = computed<Team[]>(() =>
  teams.value.filter((team) => team.id !== activeTeam.value?.id),
)

const results = computed(() => {
  const filtered = filterTeams(candidates.value, { ...filter.value, search: appliedSearch.value })
  return withinRadius(sortByProximity(filtered, origin.value), filter.value.radiusKm)
})

const page = computed(() => results.value.slice(0, visible.value))
const remaining = computed(() => Math.max(0, results.value.length - visible.value))

const opponent = ref<Team | null>(null)
const challengeOpen = ref(false)

function challenge(team: Team): void {
  opponent.value = team
  challengeOpen.value = true
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Find Opponents</h1>
        <p>Radar of member teams: find clubs in your area and set up a friendly.</p>
      </div>
    </div>

    <RadarFilters v-model="filter" :total="results.length" />

    <div v-if="loading" class="row" style="margin-top: 18px">
      <div v-for="i in 6" :key="i" class="col s12 m6 l4">
        <div class="skeleton" style="height: 210px" />
      </div>
    </div>

    <template v-else>
      <EmptyState
        v-if="results.length === 0"
        icon="travel_explore"
        title="No team found"
        description="Try widening the search: drop the radius, change the city, or clear the category and style filters."
      />

      <div v-else class="row" style="margin-top: 18px">
        <div v-for="item in page" :key="item.team.id" class="col s12 m6 l4">
          <TeamCard :team="item.team" :distance-km="item.distanceKm">
            <template #actions>
              <button type="button" class="btn-flat" data-cy="challenge-team" @click="challenge(item.team)">
                <i class="material-icons left" aria-hidden="true">sports_kabaddi</i>Challenge
              </button>
              <NuxtLink :to="`/teams/${item.team.id}`" class="btn-flat">View profile</NuxtLink>
            </template>
          </TeamCard>
        </div>
      </div>

      <div v-if="remaining > 0" style="text-align: center; margin-top: 8px">
        <button type="button" class="btn-flat" @click="visible += perPage">
          Load more ({{ remaining }} {{ remaining === 1 ? 'team' : 'teams' }})
        </button>
      </div>
    </template>

    <ChallengeModal v-model:open="challengeOpen" :opponent="opponent" />
  </div>
</template>
