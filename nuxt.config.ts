// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  /**
   * SPA por decisão de arquitetura: enquanto não existe backend, o estado mora
   * no localStorage. Renderizar no servidor mostraria as fixtures e depois
   * trocaria pelo estado do navegador — divergência de hidratação e sessão
   * perdida a cada recarregamento. Quando entrar uma API real, basta religar
   * `ssr: true` e mover a leitura dos composables para `$fetch`.
   */
  ssr: false,

  css: [
    '@fontsource/roboto/400.css',
    '@fontsource/roboto/500.css',
    '@fontsource/roboto/700.css',
    // Fonte de ícones servida pelo próprio app — sem CDN externo.
    'material-icons/iconfont/filled.css',
    '@materializecss/materialize/dist/css/materialize.min.css',
    // Depois do Materialize: os tokens do Confrontos sobrescrevem o tema padrão.
    '~/assets/css/tokens.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Confrontos: fantasy game multiesportivo de gestão de equipes com matchmaking regional em futebol, vôlei e basquete.',
        },
        { name: 'theme-color', content: '#0b3d91' },
      ],
    },
  },
})
