import type { SlugIsUniqueValidator, SlugSourceFn } from 'sanity';
import { getDraftId, getPublishedId } from 'sanity';
import { apiVersion } from '@repo/sanity';
import { isLocaleItem } from './validation';


/** Source of a localized slug: the title in the language of the slug's own array item */
export const localizedSlugSource: SlugSourceFn = ({ title }, { parent }) =>
{
  if (!isLocaleItem(parent) || !Array.isArray(title)) return '';

  const item: unknown = title.find(row =>
    isLocaleItem(row) && row.language === parent.language
  );
  return isLocaleItem(item) && typeof item.value === 'string' ? item.value : '';
};

/**
 * Checks the slug is not used by another document in the same language, as the default check
 * ignores arrays. Drafts and versions of the document itself are skipped.
 */
export const isUniqueLocalizedSlug: SlugIsUniqueValidator = (
  slug,
  { document, parent, getClient }
) =>
{
  if (!document) throw new Error('Cannot check the slug without its document');
  if (!isLocaleItem(parent)) throw new Error('The slug is not inside an internationalized array');

  return getClient({ apiVersion })
    .withConfig({ perspective: 'raw' })
    .fetch<boolean>(
      `!defined(*[
        _type == $type &&
        !(_id in [$draftId, $publishedId]) &&
        !sanity::versionOf($publishedId) &&
        count(slug[language == $language && value.current == $slug]) > 0
      ][0]._id)`,
      {
        type: document._type,
        draftId: getDraftId(document._id),
        publishedId: getPublishedId(document._id),
        language: parent.language,
        slug,
      },
      { tag: 'validation.localized-slug-is-unique' }
    );
};
