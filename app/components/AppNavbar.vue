<script setup lang="ts">
import { sportLabel } from '~/data/rules'

/**
 * Fixed horizontal header: access to every module without covering the work
 * area. Below 600px it collapses into the sidenav.
 */
const route = useRoute()
const { manager, isAuthenticated, signOut } = useAuth()
const { myTeams } = useTeams()
const { activeTeam, setActiveTeam, canSwitch } = useActiveTeam()
const { pendingCount } = useChallenges()
const { $materialize } = useNuxtApp()

const items = [
  { label: 'Dashboard', short: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'My Teams', short: 'Teams', to: '/teams', icon: 'shield' },
  { label: 'Find Opponents', short: 'Radar', to: '/radar', icon: 'travel_explore' },
  { label: 'Current Round', short: 'Round', to: '/round', icon: 'emoji_events' },
]

function isActive(to: string): boolean {
  return route.path === to || route.path.startsWith(`${to}/`)
}

const sidenavEl = ref<HTMLElement | null>(null)
const teamsTrigger = ref<HTMLElement | null>(null)
const accountTrigger = ref<HTMLElement | null>(null)

interface Disposable {
  destroy: () => void
}

let sidenav: (Disposable & { close: () => void }) | null = null
const dropdowns: Disposable[] = []

// Materialize JS components need an element in the DOM: only in onMounted.
onMounted(() => {
  if (sidenavEl.value) {
    sidenav = $materialize.Sidenav.init(sidenavEl.value, { edge: 'left' })
  }
  for (const trigger of [teamsTrigger.value, accountTrigger.value]) {
    if (!trigger) continue
    dropdowns.push($materialize.Dropdown.init(trigger, { constrainWidth: false, coverTrigger: false }))
  }
})

onBeforeUnmount(() => {
  sidenav?.destroy()
  for (const instance of dropdowns) instance.destroy()
})

// Navigating closes the side menu — otherwise it stays open over the new screen.
watch(() => route.fullPath, () => sidenav?.close())

async function leave(): Promise<void> {
  signOut()
  await navigateTo('/login')
}

function switchTeam(id: string): void {
  setActiveTeam(id)
}
</script>

<template>
  <header>
    <div class="navbar-fixed">
      <nav class="app-nav" aria-label="Main navigation">
        <div class="nav-wrapper container">
          <NuxtLink :to="isAuthenticated ? '/dashboard' : '/login'" class="brand-logo">
            <i class="material-icons" aria-hidden="true">emoji_events</i>
            Confrontos
          </NuxtLink>

          <a
            v-if="isAuthenticated"
            href="#side-menu"
            data-target="side-menu"
            class="sidenav-trigger hide-on-med-and-up"
            aria-label="Open navigation menu"
          >
            <i class="material-icons" aria-hidden="true">menu</i>
          </a>

          <ul v-if="isAuthenticated" class="right hide-on-small-only">
            <li v-for="item in items" :key="item.to" :class="{ 'nav-item': true, active: isActive(item.to) }">
              <NuxtLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
                <i class="material-icons nav-icon" aria-hidden="true">{{ item.icon }}</i>
                {{ item.short }}
              </NuxtLink>
            </li>

            <li :class="{ 'nav-item': true, active: isActive('/challenges') }">
              <NuxtLink to="/challenges" :aria-current="isActive('/challenges') ? 'page' : undefined">
                <i class="material-icons" aria-hidden="true">sports_kabaddi</i>
                <span class="nav-label">Challenges</span>
                <span
                  v-if="pendingCount > 0"
                  class="pending-badge"
                  :aria-label="`${pendingCount} challenges awaiting your answer`"
                >
                  {{ pendingCount }}
                </span>
              </NuxtLink>
            </li>

            <li v-if="activeTeam">
              <a
                ref="teamsTrigger"
                class="dropdown-trigger"
                href="#teams-menu"
                data-target="teams-menu"
                :aria-label="`Managing ${activeTeam.name}. Switch team`"
              >
                <TeamCrest :team="activeTeam" :size="28" class="crest-mini" />
                <span class="active-team-name hide-on-small-only">{{ activeTeam.name }}</span>
                <i v-if="canSwitch" class="material-icons right" aria-hidden="true">arrow_drop_down</i>
              </a>
            </li>

            <li>
              <a
                ref="accountTrigger"
                class="dropdown-trigger"
                href="#account-menu"
                data-target="account-menu"
                :aria-label="`${manager?.name} account`"
              >
                <i class="material-icons" aria-hidden="true">account_circle</i>
                <i class="material-icons right hide-on-med-and-down" aria-hidden="true">arrow_drop_down</i>
              </a>
            </li>
          </ul>

          <ul v-else class="right">
            <li><NuxtLink to="/login">Sign in</NuxtLink></li>
          </ul>
        </div>
      </nav>
    </div>

    <!-- Active-team menu -->
    <ul id="teams-menu" class="dropdown-content teams-menu">
      <li v-if="!canSwitch" class="grey-text" style="padding: 10px 16px">
        You manage only this team.
      </li>
      <li v-for="team in myTeams" :key="team.id">
        <a
          class="team-item"
          href="#"
          :aria-current="team.id === activeTeam?.id ? 'true' : undefined"
          @click.prevent="switchTeam(team.id)"
        >
          <TeamCrest :team="team" :size="30" />
          <span class="label">
            {{ team.name }}
            <small>{{ sportLabel(team.sport) }}</small>
          </span>
          <i v-if="team.id === activeTeam?.id" class="material-icons" aria-hidden="true">check</i>
        </a>
      </li>
      <li class="divider" tabindex="-1" />
      <li><NuxtLink to="/teams/new"><i class="material-icons">add</i>Create team</NuxtLink></li>
    </ul>

    <!-- Account menu -->
    <ul id="account-menu" class="dropdown-content">
      <li class="grey-text" style="padding: 10px 16px; line-height: 1.3">
        <strong class="black-text">{{ manager?.name }}</strong><br>
        <small>@{{ manager?.username }}</small>
      </li>
      <li class="divider" tabindex="-1" />
      <li><NuxtLink to="/teams">My teams</NuxtLink></li>
      <li><NuxtLink to="/challenges">Challenges</NuxtLink></li>
      <li class="divider" tabindex="-1" />
      <li><a href="#" @click.prevent="leave">Sign out</a></li>
    </ul>

    <!-- Side menu (narrow screens) -->
    <ul id="side-menu" ref="sidenavEl" class="sidenav">
      <li>
        <div class="user-view" style="padding: 20px 16px; background: var(--surface-alt)">
          <strong>{{ manager?.name }}</strong>
          <div v-if="activeTeam" style="display: flex; align-items: center; gap: 8px; margin-top: 10px">
            <TeamCrest :team="activeTeam" :size="32" />
            <span>{{ activeTeam.name }}</span>
          </div>
        </div>
      </li>
      <li v-for="item in items" :key="`side-${item.to}`">
        <NuxtLink :to="item.to" :class="{ active: isActive(item.to) }">
          <i class="material-icons" aria-hidden="true">{{ item.icon }}</i>{{ item.label }}
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/challenges" :class="{ active: isActive('/challenges') }">
          <i class="material-icons" aria-hidden="true">sports_kabaddi</i>Challenges
          <span v-if="pendingCount > 0" class="pending-badge">{{ pendingCount }}</span>
        </NuxtLink>
      </li>
      <li class="divider" tabindex="-1" />
      <li v-for="team in myTeams" :key="`switch-${team.id}`">
        <a href="#" @click.prevent="switchTeam(team.id)">
          <TeamCrest :team="team" :size="26" class="crest-mini" />
          {{ team.name }}
        </a>
      </li>
      <li class="divider" tabindex="-1" />
      <li><a href="#" @click.prevent="leave"><i class="material-icons" aria-hidden="true">logout</i>Sign out</a></li>
    </ul>
  </header>
</template>
