export const siteName = 'Nuxt-Sanity boilerplate';


/** Placeholder replaced by the page title in the site title format */
export const titleToken = '{{title}}';

/* TODO: configure fallback title format */
export const fallbackTitleFormat = `${titleToken} — ${siteName}`;

/**
 * Applies the site title format to a title, unless `ignoreFormat` is set.
 * The title goes in every token of the format, as typed (`$` sequences included).
 * @param title - The page title.
 * @param options - How to format it.
 * @param options.format - The site title format. Defaults to `fallbackTitleFormat` when empty.
 * @param options.ignoreFormat - Return the title as it is, without the format.
 * @returns The formatted title.
 */
export const formatTitle = (
  title: string,
  { format, ignoreFormat }: {
    format?: string | null
    ignoreFormat?: boolean | null
  } = {}
) =>
  ignoreFormat ?
    title :
    (format || fallbackTitleFormat).replaceAll(titleToken, () => title);
