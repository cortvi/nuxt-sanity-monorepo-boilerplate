/**
 * Listens to a window event while the component is mounted.
 * @param event - The window event.
 * @param callback - Called on every event, and once on mount unless skipped.
 * @param options - Optional settings.
 * @param options.skipMountedCall - Don't call `callback` on mount.
 */
export const useWindowListen = (
  event: 'resize' | 'scroll',
  callback: () => void,
  options?: {
    skipMountedCall?: boolean
  }
) =>
{
  onMounted(() =>
  {
    window.addEventListener(event, callback);
    if (!options?.skipMountedCall) callback();
  });
  onUnmounted(() => window.removeEventListener(event, callback));
};
