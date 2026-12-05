import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import type { MediaImage } from '~/types/components/media-asset';
import type { SanitySeoDefault, SanitySeo, SeoDefaultData, SeoData } from '~/types/seo';


// The share image size, in pixels:
const SEO_IMAGE_WIDTH = 1200;
const SEO_IMAGE_HEIGHT = 630;


/**
 * Whether a URL is served by the Sanity images CDN.
 * @param url - The URL to check.
 * @returns `true` when it is a Sanity image URL.
 */
export const isSanityImageUrl = (url: string) => url.startsWith('https://cdn.sanity.io/images/');


/**
 * Builds a Sanity CDN image URL cropped to the given size,
 * respecting the image's crop & hotspot when `source` is an image object.
 * Needs the Nuxt app context (it calls `useSanity`).
 * @param source - The Sanity image object, asset reference or URL.
 * @param options - The size to crop to.
 * @param options.width - Width in pixels.
 * @param options.height - Height in pixels.
 * @returns The image URL.
 */
export const toSanityImageUrl = (
  source: SanityImageSource,
  options: {
    width?: number
    height?: number
  }
): string =>
{
  const globalScale = 1.2;
  let image = createImageUrlBuilder(useSanity().client)
    .image(source)
    .fit('crop')
    .auto('format');
  if (options.width) image = image.width(Math.round(options.width * globalScale));
  if (options.height) image = image.height(Math.round(options.height * globalScale));
  return image.url();
};


/**
 * Maps an `IMAGE_FRAGMENT` result to the data `MediaAsset` expects.
 * @param image - The image, with its optional blur-up thumbnail and alt text.
 * @returns The `MediaAsset` image data.
 */
export const toMediaImage = (
  image: SanityImageSource & {
    lqip?: string | null
    alt?: string | null
  }
): MediaImage => ({
  type: 'image',
  source: image,
  blurUpThumb: image.lqip,
  alt: image.alt,
});


/**
 * Maps a `SEO_FRAGMENT` result to be used by `usePageMeta`:
 * - crops the image to a 1200×630 JPG respecting its crop & hotspot.
 * @param seo - The `SEO_FRAGMENT` result, as a value, ref or getter.
 * @returns A computed with the SEO data, or `undefined` while there is none.
 */
export const composeSanitySeo = (
  seo: MaybeRefOrGetter<SanitySeoDefault | SanitySeo | undefined>
) =>
{
  const imageBuilder = createImageUrlBuilder(useSanity().client);
  return computed<SeoDefaultData | SeoData | undefined>(() =>
  {
    const data = toValue(seo);
    if (!data) return;
    return {
      ...data,
      image: data.image?.asset ?
        imageBuilder.image(data.image)
          .width(SEO_IMAGE_WIDTH)
          .height(SEO_IMAGE_HEIGHT)
          .fit('crop')
          .format('jpg')
          .url() :
        null,
    };
  });
};
