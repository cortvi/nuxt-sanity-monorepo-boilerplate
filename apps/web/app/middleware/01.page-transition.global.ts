export default defineNuxtRouteMiddleware(async (to, from) =>
{
  if (!import.meta.client) return;

  const smoother = useScrollSmoother().value;
  if (!smoother) return;

  const nuxtApp = useNuxtApp();
  const siteState = useSiteState();

  /* TODO: Configure the page transition duration: wait until the screen is fully hidden */
  /* TODO: Configure the page transition duration: wait until the screen is fully visible */
  // Waits that match the loader's fade after the first load (`ANIM_PROPS.revealedDuration`
  // in `layout/loader.vue`, 0.25s): `coverDelay` is that fade and `uncoverDelay` is that
  // fade plus 200 ms of rest:
  const ANIM_PROPS = {
    coverDelay: 250, // ms
    uncoverDelay: 450, // ms
  };

  const finishNavigation = () =>
  {
    if (!siteState.isNavigating.value) return;
    siteState.isNavigating.value = false;

    useTimeout('site-page-transition', ANIM_PROPS.uncoverDelay, () =>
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
      reloadNuxtApp({
        path,
        force: true,
      });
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
    await skipTime(ANIM_PROPS.coverDelay);
    smoother.scrollTop(0);
  }
});
