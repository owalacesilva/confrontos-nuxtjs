<script setup lang="ts">
import { CATEGORIES, GENDERS, SPORTS, STYLES, sportLabel } from '~/data/rules'
import type { Team, TeamInput } from '~/types'

/**
 * Multi-step team creation/editing.
 *
 * Validation is per step: it does not advance with an invalid required field,
 * but going back never loses what was already filled in (the form is a single
 * reactive object).
 */
const props = withDefaults(defineProps<{ team?: Team | null; saving?: boolean }>(), {
  team: null,
  saving: false,
})

const emit = defineEmits<{ save: [TeamInput] }>()

const { venues } = useTeams()

const MAX_SIZE_KB = 200
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']

function initialState(): TeamInput {
  if (props.team) {
    const { id: _id, managerId: _managerId, ...rest } = props.team
    return JSON.parse(JSON.stringify(rest)) as TeamInput
  }
  return {
    name: '',
    crestUrl: null,
    colors: { primary: '#0b3d91', secondary: '#ffffff' },
    foundedOn: '',
    sport: 'soccer',
    gender: 'male',
    category: 'adult',
    style: 'competitive',
    region: { neighborhood: '', city: '', state: '' },
    venueId: null,
  }
}

const form = reactive<TeamInput>(initialState())
const crestError = ref<string | null>(null)
const showErrors = ref(false)
const step = ref(0)

const STEPS = [
  { title: 'Identity', icon: 'badge' },
  { title: 'Segmentation', icon: 'category' },
  { title: 'Region', icon: 'place' },
  { title: 'Home ground', icon: 'stadium' },
  { title: 'Review', icon: 'fact_check' },
]

const HEX = /^#[0-9a-fA-F]{6}$/

function validateIdentity(): string[] {
  const errors: string[] = []
  if (form.name.trim().length < 3) errors.push('The official name needs at least 3 characters.')
  if (!form.foundedOn) errors.push('Enter the founding date.')
  else if (new Date(form.foundedOn).getTime() > Date.now()) {
    errors.push('The founding date cannot be in the future.')
  }
  if (!HEX.test(form.colors.primary) || !HEX.test(form.colors.secondary)) {
    errors.push('Pick both official colors.')
  }
  return errors
}

function validateSegmentation(): string[] {
  const errors: string[] = []
  if (!SPORTS.includes(form.sport)) errors.push('Pick the sport.')
  if (!GENDERS.some((g) => g.value === form.gender)) errors.push("Pick the team's division.")
  if (!CATEGORIES.some((c) => c.value === form.category)) errors.push('Pick the category.')
  if (!STYLES.some((s) => s.value === form.style)) errors.push('Pick the team style.')
  return errors
}

function validateRegion(): string[] {
  const errors: string[] = []
  if (!form.region.neighborhood.trim()) errors.push('Enter the neighborhood.')
  if (!form.region.city.trim()) errors.push('Enter the city.')
  if (!/^[A-Za-z]{2}$/.test(form.region.state.trim())) errors.push('The state must have two letters.')
  return errors
}

const validators = [validateIdentity, validateSegmentation, validateRegion, () => [], () => []]

const stepErrors = computed(() => validators[step.value]!())
const allErrors = computed(() => validators.flatMap((validate) => validate()))

/** Preview of the card exactly as the club will appear on the platform. */
const preview = computed<Team>(() => ({
  ...JSON.parse(JSON.stringify(form)),
  id: 'preview',
  managerId: props.team?.managerId ?? '',
  name: form.name.trim() || 'Team name',
}))

function readCrest(event: Event): void {
  crestError.value = null
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (!ACCEPTED_TYPES.includes(file.type)) {
    crestError.value = 'Unsupported format. Use PNG, JPG, WEBP or SVG.'
    return
  }
  if (file.size > MAX_SIZE_KB * 1024) {
    crestError.value = `Image too large (${Math.round(file.size / 1024)} KB). The limit is ${MAX_SIZE_KB} KB.`
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    form.crestUrl = typeof reader.result === 'string' ? reader.result : null
  }
  reader.onerror = () => {
    crestError.value = 'Could not read the file.'
  }
  reader.readAsDataURL(file)
}

function goNext(): void {
  if (stepErrors.value.length > 0) {
    showErrors.value = true
    return
  }
  showErrors.value = false
  step.value = Math.min(step.value + 1, STEPS.length - 1)
}

function goBack(): void {
  showErrors.value = false
  step.value = Math.max(step.value - 1, 0)
}

function goTo(index: number): void {
  // Only allows jumping to steps that already validate.
  if (index > step.value && stepErrors.value.length > 0) {
    showErrors.value = true
    return
  }
  step.value = index
}

function save(): void {
  if (allErrors.value.length > 0) {
    showErrors.value = true
    step.value = validators.findIndex((validate) => validate().length > 0)
    return
  }
  emit('save', JSON.parse(JSON.stringify(form)) as TeamInput)
}
</script>

<template>
  <div class="row">
    <div class="col s12 l8">
      <ol class="steps">
        <li
          v-for="(entry, index) in STEPS"
          :key="entry.title"
          :class="{ current: index === step, done: index < step }"
        >
          <button type="button" @click="goTo(index)">
            <i class="material-icons" aria-hidden="true">{{ index < step ? 'check_circle' : entry.icon }}</i>
            <span>{{ entry.title }}</span>
          </button>
        </li>
      </ol>

      <form class="panel" @submit.prevent="step === STEPS.length - 1 ? save() : goNext()">
        <!-- 1. Identity -->
        <fieldset v-if="step === 0" class="step">
          <legend>Visual and institutional identity</legend>

          <div class="row">
            <div class="col s12 m8">
              <label class="field-label" for="team-name">Official name</label>
              <input id="team-name" v-model="form.name" type="text" class="browser-default" maxlength="60" style="height: 42px">
            </div>
            <div class="col s12 m4">
              <label class="field-label" for="team-founded">Founded on</label>
              <input id="team-founded" v-model="form.foundedOn" type="date" class="browser-default" style="height: 42px">
            </div>
          </div>

          <div class="row">
            <div class="col s6 m3">
              <label class="field-label" for="color-primary">Primary color</label>
              <input id="color-primary" v-model="form.colors.primary" type="color" class="browser-default color">
            </div>
            <div class="col s6 m3">
              <label class="field-label" for="color-secondary">Secondary color</label>
              <input id="color-secondary" v-model="form.colors.secondary" type="color" class="browser-default color">
            </div>
            <div class="col s12 m6">
              <label class="field-label" for="team-crest">Crest (PNG, JPG, WEBP or SVG up to {{ MAX_SIZE_KB }} KB)</label>
              <input id="team-crest" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" @change="readCrest">
              <span v-if="crestError" class="field-error">{{ crestError }}</span>
              <button v-if="form.crestUrl" type="button" class="btn-flat" @click="form.crestUrl = null">
                Remove uploaded crest
              </button>
            </div>
          </div>
        </fieldset>

        <!-- 2. Segmentation -->
        <fieldset v-else-if="step === 1" class="step">
          <legend>Sport segmentation</legend>

          <div class="row">
            <div class="col s12 m6">
              <label class="field-label" for="team-sport">Sport</label>
              <select id="team-sport" v-model="form.sport" class="browser-default">
                <option v-for="sport in SPORTS" :key="sport" :value="sport">{{ sportLabel(sport) }}</option>
              </select>
            </div>
            <div class="col s12 m6">
              <label class="field-label" for="team-gender">Division</label>
              <select id="team-gender" v-model="form.gender" class="browser-default">
                <option v-for="gender in GENDERS" :key="gender.value" :value="gender.value">{{ gender.label }}</option>
              </select>
            </div>
          </div>

          <div class="row">
            <div class="col s12 m6">
              <label class="field-label" for="team-category">Category</label>
              <select id="team-category" v-model="form.category" class="browser-default">
                <option v-for="category in CATEGORIES" :key="category.value" :value="category.value">
                  {{ category.label }}
                </option>
              </select>
            </div>
            <div class="col s12 m6">
              <label class="field-label" for="team-style">Team style</label>
              <select id="team-style" v-model="form.style" class="browser-default">
                <option v-for="style in STYLES" :key="style.value" :value="style.value">
                  {{ style.label }} — {{ style.description }}
                </option>
              </select>
            </div>
          </div>
        </fieldset>

        <!-- 3. Region -->
        <fieldset v-else-if="step === 2" class="step">
          <legend>Region</legend>

          <div class="row">
            <div class="col s12 m5">
              <label class="field-label" for="team-neighborhood">Neighborhood</label>
              <input id="team-neighborhood" v-model="form.region.neighborhood" type="text" class="browser-default" style="height: 42px">
            </div>
            <div class="col s12 m5">
              <label class="field-label" for="team-city">City</label>
              <input id="team-city" v-model="form.region.city" type="text" class="browser-default" style="height: 42px">
            </div>
            <div class="col s12 m2">
              <label class="field-label" for="team-state">State</label>
              <input id="team-state" v-model="form.region.state" type="text" maxlength="2" class="browser-default" style="height: 42px; text-transform: uppercase">
            </div>
          </div>

          <p class="grey-text" style="font-size: 0.86rem">
            The region defines who finds your team in the opponent radar.
          </p>
        </fieldset>

        <!-- 4. Home ground -->
        <fieldset v-else-if="step === 3" class="step">
          <legend>Home ground</legend>

          <label class="field-label" for="team-venue">Stadium or arena</label>
          <select id="team-venue" v-model="form.venueId" class="browser-default">
            <option :value="null">Decide later</option>
            <option v-for="venue in venues" :key="venue.id" :value="venue.id">
              {{ venue.name }} — {{ venue.region.neighborhood }}, {{ venue.region.city }}
            </option>
          </select>
          <p class="grey-text" style="font-size: 0.86rem">
            This is where your home games are played, and the venue suggested on challenges you receive.
          </p>
        </fieldset>

        <!-- 5. Review -->
        <fieldset v-else class="step">
          <legend>Review</legend>
          <p class="grey-text">Check how the club will appear on the platform before confirming.</p>
          <ul class="review-list">
            <li><span>Name</span><strong>{{ form.name }}</strong></li>
            <li><span>Founded on</span><strong>{{ form.foundedOn || '—' }}</strong></li>
            <li><span>Sport</span><strong>{{ sportLabel(form.sport) }}</strong></li>
            <li>
              <span>Region</span>
              <strong>{{ form.region.neighborhood }}, {{ form.region.city }} — {{ form.region.state.toUpperCase() }}</strong>
            </li>
            <li>
              <span>Home ground</span>
              <strong>{{ venues.find((venue) => venue.id === form.venueId)?.name ?? 'To be defined' }}</strong>
            </li>
          </ul>
        </fieldset>

        <div v-if="showErrors && stepErrors.length" class="callout error">
          <ul class="error-list">
            <li v-for="error in stepErrors" :key="error">{{ error }}</li>
          </ul>
        </div>

        <div class="actions">
          <button v-if="step > 0" type="button" class="btn-flat" @click="goBack">
            <i class="material-icons left" aria-hidden="true">arrow_back</i>Back
          </button>
          <button v-if="step < STEPS.length - 1" type="submit" class="btn">
            Continue<i class="material-icons right" aria-hidden="true">arrow_forward</i>
          </button>
          <button v-else type="submit" class="btn accent" :class="{ 'is-disabled': saving }" :disabled="saving">
            {{ saving ? 'Saving…' : props.team ? 'Save changes' : 'Create team' }}
          </button>
        </div>
      </form>
    </div>

    <div class="col s12 l4">
      <h2 class="preview-title">Preview</h2>
      <TeamCard :team="preview" />
    </div>
  </div>
</template>

<style scoped>
.steps {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
}

.steps button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  padding: 6px 14px;
  cursor: pointer;
  color: var(--text-muted);
  font: inherit;
  font-size: 0.86rem;
}

.steps .current button {
  border-color: var(--primary);
  color: var(--primary);
  font-weight: 500;
}

.steps .done button {
  color: var(--success);
  border-color: rgba(46, 125, 50, 0.4);
}

.steps .material-icons {
  font-size: 18px;
}

.step {
  border: 0;
  padding: 0;
  margin: 0 0 8px;
}

.step legend {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 12px;
  color: var(--text);
}

input.color {
  height: 42px;
  padding: 2px;
  width: 100%;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}

.review-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.review-list li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}

.review-list span {
  color: var(--text-muted);
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}

.preview-title {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  margin: 0 0 10px;
}
</style>
