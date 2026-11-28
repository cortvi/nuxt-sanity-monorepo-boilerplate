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


const emit = defineEmits<{
  'on-create': [trigger: ScrollTrigger]
}>();
const props = defineProps<{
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
      if (!split.value) return;

      if (props.text)
      {
        const target = props.isHtml ? split.value.children[0] : split.value;
        if (!target) return;
        SplitText.create(target, {
          tag: 'span',
          type: 'chars,lines',
          charsClass: 'char',
          linesClass: 'line',
          // The full text is in the visually hidden copy and this one is `aria-hidden`:
          aria: 'none',
          onSplit: splitter =>
          {
            // Default state:
            gsap.set(splitter.chars, { opacity: 0 });
            timeline = gsap.timeline({
              paused: true,
              delay: props.delay || 0,
              defaults: { ease: 'power1.in' },
            });
            // When lines are present:
            splitter.lines.forEach((line, i) =>
            {
              timeline.to(line.querySelectorAll('.char'), {
                opacity: 1,
                duration: 0.6,
                stagger: 0.02,
              }, i * 0.04);
            });
            timeline.timeScale(props.timeScale || 1);
            // Set visible if initial state is true:
            if (props.state?.value) timeline.progress(1);
            // When the fonts load after the trigger was created, it needs the new timeline:
            if (trigger) createTrigger();
          },
        });
      }
      else
      {
        const paragraphs = split.value.querySelectorAll('p');
        paragraphs.forEach(p =>
        {
          SplitText.create(p, {
            tag: 'span',
            type: 'chars,lines',
            charsClass: 'char',
            linesClass: 'line',
            aria: 'none',
            onSplit: splitter =>
            {
              // Default state:
              gsap.set(splitter.chars, { opacity: 0 });
              if (!timeline) timeline = gsap.timeline({
                paused: true,
                delay: props.delay || 0,
                defaults: { ease: 'power1.in' },
              });
              // When lines are present:
              splitter.lines.forEach((line, i) =>
              {
                timeline.to(line.querySelectorAll('.char'), {
                  opacity: 1,
                  duration: 0.6,
                  stagger: 0.02,
                }, i * 0.04);
              });
              timeline.timeScale(props.timeScale || 1);
              if (trigger) createTrigger();
            },
          });
        });
        // Set visible if initial state is true:
        if (props.state?.value) timeline.progress(1);
      }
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
<span class="c-reveal-text-lines" :class="{ 'is-html': isHtml }" ref="root">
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
.c-reveal-text-lines
{
  &.is-html
  {
    display: block;
    >.split { display: block; }
  }
  .split>.html, .line { display: block; }
  // Default state, the same as the `set` in `onMount`:
  .char { opacity: 0; }
}
</style>
