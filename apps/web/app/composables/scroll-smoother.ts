/**
 * Shared GSAP `ScrollSmoother` instance. The GSAP plugin creates it and passes it in;
 * every other caller gets the stored one.
 * @param smoother - The instance to store. Only the plugin that creates it passes it.
 * @returns The state holding the instance, empty until the plugin has created it.
 */
export const useScrollSmoother = (smoother?: ScrollSmoother) =>
{
  const value = useState('scroll-smoother', () => smoother);
  if (smoother) value.value = smoother;
  return value;
};
