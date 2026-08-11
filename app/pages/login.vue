<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Sign in' })

const route = useRoute()
const { signIn } = useAuth()
const { notify } = useNotifications()

const username = ref('')
const password = ref('')
const errors = reactive({ username: '', password: '' })
const credentialError = ref('')
const signingIn = ref(false)

async function submit(): Promise<void> {
  errors.username = username.value.trim() ? '' : 'Enter your username.'
  errors.password = password.value ? '' : 'Enter your password.'
  credentialError.value = ''
  if (errors.username || errors.password) return

  signingIn.value = true
  try {
    const result = await signIn(username.value, password.value)
    if (!result.ok) {
      // The username stays: only the password is cleared.
      credentialError.value = result.error ?? 'Could not sign in.'
      password.value = ''
      return
    }
    const destination = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await navigateTo(destination, { replace: true })
  } finally {
    signingIn.value = false
  }
}

function recoverPassword(): void {
  notify('Password recovery is not available in this version yet.', 'info')
}
</script>

<template>
  <div class="login-card">
    <div class="card">
      <div class="card-content">
        <h1 class="brand">
          <i class="material-icons" aria-hidden="true">emoji_events</i>
          Confrontos
        </h1>
        <p class="grey-text subtitle">
          Manage your soccer, volleyball and basketball teams and challenge clubs in your area.
        </p>

        <form novalidate @submit.prevent="submit">
          <div class="field">
            <label class="field-label" for="login-username">Username</label>
            <input
              id="login-username"
              v-model="username"
              data-cy="login-username"
              type="text"
              class="browser-default"
              autocomplete="username"
              :aria-invalid="!!errors.username"
              :aria-describedby="errors.username ? 'error-username' : undefined"
            >
            <span v-if="errors.username" id="error-username" class="field-error">{{ errors.username }}</span>
          </div>

          <div class="field">
            <label class="field-label" for="login-password">Password</label>
            <input
              id="login-password"
              v-model="password"
              data-cy="login-password"
              type="password"
              class="browser-default"
              autocomplete="current-password"
              :aria-invalid="!!errors.password"
              :aria-describedby="errors.password ? 'error-password' : undefined"
            >
            <span v-if="errors.password" id="error-password" class="field-error">{{ errors.password }}</span>
          </div>

          <div v-if="credentialError" class="callout error" role="alert" data-cy="login-error">
            {{ credentialError }}
          </div>

          <button
            type="submit"
            data-cy="login-submit"
            class="btn btn-large submit"
            :class="{ 'is-disabled': signingIn }"
            :disabled="signingIn"
          >
            <span v-if="signingIn">Signing in…</span>
            <span v-else>Sign in</span>
          </button>

          <button type="button" class="btn-flat block" @click="recoverPassword">
            Forgot my password
          </button>
        </form>

        <!-- No backend: the fixture credentials are in plain sight on purpose. -->
        <div class="callout demo">
          <strong>Demo access</strong>
          <p>
            Users <code>walace</code> (3 teams), <code>bruno</code>, <code>carla</code>,
            <code>diego</code>, <code>ana</code> and <code>rookie</code> (no teams).
            Password for all of them: <code>confrontos</code>.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-card {
  width: 100%;
  max-width: 440px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--primary);
  margin: 0;
}

.brand .material-icons {
  font-size: 32px;
  color: var(--accent);
}

.subtitle {
  margin: 6px 0 20px;
  font-size: 0.92rem;
}

.field {
  margin-bottom: 16px;
}

.field input {
  width: 100%;
  height: 44px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0 12px;
  background: var(--surface);
}

.submit {
  width: 100%;
  margin-top: 4px;
}

.block {
  display: block;
  width: 100%;
  margin-top: 8px;
}

.demo {
  margin-top: 20px;
  font-size: 0.84rem;
}

.demo p {
  margin: 6px 0 0;
}

.demo code {
  background: rgba(11, 61, 145, 0.1);
  border-radius: 4px;
  padding: 1px 5px;
}
</style>
