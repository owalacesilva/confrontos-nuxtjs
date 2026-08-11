<script setup lang="ts">
import { formatDate } from '~/utils/text'
import type { Team } from '~/types'
import type { ReviewOrder } from '~/composables/useReviews'

const props = defineProps<{ team: Team }>()

const { reviewsOfTeam, summaryOfTeam, eligibilityFor, submitReview, flagReview } = useReviews()
const { findTeam, managerName } = useTeams()
const { notify } = useNotifications()

const RATING_LABELS = ['Terrible', 'Poor', 'Fair', 'Good', 'Excellent']

const order = ref<ReviewOrder>('recent')
const perPage = 5
const visible = ref(perPage)

const all = computed(() => reviewsOfTeam(props.team.id, order.value))
const list = computed(() => all.value.slice(0, visible.value))
const summary = computed(() => summaryOfTeam(props.team.id))
const eligibility = computed(() => eligibilityFor(props.team))

const rating = ref(5)
const comment = ref('')
const sending = ref(false)
const error = ref<string | null>(null)

watch(order, () => {
  visible.value = perPage
})

async function submit(): Promise<void> {
  error.value = null
  sending.value = true
  try {
    const result = await submitReview(props.team, rating.value, comment.value)
    if (!result.ok) {
      error.value = result.error ?? 'Could not submit the review.'
      return
    }
    comment.value = ''
    rating.value = 5
    notify('Review published.', 'success')
  } finally {
    sending.value = false
  }
}

async function report(id: string): Promise<void> {
  await flagReview(id)
  notify('Review sent for moderation.', 'info')
}

function share(count: number): number {
  return summary.value.total === 0 ? 0 : Math.round((count / summary.value.total) * 100)
}
</script>

<template>
  <section aria-label="Team reviews">
    <div class="row">
      <div class="col s12 m5">
        <div class="panel summary">
          <template v-if="summary.average !== null">
            <p class="average">{{ summary.average.toLocaleString('en-US', { minimumFractionDigits: 1 }) }}</p>
            <RatingStars :rating="summary.average" :size="22" />
            <p class="grey-text">{{ summary.total }} {{ summary.total === 1 ? 'review' : 'reviews' }}</p>
          </template>
          <p v-else class="grey-text" style="margin: 0">
            No reviews yet — no manager has rated this club.
          </p>

          <ul v-if="summary.total > 0" class="distribution">
            <li v-for="n in [5, 4, 3, 2, 1]" :key="n">
              <span class="label">{{ n }}★</span>
              <span class="bar">
                <span class="filled" :style="{ width: `${share(summary.distribution[n as 1 | 2 | 3 | 4 | 5])}%` }" />
              </span>
              <span class="value">{{ summary.distribution[n as 1 | 2 | 3 | 4 | 5] }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="col s12 m7">
        <div v-if="eligibility.allowed" class="panel">
          <h3 style="font-size: 1rem; margin-top: 0">Review {{ team.name }}</h3>
          <label class="field-label" for="review-rating">Rating</label>
          <select id="review-rating" v-model.number="rating" class="browser-default" style="max-width: 220px">
            <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">
              {{ n }} — {{ RATING_LABELS[n - 1] }}
            </option>
          </select>

          <div class="input-field">
            <textarea id="review-comment" v-model="comment" class="materialize-textarea" maxlength="280" />
            <label for="review-comment">How was the match?</label>
          </div>

          <div v-if="error" class="callout error" style="margin-bottom: 12px">{{ error }}</div>

          <button type="button" class="btn" :class="{ 'is-disabled': sending }" :disabled="sending" @click="submit">
            {{ sending ? 'Publishing…' : 'Publish review' }}
          </button>
        </div>

        <div v-else class="callout">
          <i class="material-icons tiny" aria-hidden="true">info</i>
          {{ eligibility.reason }}
        </div>
      </div>
    </div>

    <div v-if="summary.total > 0" class="list-header">
      <label class="field-label" for="review-order" style="margin: 0">Sort by</label>
      <select id="review-order" v-model="order" class="browser-default" style="max-width: 200px">
        <option value="recent">Most recent</option>
        <option value="best">Highest rating</option>
      </select>
    </div>

    <ul class="collection">
      <li v-for="review in list" :key="review.id" class="collection-item">
        <div class="review-line">
          <RatingStars :rating="review.rating" />
          <span class="author">
            {{ managerName(review.authorManagerId) }}
            <small class="grey-text">
              · {{ findTeam(review.authorTeamId)?.name }} · {{ formatDate(review.createdAt) }}
            </small>
          </span>
          <button
            v-if="!review.flagged"
            type="button"
            class="btn-flat"
            :aria-label="`Report review by ${managerName(review.authorManagerId)}`"
            @click="report(review.id)"
          >
            <i class="material-icons" aria-hidden="true">flag</i>
          </button>
          <span v-else class="tag">Under moderation</span>
        </div>
        <p v-if="review.comment" class="comment">{{ review.comment }}</p>
      </li>
    </ul>

    <div v-if="visible < all.length" style="text-align: center">
      <button type="button" class="btn-flat" @click="visible += perPage">
        See more reviews ({{ all.length - visible }})
      </button>
    </div>
  </section>
</template>

<style scoped>
.summary {
  text-align: center;
}

.average {
  font-size: 2.6rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.1;
}

.distribution {
  margin: 14px 0 0;
  text-align: left;
}

.distribution li {
  display: grid;
  grid-template-columns: 32px 1fr 24px;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 0.82rem;
}

.bar {
  display: block;
  height: 8px;
  background: var(--surface-alt);
  border-radius: 999px;
  overflow: hidden;
}

.filled {
  display: block;
  height: 100%;
  background: var(--accent);
}

.list-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0 12px;
}

.review-line {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.author {
  flex: 1 1 auto;
  font-weight: 500;
}

.comment {
  margin: 8px 0 0;
  color: var(--text);
}
</style>
