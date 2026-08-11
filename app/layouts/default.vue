<template>
  <div>
    <a class="pular-para-conteudo" href="#conteudo">Pular para o conteúdo</a>
    <AppNavbar />
    <main id="conteudo" class="conteudo">
      <div class="container">
        <slot />
      </div>
    </main>
  </div>
</template>
