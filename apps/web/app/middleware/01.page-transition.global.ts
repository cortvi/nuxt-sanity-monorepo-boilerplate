/* TODO: Configure the page transition duration: wait until the screen is fully hidden */
/* TODO: Configure the page transition duration: wait until the screen is fully visible */
// Both last as long as the loader's fade (see `layout/loader.vue`) plus some rest:
const LOADER_COVER_DELAY = 250; // ms
const LOADER_UNCOVER_DELAY = 450; // ms


export default defineNuxtRouteMiddleware(async (to, from) =>
{
  if (!import.meta.client) return;

  const smoother = useScrollSmoother().value;
  if (!smoother) return;

  const nuxtApp = useNuxtApp();
  const siteState = useSiteState();

  const finishNavigation = () =>
  {
    if (!siteState.isNavigating.value) return;
    siteState.isNavigating.value = false;

    useTimeout('site-page-transition', LOADER_UNCOVER_DELAY, () =>
    {
      if (!smoother.content().isConnected)
      {
        smoother.content('#smooth-content');
        smoother.scrollTrigger.refresh();
      }
      siteState.isRevealed.value = true;
    });
  };

  if (nuxtApp.isHydrating)
  {
    /**
       * Initialise the loading indicator singleton early, so that its
       * internal hooks (`page:loading:start` / `page:loading:end`) are
       * subscribed before the first user navigation fires them.
       *
       * Otherwise the first call to `useLoadingIndicator` happens inside
       * the page transition middleware, which runs *after*
       * `page:loading:start` has already been emitted for that navigation.
       */
    useLoadingIndicator({
      throttle: 0,
      duration: 0,
    });

    // Errors (e.g. 404) can leave the loading indicator progress stuck.
    nuxtApp.hook('page:loading:end', finishNavigation);
    // Error pages replace the page without ending its loading:
    nuxtApp.hook('app:error', finishNavigation);

    // Leaving the error page remounts the layout, so ScrollSmoother's wrapper and
    // content are replaced. After a fatal abort the router also stays on the previous
    // route while the URL shows the error one, so a link back to that route is a
    // redundant navigation that skips this middleware and never updates the URL.
    // Rebuilding the smoother and resyncing the router is too complex: reload on the
    // route the router holds, a deliberate trade-off:
    const router = useRouter();
    nuxtApp.hook('app:error:cleared', ({ redirect }) =>
    {
      const path = router.resolve(redirect ?? router.currentRoute.value.fullPath).href;
      reloadNuxtApp({ path, force: true });
    });
  }
  // When navigating to a new page:
  else if (to.path !== from.path)
  {
    useLoadingIndicator({
      throttle: 0,
      duration: 0,
    });
    // Start transition out:
    siteState.isRevealed.value = false;
    siteState.isNavigating.value = true;

    // Reset page scroll when loader is hiding site:
    await skipTime(LOADER_COVER_DELAY);
    smoother.scrollTop(0);
  }
});
