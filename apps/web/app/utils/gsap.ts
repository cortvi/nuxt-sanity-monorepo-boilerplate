export const ONCE_UNLESS_DEV = {
  toggleActions: import.meta.dev ?
    'play none none reset' :
    'play none none none',
  once: !import.meta.dev,
};
