import { ScrollTrigger } from 'gsap/ScrollTrigger';


/**
 * Refreshes ScrollTrigger after a delay. Scrolling is blocked (`isRefreshingGsap`)
 * until then, and calling it again replaces the pending refresh.
 * @param delay - Delay in milliseconds. Default is 200ms.
 * @param callback - Called after the refresh.
 */
export const useRefreshTriggers = (delay?: number, callback?: () => void) =>
{
  const siteState = useSiteState();
  siteState.isRefreshingGsap.value = true;

  useTimeout('refresh-triggers', delay ?? 200, () =>
  {
    ScrollTrigger.refresh();
    siteState.isRefreshingGsap.value = false;
    callback?.();
  });
};


/**
 * Refreshes ScrollTrigger (see `useRefreshTriggers`) once the images inside an element
 * have loaded or failed, since they change the layout. Lazy images the browser hasn't
 * requested yet are not waited for: they would hold the refresh back forever if never
 * scrolled to, so each one refreshes once when (and if) it loads later.
 * Its listeners are removed on unmount; outside a component setup they are not.
 * @param root - The element whose images are watched.
 */
export const useRefreshTriggersOnImageLoad = (root: HTMLElement) =>
{
  const controller = new AbortController();
  const { signal } = controller;

  const images = [...root.querySelectorAll<HTMLImageElement>('img')]
    .filter(img => !img.complete);
  // `currentSrc` is empty until the browser requests a lazy image:
  const isUnrequested = (img: HTMLImageElement) =>
    img.loading === 'lazy' && !img.currentSrc;
  const pending = images.filter(img => !isUnrequested(img));

  // Not waited for: it may never load, but it changes the layout if it does:
  images.filter(isUnrequested).forEach(img =>
    img.addEventListener('load', () => useRefreshTriggers(), { once: true, signal })
  );

  let remaining = pending.length;
  if (!remaining) useRefreshTriggers();

  const onDone = () =>
  {
    remaining--;
    if (!remaining) useRefreshTriggers();
  };
  pending.forEach(img =>
  {
    img.addEventListener('load', onDone, { once: true, signal });
    img.addEventListener('error', onDone, { once: true, signal });
  });

  // Also called outside setup (e.g. from GSAP contexts), where there is no component:
  if (getCurrentInstance()) onUnmounted(() => controller.abort());
};
