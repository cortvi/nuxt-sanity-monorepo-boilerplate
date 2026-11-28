# Nuxt app

Opinionated [Nuxt 4](https://nuxt.com) starter. It ships with GSAP scroll animation, page transitions, i18n scaffolding, SCSS tokens and helpers, Sanity content wiring and a small set of reusable components, but leaves key project-specific choices open as inline `TODO` comments.

Setup, environment variables and Sanity details live in the [root README](../../README.md). Use this template as a base, then work through the checklist below before building features.

## Quick start

From the repo root, after following the root quick start: `pnpm dev:web`. The dev server runs at [http://localhost:3000](http://localhost:3000).

## Scripts

Run with `pnpm --filter web <script>`, or from this folder with `pnpm <script>`.

- `dev`: start the development server
- `build`: production build
- `preview`: preview the production build locally
- `generate`: static site generation
- `lint` / `lint:fix`: run ESLint, then Stylelint on `.scss` and `.vue` files (its `stylelint.config.mjs` re-exports the shared config in `packages/linting-config/stylelint.mjs`: SCSS property order, double quotes, 95-character lines and more)
- `typecheck`: run Nuxt type checking
- `test`: run the unit tests (`vitest run --project unit`)
- `test:e2e`: run the e2e tests (`vitest run --project e2e`); they build the app and need network access

How the tests are organized and what each project needs: [tests/README.md](tests/README.md).

## What's included

- **Nuxt modules**: `@nuxt/eslint`, `@nuxt/fonts`, `@nuxt/icon`, `@nuxtjs/i18n`, `@nuxtjs/sanity`, `@nuxtjs/sitemap`
- **Sanity**: GROQ queries in `app/queries/`, generated types in `@repo/sanity` (`packages/sanity/types.ts`), `composeSanitySeo` for SEO data, and Sanity image support in `<MediaAsset>`
- **GSAP**: ScrollTrigger and ScrollSmoother (client plugin and composables; ScrollTo and other addons stubbed for opt-in)
- **Page transitions**: global middleware with loader and site state; after each client-side navigation the layout moves focus to `<main>` and `<NuxtRouteAnnouncer>` announces the title
- **SCSS**: variables, typography mixins, breakpoints, and component, page and layout styles in `app/assets/scss/` with auto-imported partials (see [Styles](#styles))
- **Icons**: local custom collection under `app/assets/icon` (prefix `i`; add SVGs to the folder); use `<AppIcon name="i:<file>">`, not `<Icon>`, because it renders the icon on the client only (server-rendered icons cause hydration mismatches and flashes)
- **Reveal components**: text/chars/lines/text mask/underline animation helpers
- **Composables**: viewport, scroll smoother, site state, GSAP helpers, reduced motion (`useReducedMotion`), modal lifecycle, inert page and focus handling (`useModal`), closing a popover or menu on Escape and outside presses (`useDismissable`), keeping the links of animated split text clickable and showing keyboard focus on the visible copy while screen readers and the keyboard use the hidden one (`useSplitCopy`, `composables/split-copy.ts`), page meta, and utilities
- **Tests**: Vitest with a `unit` and an `e2e` project (see [tests/README.md](tests/README.md))

## Project structure

```
app/
├── assets/scss/
│   ├── app/             # Global styles, tokens, typography
│   ├── components/      # Per-component styles, same path as the component
│   ├── layout/          # Per-layout styles
│   └── pages/           # Per-page styles (and the error page's)
├── components/          # Layout, reveal, media and text components
├── composables/         # Shared Vue composables (incl. page-meta)
├── layouts/             # Default layout (ScrollSmoother wrapper)
├── middleware/          # Trailing-slash removal, page transitions
├── pages/               # Routes (index = home)
├── plugins/             # GSAP client plugin
├── queries/             # GROQ queries (defineQuery)
├── types/               # Shared TypeScript types (Sanity types live in @repo/sanity)
└── utils/               # Helpers (incl. Sanity image URLs and composeSanitySeo)
i18n/                    # Locale messages and i18n config
public/                  # Static assets (favicons, OG thumbnail, …)
```

## Styles

Components don't hold styles: they live in `.scss` files under `app/assets/scss/` and the component imports its file at the top of its `<script lang="ts" setup>`.

- `components/<path>.scss`: same path as the component (`components/reveal/underline.vue` imports `assets/scss/components/reveal/underline.scss`)
- `pages/<page>.scss`: a page, and `error.vue` (`pages/index.vue` imports `pages/home.scss`)
- `layout/<layout>.scss`: a layout (`layouts/default.vue` imports `layout/default.scss`)
- The only `<style>` allowed in a `.vue` file is a plain one that binds CSS variables with `v-bind()` (see `components/layout/loader.vue`). ESLint fails on any `<style>` with a `lang`, `scoped` or `module` attribute (`vue/block-lang` and `vue/enforce-style-attribute` in `packages/linting-config/eslint.mjs`)

## Before you start a new project

Search the repo for `TODO` and resolve each item. They mark decisions that vary per client or site.

### 1. Design tokens: `app/assets/scss/app/_vars.scss`

Define CSS custom properties: brand colors, spacing, animation curves, layout breakpoints, etc. The file currently has `TODO` placeholders for default text and background colors.

### 2. Typography: `_typo.scss` and `index.scss`

- Add font-family mixins and size/weight mixins in `_typo.scss`
- Populate the `@each` style lists in `index.scss` to generate utility classes (e.g. `.text-h1`, `.text-body-1-regular`; weight classes are already wired)
- A **fluid rem base** is already enabled (`1px` at design width, scaling above `screen-lg`), so unstyled text renders at 1px until typography is set; adjust or remove it if the project uses a different sizing system

### 3. Default body class: `nuxt.config.ts`

Set `app.head.bodyAttrs.class` to the project's default typography utility (e.g. `text-body-1-regular`).

### 4. Fonts: `nuxt.config.ts`

Uncomment and configure the `@nuxt/fonts` block: font families, weights, preload, and disable unused providers.

### 5. i18n: `nuxt.config.ts`, `i18n/`, `app/types/i18n/`

- Review `i18n` in `nuxt.config.ts`: it ships with the `prefix` strategy; locales (`en`, `es`) and the default locale come from `packages/sanity/locales.ts`
- Add locale files under `i18n/locales/` (registered in `i18n/i18n.config.ts`) and extend the `LocaleTexts` type in `app/types/i18n/app.ts`
- To add or remove a locale, follow the steps in the [root README](../../README.md#localization)

### 6. Inline styles: `nuxt.config.ts`

Review `features.inlineStyles`: the predicate decides which styles are inlined for faster first paint. Its `id` is the path of the `.vue` file that imports the stylesheet (e.g. `app/components/layout/loader.vue`), not the path of the `.scss` file: the stylesheet's own path alone never inlines it. So a component's folder and file names are what the checks match (`/layout/` covers `components/layout/` and `/layouts/` covers `layouts/`). Adjust them for your component set.

### 7. GSAP plugins: `app/plugins/gsap.client.ts`

Register only the GSAP addons the project needs (ScrollTo, DrawSVG, CustomEase, Draggable, Flip, …). ScrollSmoother settings (`smooth`, `effects`, etc.) can be tuned here too.

### 8. SEO: `packages/sanity/seo.ts`, `app/composables/page-meta.ts` and `nuxt.config.ts`

`app.vue` (and `error.vue`, which replaces it on errors) calls `usePageMeta`: it sets the default SEO from the Sanity `settings` document (title, description, Open Graph and Twitter tags). The locale tags (`lang`, hreflang, canonical, `og:locale`) come from i18n strict SEO (`i18n.experimental.strictSeo`), so don't call `useLocaleHead`: it throws in strict mode. Pages call `usePageMeta` with only their own values, so anything they leave empty falls back to those defaults (see [SEO](../../README.md#seo) in the root README).

- Set `siteName` and `fallbackTitleFormat` in `packages/sanity/seo.ts` (editors can override the format from Settings)
- Set the default OG image in `usePageMeta`
- Set the meta colors and favicons in `app.head` (`nuxt.config.ts`)

### 9. Public assets: `public/`

Add favicons under `public/favicon/` and an OG thumbnail at `public/thumbnail.jpg` (the favicons are referenced by `app.head` in `nuxt.config.ts`, the thumbnail by `usePageMeta`).

### 10. Error page: `app/error.vue`

Replace the minimal status-code placeholder with a styled error view.

### 11. Locale copy: `i18n/locales/`

Replace placeholder strings and expand the `LocaleTexts` type as you add keys.

After the checklist, add icons under `app/assets/icon` and start building pages under `app/pages/`, adding a query in `app/queries/` for each new Sanity-backed page.
