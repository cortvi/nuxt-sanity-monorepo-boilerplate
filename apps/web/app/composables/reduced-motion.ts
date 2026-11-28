const QUERY = '(prefers-reduced-motion: reduce)';


/**
 * Whether the visitor prefers reduced motion. It is read on first access and not
 * updated afterwards: effects don't respond to live preference changes.
 * @returns A computed boolean, always `false` on the server.
 */
export const useReducedMotion = () => computed(() =>
  import.meta.client &&
    window.matchMedia(QUERY).matches);
