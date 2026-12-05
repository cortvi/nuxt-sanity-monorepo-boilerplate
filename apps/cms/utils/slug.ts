import { getDraftId, getPublishedId, type SlugIsUniqueValidator, type SlugSourceFn } from 'sanity';
import { apiVersion } from '@repo/sanity';
import { isLocaleItem, pickLocaleValue } from './validation';


/**
 * Source of a localized slug: the title in the language of the slug's own array item.
 * @param document - The document being edited.
 * @param document.title - The localized title.
 * @param context - The slug source context.
 * @param context.parent - The array item that holds the slug.
 * @returns The title in the language of the slug, or an empty string.
 */
export const localizedSlugSource: SlugSourceFn = ({ title }, { parent }) =>
{
  if (!isLocaleItem(parent)) return '';

  return pickLocaleValue(title, parent.language) ?? '';
};

/**
 * Checks the slug is not used by another document in the same language, as the default check
 * ignores arrays. Drafts and versions of the document itself are skipped.
 * @param slug - The slug to check.
 * @param context - The validation context.
 * @param context.document - The document being edited.
 * @param context.parent - The array item that holds the slug.
 * @param context.path - The path of the slug field in the document.
 * @param context.getClient - Returns a Sanity client.
 * @returns `true` when no other document uses the slug in that language.
 */
export const isUniqueLocalizedSlug: SlugIsUniqueValidator = (
  slug,
  { document, parent, path, getClient }
) =>
{
  if (!document) throw new Error('Cannot check the slug without its document');
  if (!isLocaleItem(parent)) throw new Error('The slug is not inside an internationalized array');

  // The first segment of the path is the document field that holds the array:
  const field = path?.[0];
  if (typeof field !== 'string') throw new Error('Cannot check the slug without its field name');

  return getClient({ apiVersion })
    .withConfig({ perspective: 'raw' })
    .fetch<boolean>(
      `!defined(*[
        _type == $type &&
        !(_id in [$draftId, $publishedId]) &&
        !sanity::versionOf($publishedId) &&
        count(@[$field][language == $language && value.current == $slug]) > 0
      ][0]._id)`,
      {
        type: document._type,
        field,
        draftId: getDraftId(document._id),
        publishedId: getPublishedId(document._id),
        language: parent.language,
        slug,
      },
      { tag: 'validation.localized-slug-is-unique' }
    );
};
