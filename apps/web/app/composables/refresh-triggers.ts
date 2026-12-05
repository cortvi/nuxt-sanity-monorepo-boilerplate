import { ScrollTrigger } from 'gsap/ScrollTrigger';


const DEFAULT_DELAY = 200; // ms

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

  useTimeout('refresh-triggers', delay ?? DEFAULT_DELAY, () =>
  {
    ScrollTrigger.refresh();
    siteState.isRefreshingGsap.value = false;
    callback?.();
  });
};


/**
 * Refreshes ScrollTrigger (see `useRefreshTriggers`) once the images inside an element
 * have loaded or failed, since they change the layout. Call it only from the component
 * that owns the images and only when they take space in the layout: images never
 * refresh on their own, because every refresh pauses scrolling for its delay and lazy
 * images load while the user scrolls.
 * Lazy images the browser hasn't requested yet are not waited for, as they would hold
 * the refresh back forever if never scrolled to, and they don't refresh when they load
 * later: a component whose lazy images take space on load calls `useRefreshTriggers`
 * itself, or reserves their size.
 * Its listeners are removed on unmount; outside a component setup they are not.
 * @param root - The element whose images are watched.
 */
export const useRefreshTriggersOnImageLoad = (root: HTMLElement) =>
{
  const controller = new AbortController();
  const { signal } = controller;

  // `currentSrc` is empty until the browser requests a lazy image:
  const pending = [...root.querySelectorAll<HTMLImageElement>('img')]
    .filter(img => !img.complete && !(img.loading === 'lazy' && !img.currentSrc));

  let remaining = pending.length;
  if (!remaining) useRefreshTriggers();

  const onDone = () =>
  {
    remaining--;
    if (!remaining) useRefreshTriggers();
  };
  pending.forEach(img =>
  {
    img.addEventListener('load', onDone, {
      once: true,
      signal,
    });
    img.addEventListener('error', onDone, {
      once: true,
      signal,
    });
  });

  // Also called outside setup (e.g. from GSAP contexts), where there is no component:
  if (getCurrentInstance()) onUnmounted(() => controller.abort());
};
