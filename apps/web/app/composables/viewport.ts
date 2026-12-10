import { ScrollTrigger } from 'gsap/ScrollTrigger';


// The server has no window, so these phone-sized values stand in for it:
const SERVER_WIDTH = 430;
const SERVER_HEIGHT = 932;
// A `vh` is 1% of the window height:
const VH_FRACTION = 0.01;
// The window width up to which it counts as mobile:
const MOBILE_BREAKPOINT = 900;


/**
 * Viewport size, breakpoint helpers, and the `--vh` and `--header-height` CSS variables.
 * WARNING: These values must be used only on client-side: read them in `onMounted` or
 * client callbacks, on the server they are placeholders.
 * @returns `width`, `height`, `rem`, `vh` and `headerHeight` (writable computeds);
 * `isTouch`, `isMobile`, `isMobileOrTouch` and `isDesktop`; `pinType` for ScrollTrigger
 * pins; the `isThin`, `isShort` and `remToPx` helpers; and `select` and `selectFrom`,
 * which pick a value by breakpoint.
 */
export const useViewport = () =>
{
  const scrollSmoother = useScrollSmoother();

  const _isFirstTime = useState('viewport-is-first-time', () => true);
  const _width = useState<number | undefined>('viewport-w');
  const _height = useState<number | undefined>('viewport-h');
  const _headerHeight = useState<number | undefined>('viewport-header-height');
  const _rem = useState<number | undefined>('viewport-rem');
  const _vh = useState<number | undefined>('viewport-vh');
  const isMobile = ref(true);
  const pinType = ref<'fixed' | 'transform'>('fixed');

  const width = computed({
    get: () =>
    {
      if (!_width.value)
      {
        if (import.meta.client) _width.value = window.innerWidth;
        else _width.value = SERVER_WIDTH;
      }
      return _width.value;
    },
    set: value => _width.value = value,
  });
  const height = computed({
    get: () =>
    {
      if (!_height.value)
      {
        if (import.meta.client) _height.value = window.innerHeight;
        else _height.value = SERVER_HEIGHT;
      }
      return _height.value;
    },
    set: value => _height.value = value,
  });
  const headerHeight = computed({
    get: () =>
    {
      if (!_headerHeight.value)
      {
        // TODO: match the project's header (selector and default height):
        _headerHeight.value = 92;
        if (import.meta.client) nextTick(() =>
        {
          const navbar = document.querySelector('.c-layout-header>.navbar');
          if (!navbar) return;

          _headerHeight.value = navbar.clientHeight;
          document.documentElement.style.setProperty(
            '--header-height',
            `${_headerHeight.value}px`
          );
        });
      }
      return _headerHeight.value;
    },
    set: value => _headerHeight.value = value,
  });
  const vh = computed({
    get: () =>
    {
      if (!_vh.value)
      {
        if (import.meta.client)
        {
          _vh.value = window.innerHeight * VH_FRACTION;
          document.documentElement.style.setProperty('--vh', `${vh.value}px`);
        }
        else _vh.value = SERVER_HEIGHT * VH_FRACTION;
      }
      return _vh.value;
    },
    set: value => _vh.value = value,
  });
  const rem = computed({
    get: () =>
    {
      if (!_rem.value)
      {
        if (import.meta.client)
        {
          const style = getComputedStyle(document.documentElement);
          _rem.value = parseFloat(style.fontSize);
        }
        else _rem.value = 1;
      }
      return _rem.value;
    },
    set: value => _rem.value = value,
  });
  const isTouch = computed(() =>
  {
    if (import.meta.client) return !!ScrollTrigger.isTouch;
    else return true;
  });
  const isMobileOrTouch = computed(() => isMobile.value || isTouch.value);
  const isDesktop = computed(() => !isMobile.value);


  const isThin = (w?: number) => width.value <= (w ?? MOBILE_BREAKPOINT);
  const isShort = (h: number) => height.value <= h;
  const remToPx = (remAmount: number) => remAmount * rem.value;

  /**
   * Desktop first (window.width <= options.key)
   * @param fallback - The value when the window is wider than every key.
   * @param options - The values by breakpoint width.
   * @returns The value of the narrowest breakpoint the window fits in, or `fallback`.
   */
  const selectFrom = <T>(fallback: T, options: Record<number, T>) =>
  {
    for (const key of Object.keys(options))
    {
      const n = Number(key);
      if (isThin(n)) return options[n]!;
    }
    return fallback;
  };
  const select = <T>(desktop: T, mobile: T) =>
    selectFrom(desktop, { [MOBILE_BREAKPOINT]: mobile });

  const onChange = () =>
  {
    _width.value = undefined;
    _height.value = undefined;
    _rem.value = undefined;
    _vh.value = undefined;
    // Read vh so that it writes to CSS:
    const _ = headerHeight.value;
    const __ = vh.value;
  };


  onMounted(() =>
  {
    if (_isFirstTime.value)
    {
      window.addEventListener('DOMContentLoaded', onChange);
      window.addEventListener('resize', onChange);
      onChange();
      _isFirstTime.value = false;
    }
    isMobile.value = isThin();
    pinType.value = isTouch.value && !scrollSmoother.value?.smooth() ? 'fixed' : 'transform';
  });


  return {
    width,
    height,
    rem,
    vh,
    headerHeight,
    isTouch,
    isMobile,
    isMobileOrTouch,
    isDesktop,
    pinType,
    isThin,
    isShort,
    remToPx,
    selectFrom,
    select,
  };
};
