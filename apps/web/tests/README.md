# Web tests

How to run the web app's tests, and the helpers they share.

## How to run

From the repo root `pnpm test` (or `pnpm --filter web test`) runs the unit project and `pnpm --filter web test:e2e` the e2e one; from `apps/web` they are `pnpm test` and `pnpm test:e2e`. The projects are defined in `vitest.config.ts`.

| Project | Files | What it needs | Command |
| --- | --- | --- | --- |
| `unit` | `tests/nuxt/**/*.test.ts` | Nothing: plain Node, no Nuxt, Sanity or network. The `~` alias points to `app/`; Nuxt auto-imports the code under test relies on (`useRoute`, `$fetch`, ...) are stubbed in the test. | `pnpm test` |
| `e2e` | `tests/e2e/**/*.test.ts` | `apps/web/.env` with `NUXT_SITE_URL`, `NUXT_SANITY_PROJECT_ID` and `NUXT_SANITY_DATASET` (the config loads it; where there is no `.env`, as in CI, set them in the environment), network access to the Sanity CDN, and a Nuxt build (`@nuxt/test-utils` `setup` does it). 60 s test timeout. | `pnpm --filter web test:e2e` |

One file: `pnpm --filter web exec vitest run <path>`; one test: add `-t "<test name>"`.

Why the unit folder is `tests/nuxt/`: Nuxt's generated tsconfig (`.nuxt/tsconfig.app.json`) includes `tests/nuxt/**`, so `pnpm typecheck` checks those tests with the `~` alias and the auto-import types. `tests/e2e/**` and `tests/utils/**` are checked by the node tsconfig instead (`typescript.nodeTsConfig` in `nuxt.config.ts`). Inside `tests/nuxt/` the folders mirror `app/` (`utils/`, `composables/`); `utils/seo.test.ts` tests `@repo/sanity`'s `formatTitle`, which the app calls.

## Conventions

- Each test file starts with a `/** */` comment: why the file exists, and what is left out on purpose.
- `describe` blocks are named by behaviour (`it('uses the site format when there is none')`); tests read like a spec.
- A gap worth covering later is an `it.todo('...')`, not a comment or a skipped test.

## Helpers

`tests/utils/` (e2e only):

- `head.ts`: `snapshotFromHtml(html)` reads `lang`, the title count, canonical, `og:*` and the hreflang alternates from the server HTML, in a shape that compares with `toEqual`.
