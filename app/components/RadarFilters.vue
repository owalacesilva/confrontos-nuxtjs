<script setup lang="ts">
import { CATEGORIES, GENDERS, SPORTS, STYLES, sportLabel } from '~/data/rules'
import { EMPTY_FILTER, hasActiveFilter } from '~/utils/radar'
import { formatRegion } from '~/utils/text'
import type { RadarFilter, Region } from '~/types'

const props = defineProps<{ total: number }>()
const filter = defineModel<RadarFilter>({ required: true })

const { teams } = useTeams()
const {
  status: geoStatus,
  message: geoMessage,
  setManualOrigin,
  clearOrigin,
  locateMe,
} = useGeolocation()

/** Options come from the data, not from a hardcoded list. */
const states = computed(() => [...new Set(teams.value.map((team) => team.region.state))].sort())

const cities = computed(() => {
  const inState = filter.value.state
    ? teams.value.filter((team) => team.region.state === filter.value.state)
    : teams.value
  return [...new Set(inState.map((team) => team.region.city))].sort((a, b) => a.localeCompare(b, 'en'))
})

const neighborhoodsWithCoordinates = computed<Region[]>(() => {
  const seen = new Set<string>()
  return teams.value
    .map((team) => team.region)
    .filter((region) => typeof region.lat === 'number' && typeof region.lng === 'number')
    .filter((region) => {
      const key = `${region.neighborhood}|${region.city}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => a.city.localeCompare(b.city, 'en'))
})

const manualReference = ref('')

watch(manualReference, (value) => {
  const region = neighborhoodsWithCoordinates.value.find(
    (candidate) => `${candidate.neighborhood}|${candidate.city}` === value,
  )
  if (region) setManualOrigin(region)
})

const filtering = computed(() => hasActiveFilter(filter.value))

function clear(): void {
  filter.value = { ...EMPTY_FILTER }
  manualReference.value = ''
  clearOrigin()
}

async function locate(): Promise<void> {
  await locateMe()
}
</script>

<template>
  <section class="panel" aria-label="Opponent search filters">
    <div class="row" style="margin-bottom: 0">
      <div class="col s12 m6 l3">
        <label class="field-label" for="filter-search">Team name</label>
        <input
          id="filter-search"
          v-model="filter.search"
          type="search"
          class="browser-default"
          placeholder="Search by name"
          style="height: 42px"
        >
      </div>

      <div class="col s12 m6 l3">
        <label class="field-label" for="filter-sport">Sport</label>
        <select id="filter-sport" v-model="filter.sport" class="browser-default">
          <option value="">All</option>
          <option v-for="sport in SPORTS" :key="sport" :value="sport">{{ sportLabel(sport) }}</option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="field-label" for="filter-state">State</label>
        <select id="filter-state" v-model="filter.state" class="browser-default">
          <option value="">All</option>
          <option v-for="state in states" :key="state" :value="state">{{ state }}</option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="field-label" for="filter-city">City</label>
        <select id="filter-city" v-model="filter.city" class="browser-default">
          <option value="">All</option>
          <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
        </select>
      </div>

      <div class="col s12 m6 l2">
        <label class="field-label" for="filter-neighborhood">Neighborhood</label>
        <input
          id="filter-neighborhood"
          v-model="filter.neighborhood"
          type="search"
          class="browser-default"
          placeholder="Neighborhood"
          style="height: 42px"
        >
      </div>
    </div>

    <div class="row" style="margin-bottom: 0">
      <div class="col s12 m4 l3">
        <label class="field-label" for="filter-style">Team style</label>
        <select id="filter-style" v-model="filter.style" class="browser-default">
          <option value="">All</option>
          <option v-for="style in STYLES" :key="style.value" :value="style.value">
            {{ style.label }}
          </option>
        </select>
      </div>

      <div class="col s6 m4 l2">
        <label class="field-label" for="filter-category">Category</label>
        <select id="filter-category" v-model="filter.category" class="browser-default">
          <option value="">All</option>
          <option v-for="category in CATEGORIES" :key="category.value" :value="category.value">
            {{ category.label }}
          </option>
        </select>
      </div>

      <div class="col s6 m4 l2">
        <label class="field-label" for="filter-gender">Division</label>
        <select id="filter-gender" v-model="filter.gender" class="browser-default">
          <option value="">All</option>
          <option v-for="gender in GENDERS" :key="gender.value" :value="gender.value">
            {{ gender.label }}
          </option>
        </select>
      </div>

      <div class="col s6 m6 l2">
        <label class="field-label" for="filter-radius">Radius</label>
        <select id="filter-radius" v-model.number="filter.radiusKm" class="browser-default">
          <option :value="0">No limit</option>
          <option :value="5">Up to 5 km</option>
          <option :value="15">Up to 15 km</option>
          <option :value="50">Up to 50 km</option>
        </select>
      </div>

      <div class="col s6 m6 l3" style="display: flex; align-items: flex-end; gap: 8px">
        <button type="button" class="btn-flat" @click="locate">
          <i class="material-icons left" aria-hidden="true">my_location</i>Near me
        </button>
        <button v-if="filtering" type="button" class="btn-flat" @click="clear">Clear</button>
      </div>
    </div>

    <!-- Without GPS permission, proximity is still possible by neighborhood. -->
    <div v-if="geoStatus === 'denied' || geoStatus === 'unavailable'" class="callout" style="margin-top: 12px">
      <p style="margin: 0 0 8px">{{ geoMessage }}</p>
      <label class="field-label" for="filter-reference">Reference neighborhood</label>
      <select id="filter-reference" v-model="manualReference" class="browser-default" style="max-width: 340px">
        <option value="">Pick a neighborhood</option>
        <option
          v-for="region in neighborhoodsWithCoordinates"
          :key="`${region.neighborhood}|${region.city}`"
          :value="`${region.neighborhood}|${region.city}`"
        >
          {{ formatRegion(region) }}
        </option>
      </select>
    </div>

    <p v-else-if="geoMessage" class="grey-text" style="margin: 12px 0 0; font-size: 0.86rem">
      {{ geoMessage }}
    </p>

    <p class="counter" aria-live="polite">
      <strong>{{ props.total }}</strong>
      {{ props.total === 1 ? 'team found' : 'teams found' }}
    </p>
  </section>
</template>

<style scoped>
.counter {
  margin: 14px 0 0;
  color: var(--text-muted);
  font-size: 0.9rem;
}
</style>
