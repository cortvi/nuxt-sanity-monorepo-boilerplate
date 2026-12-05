<script lang="ts" setup>
import '~/assets/scss/components/reveal/text-mask.scss';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


/**
 * Reveals text, by words or by lines, rising from a mask. The content (`text` or the slot)
 * is rendered twice, a visually hidden copy for assistive technology and the copy that is
 * split and animated (`useSplitCopy` explains how they work together), so a slot must
 * hold plain markup (text, inline elements, links), not stateful components.
 * Known gap: a link's underline breaks with the masks (each word or line is clipped on
 * its own), so don't rely on `text-decoration` to mark links here.
 * When `text` changes, key the component (`:key`) so it mounts again: it doesn't re-split
 * by itself.
 */


const createTrigger = () =>
{
  if (trigger) trigger.kill();
  trigger = ScrollTrigger.create({
    trigger: root.value,
    start: ANIM_PROPS.start,
    animation: timeline,
    ...ONCE_UNLESS_REPLAYING,
  });
  emit('on-create', trigger);
};

const addSplitAnimation = (self: SplitText) =>
{
  removeTabStops();
  const targets = isWords.value ? self.words : self.lines;
  // Same as the default state in CSS (`translate` in `text-mask.scss`, which must match
  // `ANIM_PROPS.hiddenYPercent`). `y` is set too, because GSAP reads the CSS `translate`
  // as pixels in `y` and would add it to `yPercent`:
  gsap.set(targets, {
    yPercent: ANIM_PROPS.hiddenYPercent,
    y: 0,
  });

  timeline = gsap.timeline({
    paused: true,
    delay: props.delay || ANIM_PROPS.delay,
    defaults: { ease: ANIM_PROPS.ease },
  });
  const { duration, stagger } = isWords.value ? ANIM_PROPS.words : ANIM_PROPS.lines;
  timeline.to(targets, {
    yPercent: 0,
    duration,
    stagger,
  });
  timeline.timeScale(props.timeScale || 1);
  // Set visible if initial state is true:
  if (props.state?.value) timeline.progress(1);
  // When the fonts load after the trigger was created, it needs the new timeline:
  if (trigger) createTrigger();
};


const emit = defineEmits<{
  'on-create': [trigger: ScrollTrigger]
}>();
const props = defineProps<{
  by: 'words' | 'lines'
  text?: string
  isHtml?: boolean
  timeScale?: number
  delay?: number
  state?: { value: boolean }
}>();
const root = useTemplateRef<HTMLElement>('root');
const hidden = useTemplateRef<HTMLElement>('hidden');
const split = useTemplateRef<HTMLElement>('split');
let trigger: ScrollTrigger | undefined;
let timeline: gsap.core.Timeline;

const isControlled = computed(() => props.state !== undefined);
const isReduced = useReducedMotion();
const isWords = computed(() => props.by === 'words');
// Before `useGsap`, so the split copy is already stamped when it is split:
const { removeTabStops } = useSplitCopy({
  hidden,
  split,
});
// Shared by the trigger and the timeline `addSplitAnimation` builds:
const ANIM_PROPS = {
  start: 'top bottom+=100',
  delay: 0,
  ease: 'power3.out',
  // The default state, the same as `translate` in `text-mask.scss`:
  hiddenYPercent: 110,
  words: {
    duration: 0.75,
    stagger: 0.05,
  },
  lines: {
    duration: 0.9,
    stagger: 0.12,
  },
};


useGsap({
  scope: root,
  onReady: () =>
  {
    // Reduced motion shows the end state, so there is nothing to trigger:
    if (isControlled.value || isReduced.value) return;
    createTrigger();
  },
  onMount: self =>
  {
    // Reduced motion shows the end state: the text is left unsplit and visible:
    if (isReduced.value) return;
    // Once the fonts have loaded, which change the line breaks:
    addAfterFonts(self, () =>
    {
      const target = props.isHtml ? split.value?.children[0] : split.value;
      if (!target)
      {
        if (import.meta.dev) console.warn('RevealTextMask: no target to split (`isHtml` without markup)');
        return;
      }
      SplitText.create(target, {
        tag: 'div',
        type: props.by,
        mask: props.by,
        wordsClass: 'word',
        linesClass: 'line',
        // The full text is in the visually hidden copy and this one is `aria-hidden`:
        aria: 'none',
        onSplit: addSplitAnimation,
      });
    });
  },
});
// Before the fonts load there is no timeline yet, and the split applies the initial state:
watch([() => isControlled.value, () => props.state?.value], () =>
{
  if (!isControlled.value || !timeline) return;
  if (props.state!.value) timeline.play(0);
  else timeline.revert();
});
</script>


<template>
<span class="c-reveal-text-mask"
  ref="root"
  :class="{ 'is-html': isHtml, 'is-lines': by === 'lines' }"
>
  <span class="visually-hidden" ref="hidden">
    <slot v-if="$slots.default" />
    <template v-else-if="text">
      <span class="html" v-html="toHTML(text)" v-if="isHtml" />
      <template v-else>{{ text }}</template>
    </template>
  </span>
  <span class="split" ref="split" aria-hidden="true">
    <slot v-if="$slots.default" />
    <template v-else-if="text">
      <span class="html" v-html="toHTML(text)" v-if="isHtml" />
      <template v-else>{{ text }}</template>
    </template>
  </span>
</span>
</template>
