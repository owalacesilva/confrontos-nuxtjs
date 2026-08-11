<script setup lang="ts">
import type { TeamInput } from '~/types'

useSeoMeta({ title: 'New team' })

const { createTeam } = useTeams()
const { setActiveTeam } = useActiveTeam()
const { notify } = useNotifications()

const saving = ref(false)

async function save(input: TeamInput): Promise<void> {
  saving.value = true
  try {
    const team = await createTeam(input)
    // A brand-new team immediately becomes the one being managed.
    setActiveTeam(team.id)
    notify(`${team.name} created successfully.`, 'success')
    await navigateTo(`/teams/${team.id}`)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>New team</h1>
        <p>Four steps: identity, segmentation, region and home ground.</p>
      </div>
      <NuxtLink to="/teams" class="btn-flat">
        <i class="material-icons left" aria-hidden="true">arrow_back</i>My teams
      </NuxtLink>
    </div>

    <TeamForm :saving="saving" @save="save" />
  </div>
</template>
