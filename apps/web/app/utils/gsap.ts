declare const __REPLAY_ANIMATIONS__: boolean;

const IS_REPLAYING = import.meta.dev || __REPLAY_ANIMATIONS__;

/**
 * ScrollTrigger options that play an animation once. In dev, or when
 * `__REPLAY_ANIMATIONS__` is set (`NUXT_REPLAY_ANIMATIONS=true`), it resets when
 * scrolled back so it can replay.
 * `once` only kills the trigger when it reaches its end, so `onLeaveBack` still fires when
 * scrolling back above the start before that: wrap the callbacks that hide a reveal again
 * in `getIfReplaying`.
 */
export const ONCE_UNLESS_REPLAYING = {
  toggleActions: IS_REPLAYING ?
    'play none none reset' :
    'play none none none',
  once: !IS_REPLAYING,
};

/**
 * Keeps a callback only when animations replay (dev, or `__REPLAY_ANIMATIONS__`), so a
 * reveal's "hide again" callback (e.g. `onLeaveBack`) doesn't exist when it must stay
 * revealed.
 * @param callback - The callback that only makes sense when replaying.
 * @returns The callback when replaying, `undefined` otherwise.
 */
export const getIfReplaying = <TArgs extends unknown[]>(callback: (...args: TArgs) => void) =>
  IS_REPLAYING ? callback : undefined;

/**
 * Runs `callback` in a GSAP context once the fonts have loaded, because they change the
 * line breaks of the text SplitText splits. Does nothing when the context has been
 * reverted meanwhile. Client only.
 * @param context - The context to add the callback to, e.g. the one `onMount` receives.
 * @param callback - What to run; what it creates is reverted with the context.
 */
export const addAfterFonts = async (context: gsap.Context, callback: () => void) =>
{
  await document.fonts.ready;
  if (context.isReverted) return;
  context.add(callback);
};
