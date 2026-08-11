// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  /**
   * SPA by design: while there is no backend, the state lives in localStorage.
   * Server rendering would show the fixtures and then swap them for the
   * browser's state — a hydration mismatch, and a session lost on every reload.
   * Once a real API lands, flip `ssr: true` back on and move the composable
   * reads to `$fetch`.
   */
  ssr: false,

  css: [
    '@fontsource/roboto/400.css',
    '@fontsource/roboto/500.css',
    '@fontsource/roboto/700.css',
    // Icon font served by the app itself — no external CDN.
    'material-icons/iconfont/filled.css',
    '@materializecss/materialize/dist/css/materialize.min.css',
    // After Materialize: the Confrontos tokens override the default theme.
    '~/assets/css/tokens.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Confrontos: a multi-sport fantasy game for team management with regional matchmaking across soccer, volleyball and basketball.',
        },
        { name: 'theme-color', content: '#0b3d91' },
      ],
    },
  },
})
