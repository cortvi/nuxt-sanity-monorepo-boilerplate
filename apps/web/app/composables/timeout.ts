type Timeout = ReturnType<typeof setTimeout>;
const KEY = 'site-timeouts';

/**
 * Runs `callback` after `delay`, keyed by `id`: calling it again with the same `id`
 * replaces the pending timer. Timers are app-wide: they survive the component that
 * started them (so site state they reset, like `isRefreshingGsap`, never gets stuck),
 * and are cancelled only explicitly with `useClearTimeout(id)`.
 * @param id - Key of the timer.
 * @param delay - Delay in milliseconds.
 * @param callback - Called when the delay passes.
 */
export const useTimeout = (id: string, delay: number, callback: () => void) =>
{
  const siteTimeouts = useState<Record<string, Timeout>>(KEY, () => ({}));

  // Deliberately not cleared on unmount: callbacks reset site-wide state that must
  // outlive the caller, which may also be middleware, outside any component:
  let timeout = siteTimeouts.value[id];
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(callback, delay);
  siteTimeouts.value[id] = timeout;
};


/**
 * Clears the pending timer set with `useTimeout`, if any.
 * @param id - Key of the timer.
 */
export const useClearTimeout = (id: string) =>
{
  const siteTimeouts = useState<Record<string, Timeout>>(KEY, () => ({}));
  const timeout = siteTimeouts.value[id];
  if (timeout)
  {
    clearTimeout(timeout);
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete siteTimeouts.value[id];
  }
};
