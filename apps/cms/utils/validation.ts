import type { RuleDef } from 'sanity';
import { locales } from '@repo/sanity';


export type LocaleItem<T> = { _key: string, language?: string | null, value?: T | null };

/** Whether `value` is a row of an internationalized array */
export const isLocaleItem = (value: unknown): value is LocaleItem<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  '_key' in value &&
  typeof value._key === 'string';

/**
 * Reads the string `value` of the row of an internationalized array that has the language.
 * @param items - The array to search, of any shape.
 * @param language - The language of the row.
 * @returns The value, or `undefined` when there is no such row or its value isn't a string.
 */
export const pickLocaleValue = (items: unknown, language?: string | null) =>
{
  if (!Array.isArray(items)) return;
  const item: unknown = items.find(row => isLocaleItem(row) && row.language === language);
  if (isLocaleItem(item) && typeof item.value === 'string') return item.value;
};

/** Validates each locale of a localized field, flagging the input of every failing locale */
export const localeValidation = <R extends RuleDef<R>, T>(
  rule: R,
  predicate: (value?: T) => boolean,
  message: string,
  level: 'error' | 'warning' | 'info' = 'error'
) =>
{
  return rule.custom((value?: LocaleItem<T>[]) =>
  {
    const errors = locales.flatMap(({ id }) =>
    {
      const item = value?.find(({ language }) => language === id);
      if (predicate(item?.value ?? undefined)) return [];
      return [{
        message: `[${id.toUpperCase()}] ${message}`,
        ...item && { path: [{ _key: item._key }, 'value'] },
      }];
    });
    return errors.length ? errors : true;
  })[level]();
};

/** Validation for localized fields that are required in every locale */
export const requiredInAllLocales = <R extends RuleDef<R>, T>(rule: R) =>
{
  return localeValidation(
    rule,
    (value?: T) => !!value,
    'Required'
  );
};
