import { HOME_QUERY } from '~/queries/home';
import type { HOME_QUERY_RESULT } from '@repo/sanity';


/**
 * Data of the home page, shared by the page's route middleware and the page.
 * It holds the data of the active locale: switching the locale must do a full reload,
 * so data fetched in another locale is never reused.
 * @returns The `data` state, and an async `fetch(isForced?)`, which fetches it unless the
 * state was already fetched (or `isForced` is true). `undefined` means not fetched yet and
 * `null` means fetched with no document, so an empty result isn't fetched again.
 * Navigating back to the page doesn't fetch again: only a full reload does, because the
 * state is fresh then. A failed fetch throws, so the error page shows.
 */
export const usePageHome = () =>
{
  const data = useState<HOME_QUERY_RESULT | undefined>('page-home');


  const fetch = async (isForced?: boolean) =>
  {
    if (data.value !== undefined && !isForced) return;

    const locale = useNuxtApp().$i18n.locale.value;
    data.value = await useSanity().client.fetch<HOME_QUERY_RESULT>(
      HOME_QUERY,
      { locale }
    );
  };


  return {
    data,
    fetch,
  };
};
