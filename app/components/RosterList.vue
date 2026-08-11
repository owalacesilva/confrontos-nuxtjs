<script setup lang="ts">
import { rulesFor } from '~/data/rules'
import { ageOn, groupByPosition, isRosterIncomplete } from '~/utils/roster'
import type { Team } from '~/types'

const props = withDefaults(defineProps<{ team: Team; editable?: boolean }>(), { editable: false })

const { rosterOf, freeAgents, signAthlete, createAthlete, releaseAthlete } = useRoster()
const { notify } = useNotifications()

const rules = computed(() => rulesFor(props.team.sport))
const roster = computed(() => rosterOf(props.team.id))
const groups = computed(() => groupByPosition(props.team, roster.value))
const incomplete = computed(() => isRosterIncomplete(props.team, roster.value))
const reference = now()

const showForm = ref(false)
const mode = ref<'market' | 'new'>('market')
const errors = ref<string[]>([])
const saving = ref(false)

const agentSearch = ref('')
const agents = computed(() => freeAgents(props.team, agentSearch.value))
const selectedAgentId = ref('')

function firstFreeNumber(): number {
  const taken = new Set(roster.value.map((athlete) => athlete.number))
  for (let n = 1; n <= 99; n++) if (!taken.has(n)) return n
  return 0
}

const signingNumber = ref(1)
const newAthlete = reactive({ name: '', position: '', number: 1, birthDate: '' })

watch(
  () => props.team.id,
  () => {
    newAthlete.position = rules.value.positions[0] ?? ''
    signingNumber.value = firstFreeNumber()
    newAthlete.number = signingNumber.value
  },
  { immediate: true },
)

function openForm(): void {
  errors.value = []
  signingNumber.value = firstFreeNumber()
  newAthlete.number = signingNumber.value
  showForm.value = true
}

async function sign(): Promise<void> {
  errors.value = []
  if (!selectedAgentId.value) {
    errors.value = ['Pick an athlete from the list.']
    return
  }
  saving.value = true
  try {
    const result = await signAthlete(props.team, selectedAgentId.value, signingNumber.value)
    if (!result.ok) {
      errors.value = result.errors
      return
    }
    notify('Athlete signed to the roster.', 'success')
    selectedAgentId.value = ''
    signingNumber.value = firstFreeNumber()
  } finally {
    saving.value = false
  }
}

async function add(): Promise<void> {
  errors.value = []
  saving.value = true
  try {
    const result = await createAthlete(props.team, { ...newAthlete })
    if (!result.ok) {
      errors.value = result.errors
      return
    }
    notify('Athlete added to the roster.', 'success')
    newAthlete.name = ''
    newAthlete.birthDate = ''
    newAthlete.number = firstFreeNumber()
  } finally {
    saving.value = false
  }
}

async function release(athleteId: string, name: string): Promise<void> {
  if (typeof window !== 'undefined' && !window.confirm(`Release ${name} from the roster?`)) return
  await releaseAthlete(athleteId)
  notify(`${name} is back on the market.`, 'info')
}
</script>

<template>
  <section aria-label="Team roster">
    <div class="top">
      <p class="summary">
        <strong>{{ roster.length }}</strong> athletes signed
        <span class="grey-text">({{ rules.name }} allows up to {{ rules.roster.max }})</span>
      </p>
      <button v-if="editable && !showForm" type="button" class="btn accent" @click="openForm">
        <i class="material-icons left" aria-hidden="true">person_add</i>Sign athlete
      </button>
    </div>

    <div v-if="incomplete" class="callout" style="margin-bottom: 16px">
      Roster below the minimum of {{ rules.roster.min }} athletes required to play {{ rules.name }}.
    </div>

    <div v-if="editable && showForm" class="panel" style="margin-bottom: 20px">
      <div class="mode-tabs">
        <button type="button" class="btn-flat" :class="{ active: mode === 'market' }" @click="mode = 'market'">
          Search the market
        </button>
        <button type="button" class="btn-flat" :class="{ active: mode === 'new' }" @click="mode = 'new'">
          Register athlete
        </button>
        <button type="button" class="btn-flat right" @click="showForm = false">Close</button>
      </div>

      <div v-if="mode === 'market'" class="row" style="margin-bottom: 0">
        <div class="col s12 m5">
          <label class="field-label" for="agent-search">Athletes without a club</label>
          <input
            id="agent-search"
            v-model="agentSearch"
            type="search"
            class="browser-default"
            placeholder="Search by name"
            style="height: 42px"
          >
        </div>
        <div class="col s12 m5">
          <label class="field-label" for="agent-select">Athlete</label>
          <select id="agent-select" v-model="selectedAgentId" class="browser-default">
            <option value="">Pick an athlete</option>
            <option v-for="athlete in agents" :key="athlete.id" :value="athlete.id">
              {{ athlete.name }} — {{ athlete.position }}
            </option>
          </select>
          <small v-if="agents.length === 0" class="grey-text">
            No free agent plays a {{ rules.name }} position.
          </small>
        </div>
        <div class="col s6 m2">
          <label class="field-label" for="signing-number">Number</label>
          <input
            id="signing-number"
            v-model.number="signingNumber"
            type="number"
            min="1"
            max="99"
            class="browser-default"
            style="height: 42px"
          >
        </div>
        <div class="col s12">
          <button type="button" class="btn" :class="{ 'is-disabled': saving }" :disabled="saving" @click="sign">
            {{ saving ? 'Signing…' : 'Sign to roster' }}
          </button>
        </div>
      </div>

      <div v-else class="row" style="margin-bottom: 0">
        <div class="col s12 m4">
          <label class="field-label" for="new-name">Name</label>
          <input id="new-name" v-model="newAthlete.name" type="text" class="browser-default" style="height: 42px">
        </div>
        <div class="col s12 m3">
          <label class="field-label" for="new-position">Position</label>
          <select id="new-position" v-model="newAthlete.position" class="browser-default">
            <option v-for="position in rules.positions" :key="position" :value="position">{{ position }}</option>
          </select>
        </div>
        <div class="col s6 m2">
          <label class="field-label" for="new-number">Number</label>
          <input id="new-number" v-model.number="newAthlete.number" type="number" min="1" max="99" class="browser-default" style="height: 42px">
        </div>
        <div class="col s6 m3">
          <label class="field-label" for="new-birth">Date of birth</label>
          <input id="new-birth" v-model="newAthlete.birthDate" type="date" class="browser-default" style="height: 42px">
        </div>
        <div class="col s12">
          <button type="button" class="btn" :class="{ 'is-disabled': saving }" :disabled="saving" @click="add">
            {{ saving ? 'Saving…' : 'Add to roster' }}
          </button>
        </div>
      </div>

      <div v-if="errors.length" class="callout error" style="margin-top: 12px">
        <ul class="error-list">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>
    </div>

    <EmptyState
      v-if="roster.length === 0"
      icon="groups"
      title="Empty roster"
      :description="editable ? 'Sign athletes to compete in leagues and friendlies.' : 'This club has not published its roster yet.'"
    >
      <button v-if="editable" type="button" class="btn accent" @click="openForm">
        Sign the first athlete
      </button>
    </EmptyState>

    <div v-for="group in groups" :key="group.position" class="group">
      <h3 class="group-title">{{ group.position }} <span class="grey-text">({{ group.athletes.length }})</span></h3>
      <ul class="collection">
        <li v-for="athlete in group.athletes" :key="athlete.id" class="collection-item athlete-row">
          <span class="number">{{ athlete.number }}</span>
          <span class="name">{{ athlete.name }}</span>
          <span class="age grey-text">{{ ageOn(athlete.birthDate, reference) }} yrs</span>
          <button
            v-if="editable"
            type="button"
            class="btn-flat remove"
            :aria-label="`Release ${athlete.name}`"
            @click="release(athlete.id, athlete.name)"
          >
            <i class="material-icons" aria-hidden="true">person_remove</i>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.summary {
  margin: 0;
}

.mode-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 8px;
}

.mode-tabs .active {
  color: var(--primary);
  box-shadow: inset 0 -3px 0 var(--accent);
}

.group-title {
  font-size: 1rem;
  margin: 18px 0 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.athlete-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--surface-alt);
  font-weight: 700;
  font-size: 0.85rem;
  flex: 0 0 auto;
}

.name {
  font-weight: 500;
  flex: 1 1 auto;
}

.age {
  font-size: 0.84rem;
}

.remove {
  padding: 0 8px;
}
</style>
