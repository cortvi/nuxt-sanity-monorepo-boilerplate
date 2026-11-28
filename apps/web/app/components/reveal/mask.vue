<script lang="ts" setup>
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


const createTrigger = () =>
{
  if (trigger) trigger.kill();
  trigger = ScrollTrigger.create({
    trigger: root.value,
    start: 'top bottom+=100',
    animation: timeline,
    ...ONCE_UNLESS_DEV,
  });
  emit('on-create', trigger);
};

const addSplitAnimation = (self: SplitText) =>
{
  const targets = isWords.value ? self.words : self.lines;
  // Same as the default state in CSS. `y` is set too, because GSAP reads the CSS
  // `translate` as pixels in `y` and would add it to `yPercent`:
  gsap.set(targets, { yPercent: 110, y: 0 });

  timeline = gsap.timeline({
    paused: true,
    delay: props.delay || 0,
    defaults: { ease: 'power3.out' },
  });
  timeline.to(targets, {
    yPercent: 0,
    duration: isWords.value ? 0.75 : 0.9,
    stagger: isWords.value ? 0.05 : 0.12,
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
const split = useTemplateRef<HTMLElement>('split');
let trigger: ScrollTrigger | undefined;
let timeline: gsap.core.Timeline;

const isControlled = computed(() => props.state !== undefined);
const isReduced = useReducedMotion();
const isWords = computed(() => props.by === 'words');


useGsap({
  scope: root,
  sources: () => props.text,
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
      if (!target) return;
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
// Before the fonts load there is no timeline yet: the split applies the initial state.
watch([() => isControlled.value, () => props.state?.value], () =>
{
  if (!isControlled.value || !timeline) return;
  if (props.state!.value) timeline.play(0);
  else timeline.revert();
});
</script>


<template>
<span class="c-reveal-mask"
  ref="root"
  :class="{ 'is-html': isHtml, 'is-lines': by === 'lines' }"
>
  <span class="visually-hidden">
    <slot v-if="$slots.default" />
    <template v-else-if="text">
      <span class="html" v-html="toHTML(text)" v-if="isHtml" />
      <template v-else>{{ text }}</template>
    </template>
  </span>
  <span class="split" ref="split" aria-hidden="true" inert>
    <slot v-if="$slots.default" />
    <template v-else-if="text">
      <span class="html" v-html="toHTML(text)" v-if="isHtml" />
      <template v-else>{{ text }}</template>
    </template>
  </span>
</span>
</template>


<style lang="scss">
.c-reveal-mask
{
  &.is-html, &.is-lines
  {
    display: block;
    >.split { display: block; }
  }
  .word-mask,
  .line-mask
  {
    vertical-align: top;
    padding-bottom: 0.08em;
  }
  // Default state, the same as the `set` in `addSplitAnimation`:
  .word-mask>.word,
  .line-mask>.line
  {
    translate: 0 110%;
  }
}
</style>
