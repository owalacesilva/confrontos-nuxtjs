<script setup lang="ts">
// Título da aba: "Painel Geral · Confrontos"; sem título de página, só a marca.
useHead({
  titleTemplate: (titulo) => (titulo ? `${titulo} · Confrontos` : 'Confrontos'),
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
