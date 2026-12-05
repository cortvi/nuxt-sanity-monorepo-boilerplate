/** Everything the head has to get right on a page, in a comparable shape */
export type HeadSnapshot = {
  lang: string | null
  titles: number
  canonical: string[]
  ogUrl: string[]
  ogLocale: string[]
  ogLocaleAlternate: string[]
  alternates: string[]
};

/**
 * Copies a list and sorts it, so lists compare regardless of order.
 * @param values - The list to sort.
 * @returns A sorted copy.
 */
export const sorted = (values: string[]) => [...values].sort();


/**
 * Reads the head of the HTML the server sent.
 * Lists are sorted so they compare regardless of tag order; alternates are
 * `"<hreflang> <href>"` strings.
 * @param html - The server HTML of a page, e.g. from `$fetch`.
 * @returns The `lang` of `<html>` and the SEO tags of `<head>`.
 */
export const snapshotFromHtml = (html: string): HeadSnapshot =>
{
  const lang = /<html\b[^>]*\slang="([^"]*)"/.exec(html)?.[1] ?? null;
  const head = /<head\b[^>]*>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? '';

  const elements = [...head.matchAll(/<(meta|link|title)\b([^>]*)>/g)].map(([, tag, raw]) =>
  {
    if (!tag || raw === undefined) throw new Error('Unreadable head element');
    const attrs: Record<string, string> = {};
    for (const [, name, value] of raw.matchAll(/([^\s=/]+)(?:="([^"]*)")?/g))
    {
      if (!name) throw new Error(`Unreadable attribute in <${tag}${raw}>`);
      attrs[name] = value ?? '';
    }
    return {
      tag,
      attrs,
    };
  });
  const values = (tag: string, key: string, value: string, read: string) =>
    elements
      .filter(el => el.tag === tag && el.attrs[key] === value)
      .map(({ attrs }) => attrs[read] ?? '');

  return {
    lang,
    titles: elements.filter(({ tag }) => tag === 'title').length,
    canonical: values('link', 'rel', 'canonical', 'href'),
    ogUrl: values('meta', 'property', 'og:url', 'content'),
    ogLocale: values('meta', 'property', 'og:locale', 'content'),
    ogLocaleAlternate: sorted(values('meta', 'property', 'og:locale:alternate', 'content')),
    alternates: sorted(elements
      .filter(({ tag, attrs }) => tag === 'link' && attrs.rel === 'alternate')
      .map(({ attrs }) => `${attrs.hreflang} ${attrs.href}`)),
  };
};
