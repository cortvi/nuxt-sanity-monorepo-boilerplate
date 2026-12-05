import type { WatchSource } from 'vue';
import { gsap } from 'gsap';


/**
 * Runs GSAP code in `gsap.context`s scoped to a component root. They are reverted
 * when the scope is lost and on unmount.
 * Keeps two separate contexts, one for `onMount` and one for `onReady`, so reverting
 * one doesn't undo the other's state.
 * @param options - The scope, callbacks and sources of the contexts.
 * @param options.scope - Root element the contexts are scoped to. Nothing runs while
 * it is empty.
 * @param options.onMount - Called when the component is mounted, and again whenever
 * `sources` change.
 * @param options.onReady - Called on the first reveal (`isRevealed`), and again
 * whenever `scope` or `sources` change, also if they changed while hidden.
 * @param options.sources - Extra sources that re-create the contexts when they change.
 * @param options.isRecreatedOnReveal - Whether every reveal (`isRevealed` turning true,
 * e.g. on each page transition) reverts and re-creates the `onReady` context.
 * Defaults to `false`: the context is kept, so persistent components (the logo) don't
 * lose a finished animation.
 * @returns `{ revert }`, which reverts both contexts.
 */
export const useGsap = (options: {
  scope: Ref<HTMLElement | undefined | null>
  /**
   * Called when reveal is allowed site-wise.
   * Then, re-called whenever sources change.
   */
  onReady?: gsap.ContextFunc
  /**
   * Called when component is mounted.
   * Then, re-called whenever sources change.
   */
  onMount?: gsap.ContextFunc
  sources?: WatchSource | WatchSource[]
  /**
   * Re-create the onReady context on every reveal, not only when scope or sources change.
   * @default false
   */
  isRecreatedOnReveal?: boolean
}) =>
{
  // Separate contexts, so reverting one callback doesn't undo the other's state:
  let mountCtx: gsap.Context | undefined;
  let readyCtx: gsap.Context | undefined;

  const createContext = (
    previous: gsap.Context | undefined,
    callback: gsap.ContextFunc,
    scope: HTMLElement
  ) =>
  {
    previous?.revert();
    return gsap.context(callback, scope);
  };
  const revert = () =>
  {
    mountCtx?.revert();
    readyCtx?.revert();
    // So the next reveal or scope return creates it again:
    readyCtx = undefined;
  };


  if (options.onMount)
  {
    // Recall onMount callback when extra sources change:
    if (options.sources)
    {
      const sources: WatchSource[] = [
        options.scope,
        ...Array.isArray(options.sources) ?
          options.sources :
          [options.sources],
      ];
      watch(sources, () =>
      {
        if (!options.scope.value) return;
        mountCtx = createContext(mountCtx, options.onMount!, options.scope.value);
      }, {
        flush: 'post',
        immediate: true,
      });
    }
    // Only call when there are no sources to watch, otherwise it will be called twice:
    else onMounted(() =>
    {
      if (!options.scope.value) return;
      mountCtx = createContext(mountCtx, options.onMount!, options.scope.value);
    });
  }


  if (options.onReady)
  {
    const { isRevealed } = useSiteState();
    const sources: WatchSource[] = [options.scope];
    if (options.sources) sources.push(...(
      Array.isArray(options.sources) ?
        options.sources :
        [options.sources]
    ));

    // Set when scope or sources change, and kept until the context is re-created
    // (it can change while hidden):
    let isReadyStale = false;
    const runReady = () =>
    {
      if (!options.scope.value || !isRevealed.value) return;

      // A reveal alone keeps the existing context, unless asked to re-create it:
      if (readyCtx && !isReadyStale && !options.isRecreatedOnReveal) return;

      isReadyStale = false;
      readyCtx = createContext(readyCtx, options.onReady!, options.scope.value);
    };

    watch(sources, () =>
    {
      isReadyStale = true;
      runReady();
    }, {
      flush: 'post',
      immediate: true,
    });
    watch(isRevealed, runReady, { flush: 'post' });
  }


  // Cleanup on scope change:
  watch(options.scope, () =>
  {
    if (!options.scope.value) revert();
  });
  onUnmounted(() => revert());


  return { revert };
};
