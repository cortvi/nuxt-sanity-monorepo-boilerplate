import { formatTitle } from '@repo/sanity';
import type { SeoDefaultData, SeoData } from '~/types/seo';


/**
 * Sets the page title, description, and Open Graph and Twitter tags.
 * Missing values fall back to the site defaults held in `defaultValues`.
 * The locale tags (lang, hreflang, canonical, og:locale) come from i18n strict SEO,
 * and the static ones (meta colors, favicons) from `app.head` in `nuxt.config.ts`.
 * @param seo - SEO data of the page, a ref or getter so it can change after setup.
 * @returns `defaultValues`, the shared state with the site-wide SEO defaults.
 */
export const usePageMeta = (
  seo?: MaybeRefOrGetter<Partial<SeoData> | undefined>
) =>
{
  const siteConfig = useSiteConfig();

  const defaultValues = useState<Partial<SeoDefaultData>>('page-meta-default-values');

  const seoData = computed(() =>
    toValue(seo)
  );
  const title = computed(() =>
  {
    const title = seoData.value?.title ?? defaultValues.value?.title;
    if (!title) return siteConfig.name;
    return formatTitle(title, {
      format: defaultValues.value?.titleFormat,
      ignoreFormat: seoData.value?.ignoreFormat ?? defaultValues.value?.ignoreFormat,
    });
  });
  const description = computed(() =>
    seoData.value?.description ?? defaultValues.value?.description
  );
  /* TODO: add default SEO image */
  const image = computed(() =>
    seoData.value?.image ??
    defaultValues.value?.image ??
    siteConfig.url + '/thumbnail.jpg'
  );

  useSeoMeta({
    title,
    description,

    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,

    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
    twitterCard: 'summary_large_image',
  });


  return {
    defaultValues,
  };
};
