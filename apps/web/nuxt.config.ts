import
{
  siteName,
  apiVersion,
  locales,
  defaultLocale,
} from '@repo/sanity';


if (!import.meta.env.NUXT_SITE_URL)
{
  throw new Error('NUXT_SITE_URL is not set');
}
if (!import.meta.env.NUXT_SANITY_PROJECT_ID)
{
  throw new Error('NUXT_SANITY_PROJECT_ID is not set');
}


const isReplayingAnimations = import.meta.env.NUXT_REPLAY_ANIMATIONS === 'true';


// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: apiVersion,
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/i18n',
    '@nuxtjs/sanity',
    '@nuxtjs/sitemap',
  ],

  app: {
    rootAttrs: { id: 'app' },
    head: {
      /* TODO: Choose default text class */
      bodyAttrs: { class: '' },
      /* TODO: configure default meta colors */
      meta: [
        {
          name: 'msapplication-TileColor',
          content: '#000000',
        },
        {
          name: 'theme-color',
          content: '#000000',
        },
      ],
      /* TODO: add default favicon */
      link: [
        {
          rel: 'icon',
          href: '/favicon.ico',
          type: 'image/x-icon',
        },
        {
          rel: 'icon',
          href: '/favicon/favicon.svg',
          type: 'image/svg+xml',
        },
        {
          rel: 'icon',
          sizes: '16x16',
          href: '/favicon/16.png',
          type: 'image/png',
        },
        {
          rel: 'icon',
          sizes: '32x32',
          href: '/favicon/32.png',
          type: 'image/png',
        },
        {
          rel: 'icon',
          sizes: '192x192',
          href: '/favicon/192.png',
          type: 'image/png',
        },
        {
          rel: 'icon',
          sizes: '512x512',
          href: '/favicon/512.png',
          type: 'image/png',
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/favicon/apple-touch.png',
          type: 'image/png',
        },
      ],
    },
  },
  icon: {
    class: 'nuxt-icon',
    serverBundle: 'local',
    fallbackToApi: false,
    customCollections: [
      {
        prefix: 'i',
        dir: './app/assets/icon',
      },
    ],
  },
  /* TODO: Choose fonts */
  // fonts: {
  //   families: [
  //     {
  //       name: 'Some Font',
  //       provider: 'local',
  //       preload: true,
  //       display: 'swap',
  //       weights: [200, 300, 400, 500, 600, 700, 800, 900],
  //       subsets: ['latin'],
  //     },
  //   ],
  //   providers: {
  //     bunny: false,
  //     adobe: false,
  //     fontshare: false,
  //     google: false,
  //     npm: false,
  //     fontsource: false,
  //     googleicons: false,
  //   },
  //   processCSSVariables: false,
  // },
  site: {
    name: siteName,
    url: import.meta.env.NUXT_SITE_URL,
    trailingSlash: false,
  },
  sanity: {
    apiVersion,
    projectId: import.meta.env.NUXT_SANITY_PROJECT_ID,
    dataset: import.meta.env.NUXT_SANITY_DATASET,
  },
  /* TODO: choose i18n strategy (locales live in @repo/sanity) */
  i18n: {
    baseUrl: import.meta.env.NUXT_SITE_URL,
    strategy: 'prefix',
    locales: locales.map(({ id, title, language }) =>
      ({
        code: id,
        name: title,
        language,
      })
    ),
    defaultLocale,
    trailingSlash: false,
    detectBrowserLanguage: {
      useCookie: true,
      redirectOn: 'root',
    },
    experimental: {
      strictSeo: true,
    },
  },
  /* TODO: Choose inline styles */
  features: {
    inlineStyles: id =>
    {
      const isInline = (id !== undefined) && (
        id.includes('hero') ||
        id.includes('/layout/') ||
        id.includes('/layouts/') ||
        id.includes('/button/') ||
        id.includes('/reveal/') ||
        id.includes('media-asset')
      );
      return isInline;
    },
  },
  vite: {
    define: {
      __REPLAY_ANIMATIONS__: JSON.stringify(isReplayingAnimations),
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "~/assets/scss/app/fx";
            @use "~/assets/scss/app/typo";
          `,
        },
      },
    },
  },
  typescript: {
    nodeTsConfig: {
      // The e2e tests and the vitest config run in node:
      include: ['../tests/**/*.ts', '../vitest.config.ts'],
    },
  },
});
