import type { RuleDef } from 'sanity';
import { locales } from '@repo/sanity';


export type LocaleItem<T> = { _key: string, language?: string | null, value?: T | null };

/** Whether `value` is a row of an internationalized array */
export const isLocaleItem = (value: unknown): value is LocaleItem<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  '_key' in value &&
  typeof value._key === 'string';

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
