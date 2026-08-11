<script setup lang="ts">
import { categoryLabel, sportLabel } from '~/data/rules'
import type { Team } from '~/types'

const props = defineProps<{ opponent: Team | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ sent: [] }>()

const { myTeams, venues, findVenue } = useTeams()
const { activeTeam } = useActiveTeam()
const { sendChallenge } = useChallenges()
const { notify } = useNotifications()
const { $materialize } = useNuxtApp()

/** Only same-sport teams may challenge — the validator blocks the rest. */
const eligibleTeams = computed(() =>
  props.opponent ? myTeams.value.filter((team) => team.sport === props.opponent!.sport) : [],
)

const challengerId = ref('')
const dateTime = ref('')
const venueId = ref<string | null>(null)
const message = ref('')
const errors = ref<string[]>([])
const sending = ref(false)

const challenger = computed(
  () => eligibleTeams.value.find((team) => team.id === challengerId.value) ?? null,
)

function reset(): void {
  const preferred =
    eligibleTeams.value.find((team) => team.id === activeTeam.value?.id) ?? eligibleTeams.value[0]
  challengerId.value = preferred?.id ?? ''
  // The challenged team's ground by default: whoever invites usually travels.
  venueId.value = props.opponent?.venueId ?? null
  dateTime.value = ''
  message.value = ''
  errors.value = []
}

const element = ref<HTMLElement | null>(null)
let modal: { open: () => void; close: () => void; destroy: () => void } | null = null

onMounted(() => {
  if (!element.value) return
  modal = $materialize.Modal.init(element.value, {
    onCloseEnd: () => {
      open.value = false
    },
  })
})

onBeforeUnmount(() => modal?.destroy())

watch(open, (value) => {
  if (value) {
    reset()
    modal?.open()
  } else {
    modal?.close()
  }
})

async function submit(): Promise<void> {
  errors.value = []
  if (!props.opponent) return
  if (!challenger.value) {
    errors.value = ['Choose which of your teams is issuing the challenge.']
    return
  }
  if (!dateTime.value) {
    errors.value = ['Enter the date and time for the friendly.']
    return
  }

  sending.value = true
  try {
    const result = await sendChallenge({
      challenger: challenger.value,
      challenged: props.opponent,
      date: new Date(dateTime.value).toISOString(),
      venueId: venueId.value,
      message: message.value,
    })

    if (!result.ok) {
      errors.value = result.errors
      return
    }

    notify(`Challenge sent to ${props.opponent.name}.`, 'success')
    open.value = false
    emit('sent')
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div ref="element" class="modal" role="dialog" aria-labelledby="challenge-title" data-cy="challenge-modal">
    <div class="modal-content">
      <h2 id="challenge-title" style="font-size: 1.3rem; margin-top: 0">
        Challenge {{ opponent?.name }}
      </h2>

      <p v-if="opponent" class="grey-text" style="margin-top: 0">
        {{ sportLabel(opponent.sport) }} · {{ categoryLabel(opponent.category) }}
      </p>

      <div v-if="eligibleTeams.length === 0" class="callout error">
        You have no
        {{ opponent ? sportLabel(opponent.sport) : '' }}
        team to issue this challenge.
      </div>

      <template v-else>
        <div class="row" style="margin-bottom: 0">
          <div class="col s12 m6">
            <label class="field-label" for="challenge-team">Your team</label>
            <select id="challenge-team" v-model="challengerId" class="browser-default">
              <option v-for="team in eligibleTeams" :key="team.id" :value="team.id">
                {{ team.name }} · {{ categoryLabel(team.category) }}
              </option>
            </select>
          </div>

          <div class="col s12 m6">
            <label class="field-label" for="challenge-date">Date and time</label>
            <input
              id="challenge-date"
              v-model="dateTime"
              data-cy="challenge-date"
              type="datetime-local"
              class="browser-default"
              style="height: 42px"
            >
          </div>
        </div>

        <div class="row" style="margin-bottom: 0">
          <div class="col s12">
            <label class="field-label" for="challenge-venue">Venue</label>
            <select id="challenge-venue" v-model="venueId" class="browser-default">
              <option :value="null">To be defined</option>
              <option v-for="venue in venues" :key="venue.id" :value="venue.id">
                {{ venue.name }} — {{ venue.region.neighborhood }}, {{ venue.region.city }}
              </option>
            </select>
            <small v-if="venueId && opponent" class="grey-text">
              {{ venueId === opponent.venueId ? `${opponent.name}'s home ground.` : 'Your ground or a neutral venue.' }}
            </small>
          </div>
        </div>

        <div class="row" style="margin-bottom: 0">
          <div class="input-field col s12">
            <textarea id="challenge-message" v-model="message" class="materialize-textarea" maxlength="240" />
            <label for="challenge-message">Message (optional)</label>
          </div>
        </div>

        <div v-if="errors.length" class="callout error">
          <ul class="error-list">
            <li v-for="error in errors" :key="error">{{ error }}</li>
          </ul>
        </div>

        <div v-if="challenger && venueId" class="callout" style="margin-top: 12px">
          <strong>Summary:</strong> {{ challenger.name }} against {{ opponent?.name }}
          at {{ findVenue(venueId)?.name }}.
        </div>
      </template>
    </div>

    <div class="modal-footer">
      <button type="button" class="btn-flat" @click="open = false">Cancel</button>
      <button
        type="button"
        data-cy="challenge-send"
        class="btn accent"
        :class="{ 'is-disabled': sending || eligibleTeams.length === 0 }"
        :disabled="sending || eligibleTeams.length === 0"
        @click="submit"
      >
        {{ sending ? 'Sending…' : 'Send challenge' }}
      </button>
    </div>
  </div>
</template>
