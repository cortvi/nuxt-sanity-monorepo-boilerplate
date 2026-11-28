import { ScrollTrigger } from 'gsap/ScrollTrigger';


/**
 * Viewport size, breakpoint helpers, and the `--vh` and `--header-height` CSS variables.
 * WARNING: These values must be used only on client-side: read them in `onMounted` or
 * client callbacks, on the server they are placeholders.
 * @returns `width`, `height`, `rem`, `vh` and `headerHeight` (writable computeds);
 * `isTouch`, `isMobile`, `isMobileOrTouch` and `isDesktop`; the `isThin`, `isShort`
 * and `remToPx` helpers; and `select` and `selectFrom`, which pick a value by breakpoint.
 */
export const useViewport = () =>
{
  const _isFirstTime = useState('viewport-is-first-time', () => true);
  const _width = useState<number | undefined>('viewport-w');
  const _height = useState<number | undefined>('viewport-h');
  const _headerHeight = useState<number | undefined>('viewport-header-height');
  const _rem = useState<number | undefined>('viewport-rem');
  const _vh = useState<number | undefined>('viewport-vh');
  const isMobile = ref(true);

  const width = computed({
    get: () =>
    {
      if (!_width.value)
      {
        if (import.meta.client) _width.value = window.innerWidth;
        else _width.value = 430;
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
        else _height.value = 932;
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
          _vh.value = window.innerHeight * 0.01;
          document.documentElement.style.setProperty('--vh', `${vh.value}px`);
        }
        else _vh.value = 932 * 0.01;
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


  const isThin = (w?: number) => width.value <= (w ?? 900);
  const isShort = (h: number) => height.value <= h;
  const remToPx = (remAmount: number) => remAmount * rem.value;

  /** Desktop first (window.width <= options.key) */
  const selectFrom = <T>(fallback: T, options: Record<number, T>) =>
  {
    for (const key of Object.keys(options))
    {
      const n = Number(key);
      if (isThin(n)) return options[n]!;
    }
    return fallback;
  };
  const select = <T>(desktop: T, mobile: T) => selectFrom(desktop, { 900: mobile });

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
  });


  return {
    width, height, rem, vh, headerHeight,
    isTouch, isMobile, isMobileOrTouch, isDesktop,
    isThin, isShort, remToPx,
    selectFrom, select,
  };
};
