// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' }
    }
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Server-only: address of the Havira API (set via NUXT_API_BASE, wired by Aspire).
    apiBase: 'http://localhost:5000',
    // Server-only: seals the session cookie.
    sessionPassword: 'havira-dev-session-password-change-me',
    public: {
      appName: 'Havira'
    }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
