<script setup lang="ts">
/** A raiz não tem conteúdo próprio: o cartola autenticado começa no painel. */
const { autenticado } = useAuth()

await navigateTo(autenticado.value ? '/painel' : '/login', { replace: true })
</script>

<template>
  <div />
</template>
