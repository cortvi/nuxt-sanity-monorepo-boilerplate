/**
 * Why: `formatTitle` (in `@repo/sanity`, shared by the app and the CMS) decides
 * every page title, so a wrong format reaches every page.
 *
 * Left out on purpose: `usePageMeta`, which only feeds it to `useSeoMeta` and
 * needs the Nuxt context; the head is checked in `tests/e2e/home-head.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { formatTitle, siteName } from '@repo/sanity';


describe('formatTitle', () =>
{
  it('puts the title in the format at the place of the token', () =>
  {
    expect(formatTitle('About', { format: '{{title}} | Shop' })).toBe('About | Shop');
    expect(formatTitle('About', { format: 'Shop: {{title}}!' })).toBe('Shop: About!');
  });

  it('falls back to the site format when there is none', () =>
  {
    const fallback = `About — ${siteName}`;

    expect(formatTitle('About')).toBe(fallback);
    expect(formatTitle('About', { format: null })).toBe(fallback);
    expect(formatTitle('About', { format: '' })).toBe(fallback);
  });

  it('returns the title as it is when the format is ignored', () =>
  {
    expect(formatTitle('About', { ignoreFormat: true })).toBe('About');
    expect(formatTitle('About', {
      format: '{{title}} | Shop',
      ignoreFormat: true,
    })).toBe('About');
  });

  it('applies the format when ignoring it is off or unset', () =>
  {
    expect(formatTitle('About', {
      format: '{{title}} | Shop',
      ignoreFormat: false,
    })).toBe('About | Shop');
    expect(formatTitle('About', {
      format: '{{title}} | Shop',
      ignoreFormat: null,
    })).toBe('About | Shop');
  });

  it('keeps `$` sequences of the title as typed', () =>
  {
    const format = '{{title}} | Shop';

    expect(formatTitle('Save $$5', { format })).toBe('Save $$5 | Shop');
    expect(formatTitle('Q&A $&', { format })).toBe('Q&A $& | Shop');
    expect(formatTitle('Cost $1 $` $\'', { format })).toBe('Cost $1 $` $\' | Shop');
  });

  it('puts the title in every token of a format that repeats it', () =>
  {
    expect(formatTitle('About', { format: '{{title}} | {{title}}' })).toBe('About | About');
  });
});
