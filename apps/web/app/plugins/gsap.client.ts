import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
// import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
// import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
// import { CustomEase } from 'gsap/CustomEase';
// import { Draggable } from 'gsap/Draggable';
// import { Flip } from 'gsap/Flip';
// import type { Observer } from 'gsap/Observer';


export default defineNuxtPlugin(() =>
{
  /* TODO: Choose GSAP addons */
  // Register GSAP addons:
  gsap.registerPlugin(
    ScrollTrigger,
    // ScrollToPlugin,
    ScrollSmoother,
    SplitText
    // DrawSVGPlugin,
    // CustomEase
    // Draggable,
    // Flip
  );
  // Create scroll smoother:
  const smoother = ScrollSmoother.create({
    smooth: 1,
    smoothTouch: false,
    effects: true,
    // By default ScrollSmoother scrolls whatever takes focus into view. Only the smoothed
    // content moves with the page: fixed elements and dialogs teleported out of it would
    // otherwise scroll the page behind them when focused:
    onFocusIn: (_, event) =>
      event.target instanceof Element && !!event.target.closest('#smooth-content'),
  });
  smoother.paused(true);
  useScrollSmoother(smoother);
  // ScrollTrigger.config({ ignoreMobileResize: true });
});
