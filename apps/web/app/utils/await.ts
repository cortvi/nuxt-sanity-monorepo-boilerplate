/**
 * Waits for the next animation frame.
 * Browser only: it uses `requestAnimationFrame`.
 * @returns A promise that resolves on the next frame.
 */
export const skipFrame = () =>
  new Promise(r => requestAnimationFrame(r));

/**
 * Waits for a given time.
 * @param miliseconds - The time to wait, in milliseconds.
 * @returns A promise that resolves once the time has passed.
 */
export const skipTime = (miliseconds: number) =>
  new Promise(r => setTimeout(r, miliseconds));

/**
 * Waits until a value is truthy, checking it on every Vue tick.
 * @param getter - A ref or getter of the value to wait for.
 * @returns A promise that resolves with the value once it is truthy.
 */
export const waitFor = async<T>(getter: MaybeRefOrGetter<T | undefined>) =>
{
  while (!toValue(getter)) await nextTick();
  return toValue(getter)!;
};

/**
 * Waits for the CSS transitions and animations running on an element to end.
 * Only the element's own animations count, not its descendants'. Cancelled ones count
 * as ended. Resolves at once when none is running, e.g. with a 0ms duration (reduced
 * motion), so call it after the update that starts the transition has been applied.
 * @param el - The element whose transitions are awaited.
 */
export const waitForTransitions = async (el: Element) =>
{
  await Promise.allSettled(el.getAnimations().map(animation => animation.finished));
};
