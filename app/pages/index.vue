<script setup lang="ts">
/** The root has no content of its own: an authenticated manager starts on the dashboard. */
const { isAuthenticated } = useAuth()

await navigateTo(isAuthenticated.value ? '/dashboard' : '/login', { replace: true })
</script>

<template>
  <div />
</template>
