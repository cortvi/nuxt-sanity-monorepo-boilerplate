export const siteName = 'Nuxt-Sanity boilerplate';


/** Placeholder replaced by the page title in the site title format */
export const titleToken = '{{title}}';

/* TODO: configure fallback title format */
export const fallbackTitleFormat = `${titleToken} — ${siteName}`;

/**
 * Applies the site title format to a title, unless `ignoreFormat` is set.
 * The title goes in every token of the format, as typed (`$` sequences included).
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
