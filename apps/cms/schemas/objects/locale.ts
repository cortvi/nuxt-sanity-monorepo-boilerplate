import { defineArrayMember, defineField } from 'sanity';
import { isUniqueLocalizedSlug, localizedSlugSource } from '../../utils/slug';


/** Registered by `internationalizedArray` as `internationalizedArrayString`,
 * `internationalizedArrayText`, `internationalizedArrayRichText`
 * and `internationalizedArraySlug`
**/
export const localeFieldTypes = [
  'string',
  defineField({
    type: 'text',
    name: 'text',
    rows: 3,
  }),
  // Plain paragraphs with inline emphasis; extend the block to fit the project:
  defineField({
    type: 'array',
    name: 'richText',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{
          title: 'Normal',
          value: 'normal',
        }],
        lists: [],
        marks: {
          decorators: [
            {
              title: 'Strong',
              value: 'strong',
            },
            {
              title: 'Emphasis',
              value: 'em',
            },
          ],
          annotations: [],
        },
      }),
    ],
  }),
  // Needs a `title` field in the document: each language's slug is built from its title:
  defineField({
    type: 'slug',
    name: 'slug',
    options: {
      source: localizedSlugSource,
      maxLength: 96,
      isUnique: isUniqueLocalizedSlug,
    },
  }),
];
