<template>
  <main class="tela-auth">
    <slot />
  </main>
</template>

<style scoped>
.tela-auth {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background:
    radial-gradient(circle at 15% 20%, rgba(255, 111, 0, 0.18), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(30, 91, 198, 0.28), transparent 50%),
    var(--cor-primaria-escura);
}
</style>
