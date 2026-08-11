<script setup lang="ts">
// Tab title: "Dashboard · Confrontos"; with no page title, just the brand.
useHead({
  titleTemplate: (title) => (title ? `${title} · Confrontos` : 'Confrontos'),
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
