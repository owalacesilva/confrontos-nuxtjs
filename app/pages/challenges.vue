<script setup lang="ts">
import { formatDateTime } from '~/utils/text'
import type { ChallengeBox } from '~/utils/challenge'
import type { Challenge } from '~/types'

useSeoMeta({ title: 'Challenges' })

const { boxes, acceptChallenge, declineChallenge, cancelChallenge, counterChallenge } = useChallenges()
const { findTeam, findVenue, venues, myTeams } = useTeams()
const { notify } = useNotifications()

const TABS: { id: ChallengeBox; label: string; icon: string }[] = [
  { id: 'received', label: 'Received', icon: 'inbox' },
  { id: 'sent', label: 'Sent', icon: 'send' },
  { id: 'history', label: 'History', icon: 'history' },
]

const tab = ref<ChallengeBox>('received')
const list = computed(() => boxes.value[tab.value])

const working = ref<string | null>(null)
const declining = ref<string | null>(null)
const reason = ref('')
const countering = ref<string | null>(null)
const proposal = reactive({ date: '', venueId: null as string | null, message: '' })
const proposalErrors = ref<string[]>([])

const myTeamIds = computed(() => new Set(myTeams.value.map((team) => team.id)))

function myTeamIn(challenge: Challenge) {
  return myTeamIds.value.has(challenge.challengedId)
    ? findTeam(challenge.challengedId)
    : findTeam(challenge.challengerId)
}

function opponentIn(challenge: Challenge) {
  return myTeamIds.value.has(challenge.challengedId)
    ? findTeam(challenge.challengerId)
    : findTeam(challenge.challengedId)
}

async function accept(challenge: Challenge): Promise<void> {
  working.value = challenge.id
  try {
    const match = await acceptChallenge(challenge.id)
    if (match) notify('Challenge accepted: the friendly is on both schedules.', 'success')
    else notify('This challenge is no longer available.', 'error')
  } finally {
    working.value = null
  }
}

async function decline(challenge: Challenge): Promise<void> {
  working.value = challenge.id
  try {
    await declineChallenge(challenge.id, reason.value)
    notify('Challenge declined.', 'info')
    declining.value = null
    reason.value = ''
  } finally {
    working.value = null
  }
}

async function cancel(challenge: Challenge): Promise<void> {
  working.value = challenge.id
  try {
    await cancelChallenge(challenge.id)
    notify('Challenge canceled.', 'info')
  } finally {
    working.value = null
  }
}

function openCounter(challenge: Challenge): void {
  countering.value = challenge.id
  proposalErrors.value = []
  proposal.date = ''
  proposal.venueId = challenge.venueId
  proposal.message = ''
}

async function sendCounter(challenge: Challenge): Promise<void> {
  proposalErrors.value = []
  if (!proposal.date) {
    proposalErrors.value = ['Enter the new date and time.']
    return
  }

  working.value = challenge.id
  try {
    const result = await counterChallenge(challenge.id, {
      date: new Date(proposal.date).toISOString(),
      venueId: proposal.venueId,
      message: proposal.message,
    })
    if (!result.ok) {
      proposalErrors.value = result.errors
      return
    }
    notify('Counterproposal sent: the answer is now up to the other side.', 'success')
    countering.value = null
  } finally {
    working.value = null
  }
}

const STATUS_LABEL: Record<Challenge['status'], string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  canceled: 'Canceled',
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Challenges</h1>
        <p>Friendly invitations sent and received by your teams.</p>
      </div>
      <NuxtLink to="/radar" class="btn accent">
        <i class="material-icons left" aria-hidden="true">travel_explore</i>Find opponents
      </NuxtLink>
    </div>

    <nav class="section-tabs" aria-label="Challenge boxes">
      <button
        v-for="entry in TABS"
        :key="entry.id"
        type="button"
        :class="{ active: tab === entry.id }"
        :aria-current="tab === entry.id ? 'true' : undefined"
        @click="tab = entry.id"
      >
        <i class="material-icons" aria-hidden="true">{{ entry.icon }}</i>
        {{ entry.label }}
        <span v-if="boxes[entry.id].length" class="counter">{{ boxes[entry.id].length }}</span>
      </button>
    </nav>

    <EmptyState
      v-if="list.length === 0"
      icon="sports_kabaddi"
      :title="tab === 'received' ? 'No challenge awaiting your answer' : tab === 'sent' ? 'No challenge sent' : 'Empty history'"
      :description="tab === 'received' ? 'When another manager challenges one of your teams, the invitation shows up here.' : 'Find opponents in the radar and send a friendly invitation.'"
    >
      <NuxtLink v-if="tab !== 'history'" to="/radar" class="btn accent">Go to the radar</NuxtLink>
    </EmptyState>

    <div v-else class="list">
      <article v-for="challenge in list" :key="challenge.id" class="card" data-cy="challenge">
        <div class="card-content">
          <div class="top">
            <span class="tag">{{ STATUS_LABEL[challenge.status] }}</span>
            <span class="tag"><i class="material-icons" aria-hidden="true">schedule</i>{{ formatDateTime(challenge.date) }}</span>
            <span class="tag"><i class="material-icons" aria-hidden="true">place</i>{{ findVenue(challenge.venueId)?.name ?? 'Venue to be defined' }}</span>
          </div>

          <div class="matchup">
            <div v-if="myTeamIn(challenge)" class="side">
              <TeamCrest :team="myTeamIn(challenge)!" :size="40" />
              <div>
                <strong>{{ myTeamIn(challenge)!.name }}</strong>
                <small class="grey-text">your team</small>
              </div>
            </div>

            <span class="versus" aria-hidden="true">×</span>

            <NuxtLink v-if="opponentIn(challenge)" :to="`/teams/${opponentIn(challenge)!.id}`" class="side">
              <TeamCrest :team="opponentIn(challenge)!" :size="40" />
              <div>
                <strong>{{ opponentIn(challenge)!.name }}</strong>
                <small class="grey-text">{{ opponentIn(challenge)!.region.city }}</small>
              </div>
            </NuxtLink>
          </div>

          <p v-if="challenge.message" class="message">“{{ challenge.message }}”</p>
          <p v-if="challenge.reason" class="grey-text message">Reason for declining: {{ challenge.reason }}</p>

          <!-- Declining with an optional reason -->
          <div v-if="declining === challenge.id" class="panel" style="margin-top: 12px">
            <label class="field-label" for="decline-reason">Reason (optional)</label>
            <input id="decline-reason" v-model="reason" type="text" class="browser-default" maxlength="140" style="height: 42px">
            <div class="actions" style="margin-top: 10px">
              <button type="button" class="btn" :disabled="working === challenge.id" @click="decline(challenge)">
                Confirm decline
              </button>
              <button type="button" class="btn-flat" @click="declining = null">Back</button>
            </div>
          </div>

          <!-- Date/venue counterproposal -->
          <div v-if="countering === challenge.id" class="panel" style="margin-top: 12px">
            <div class="row" style="margin-bottom: 0">
              <div class="col s12 m5">
                <label class="field-label" for="counter-date">New date and time</label>
                <input id="counter-date" v-model="proposal.date" type="datetime-local" class="browser-default" style="height: 42px">
              </div>
              <div class="col s12 m7">
                <label class="field-label" for="counter-venue">Venue</label>
                <select id="counter-venue" v-model="proposal.venueId" class="browser-default">
                  <option :value="null">To be defined</option>
                  <option v-for="venue in venues" :key="venue.id" :value="venue.id">{{ venue.name }}</option>
                </select>
              </div>
            </div>
            <div v-if="proposalErrors.length" class="callout error" style="margin-top: 10px">
              <ul class="error-list">
                <li v-for="error in proposalErrors" :key="error">{{ error }}</li>
              </ul>
            </div>
            <div class="actions" style="margin-top: 10px">
              <button type="button" class="btn" :disabled="working === challenge.id" @click="sendCounter(challenge)">
                Send counterproposal
              </button>
              <button type="button" class="btn-flat" @click="countering = null">Back</button>
            </div>
          </div>
        </div>

        <div v-if="challenge.status === 'pending'" class="card-action">
          <template v-if="tab === 'received'">
            <button
              type="button"
              class="btn accent"
              data-cy="challenge-accept"
              :disabled="working === challenge.id"
              @click="accept(challenge)"
            >
              Accept
            </button>
            <button type="button" class="btn-flat" data-cy="challenge-decline" @click="declining = challenge.id">
              Decline
            </button>
            <button type="button" class="btn-flat" @click="openCounter(challenge)">Counter</button>
          </template>
          <template v-else>
            <button type="button" class="btn-flat" :disabled="working === challenge.id" @click="cancel(challenge)">
              Cancel challenge
            </button>
            <button type="button" class="btn-flat" @click="openCounter(challenge)">Change date/venue</button>
          </template>
        </div>

        <div v-else-if="challenge.matchId" class="card-action">
          <span class="grey-text">Friendly scheduled from this challenge.</span>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.counter {
  background: var(--surface-alt);
  border-radius: 999px;
  padding: 0 8px;
  font-size: 0.76rem;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.top .material-icons {
  font-size: 15px;
}

.matchup {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.side {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
}

.side small {
  display: block;
  font-size: 0.78rem;
}

.versus {
  font-weight: 700;
  color: var(--text-muted);
}

.message {
  margin: 12px 0 0;
  font-style: italic;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
