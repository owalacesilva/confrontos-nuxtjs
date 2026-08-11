<script setup lang="ts">
import type { TeamInput } from '~/types'

const route = useRoute()
const { findTeam, isMine, updateTeam } = useTeams()
const { notify } = useNotifications()

const team = computed(() => findTeam(String(route.params.id)))

if (!team.value) {
  throw createError({ statusCode: 404, statusMessage: 'Team not found', fatal: true })
}

// Editing is the owner's privilege: a visitor goes back to the public showcase.
if (!isMine(team.value)) {
  throw createError({
    statusCode: 403,
    statusMessage: 'Only the responsible manager can edit this team',
    fatal: true,
  })
}

useSeoMeta({ title: () => `Edit ${team.value?.name ?? 'team'}` })

const saving = ref(false)

async function save(input: TeamInput): Promise<void> {
  saving.value = true
  try {
    const updated = await updateTeam(team.value!.id, input)
    if (!updated) {
      notify('Could not save the changes.', 'error')
      return
    }
    notify('Changes saved.', 'success')
    await navigateTo(`/teams/${updated.id}`)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Edit {{ team!.name }}</h1>
        <p>Changes apply to the public showcase, the radar and the competitions.</p>
      </div>
      <NuxtLink :to="`/teams/${team!.id}`" class="btn-flat">
        <i class="material-icons left" aria-hidden="true">arrow_back</i>Back to club
      </NuxtLink>
    </div>

    <TeamForm :team="team" :saving="saving" @save="save" />
  </div>
</template>
