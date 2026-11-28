/**
 * Why: the locale head tags (`lang`, canonical, `og:*`, hreflang) come from the i18n
 * strict SEO setup and are invisible in the browser, so only the server HTML shows
 * when one is missing or duplicated. It builds the app once and reads the home page.
 *
 * Left out on purpose: the title text and description (content from the CMS), the
 * social image, and pages other than the home (they share the same i18n setup).
 */
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { $fetch, setup } from '@nuxt/test-utils/e2e';
import { defaultLocale, locales } from '@repo/sanity';
import { snapshotFromHtml } from '../utils/head';


await setup({ rootDir: fileURLToPath(new URL('../..', import.meta.url)) });

const BASE_URL = (process.env.NUXT_SITE_URL ?? '').replace(/\/$/, '');

const urlOf = (id: string) => `${BASE_URL}/${id}`;
const shortOf = (language: string) => language.split('-')[0];
const ogLocaleOf = (language: string) => language.replace('-', '_');
const sorted = (values: string[]) => [...values].sort();

// An hreflang for every locale, in its full and short language, and the default one:
const alternates = sorted([
  ...locales.flatMap(({ id, language }) => [
    `${language} ${urlOf(id)}`,
    `${shortOf(language)} ${urlOf(id)}`,
  ]),
  `x-default ${urlOf(defaultLocale)}`,
]);


describe('SSR head of the home page', () =>
{
  describe.each(locales)('/$id', ({ id, language }) =>
  {
    it('has the locale tags, once each', async () =>
    {
      const { ogLocaleAlternate, ...head } = snapshotFromHtml(await $fetch<string>(`/${id}`));

      expect(head).toEqual({
        lang: language,
        titles: 1,
        canonical: [urlOf(id)],
        ogUrl: [urlOf(id)],
        ogLocale: [ogLocaleOf(language)],
        alternates,
      });

      // i18n 10.4.0 strict SEO also lists the bare language of every hreflang
      // (e.g. "es"), which is not a valid Open Graph locale:
      /* TODO: Remove this tolerance and expect the regional values alone */
      const others = locales.filter(locale => locale.id !== id);
      const shorts = locales.map(({ language }) => shortOf(language));
      const regional = ogLocaleAlternate.filter(value => value.includes('_'));
      const bare = ogLocaleAlternate.filter(value => !value.includes('_'));
      expect(regional).toEqual(sorted(others.map(({ language }) => ogLocaleOf(language))));
      expect(bare.every(value => shorts.includes(value))).toBe(true);
    });
  });

  it.todo('has the locale head on `/` after it redirects to the detected locale');
  it.todo('lists hreflang alternates only for the locales a page exists in');
});
