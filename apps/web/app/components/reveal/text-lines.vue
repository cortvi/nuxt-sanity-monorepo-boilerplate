<script lang="ts" setup>
import '~/assets/scss/components/reveal/text-lines.scss';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


/**
 * Reveals text line by line, character by character. The content (`text` or the slot) is
 * rendered twice, a visually hidden copy for assistive technology and the copy that is
 * split and animated (`useSplitCopy` explains how they work together), so a slot must
 * hold plain markup (text, inline elements, links), not stateful components.
 * Known gap: a link's underline breaks into a piece per character, so don't rely on
 * `text-decoration` to mark links here.
 * Don't put `<TextBreaker>` inside: `text-lines.scss` hides every `.char` as the default
 * state, TextBreaker's spans included, and nothing reveals them when no split runs
 * (reduced motion, before the fonts load). In dev it warns when it finds one.
 * When `text` changes, key the component (`:key`) so it mounts again: it doesn't re-split
 * by itself.
 */


const createTrigger = () =>
{
  if (trigger) trigger.kill();
  trigger = ScrollTrigger.create({
    trigger: root.value,
    start: 'top bottom+=100',
    animation: timeline,
    ...ONCE_UNLESS_REPLAYING,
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
const hidden = useTemplateRef<HTMLElement>('hidden');
const split = useTemplateRef<HTMLElement>('split');
let trigger: ScrollTrigger | undefined;
let timeline: gsap.core.Timeline | undefined;

const isControlled = computed(() => props.state !== undefined);
const isReduced = useReducedMotion();
// Before `useGsap`, so the split copy is already stamped when it is split:
const { removeTabStops } = useSplitCopy({ hidden, split });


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
    if (import.meta.dev && split.value?.querySelector('.c-text-breaker')) console.warn(
      'RevealTextLines: <TextBreaker> inside it is hidden by the `.char` default state'
    );
    // Reduced motion shows the end state: the text is left unsplit and visible:
    if (isReduced.value) return;
    // Once the fonts have loaded, which change the line breaks:
    addAfterFonts(self, () =>
    {
      if (!split.value) return;

      if (props.text)
      {
        const target = props.isHtml ? split.value.children[0] : split.value;
        if (!target)
        {
          if (import.meta.dev) console.warn('RevealTextLines: no target to split (`isHtml` without markup)');
          return;
        }
        SplitText.create(target, {
          tag: 'span',
          type: 'chars,lines',
          charsClass: 'char',
          linesClass: 'line',
          // The full text is in the visually hidden copy and this one is `aria-hidden`:
          aria: 'none',
          onSplit: splitter =>
          {
            removeTabStops();
            // Default state:
            gsap.set(splitter.chars, { opacity: 0 });
            const current = gsap.timeline({
              paused: true,
              delay: props.delay || 0,
              defaults: { ease: 'power1.in' },
            });
            timeline = current;
            // When lines are present:
            splitter.lines.forEach((line, i) =>
            {
              current.to(line.querySelectorAll('.char'), {
                opacity: 1,
                duration: 0.6,
                stagger: 0.02,
              }, i * 0.04);
            });
            current.timeScale(props.timeScale || 1);
            // Set visible if initial state is true:
            if (props.state?.value) current.progress(1);
            // When the fonts load after the trigger was created, it needs the new timeline:
            if (trigger) createTrigger();
          },
        });
      }
      else
      {
        const paragraphs = split.value.querySelectorAll('p');
        if (import.meta.dev && !paragraphs.length)
          console.warn('RevealTextLines: no <p> in the slot, so there is nothing to split');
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
              removeTabStops();
              // Default state:
              gsap.set(splitter.chars, { opacity: 0 });
              if (!timeline) timeline = gsap.timeline({
                paused: true,
                delay: props.delay || 0,
                defaults: { ease: 'power1.in' },
              });
              const current = timeline;
              // When lines are present:
              splitter.lines.forEach((line, i) =>
              {
                current.to(line.querySelectorAll('.char'), {
                  opacity: 1,
                  duration: 0.6,
                  stagger: 0.02,
                }, i * 0.04);
              });
              current.timeScale(props.timeScale || 1);
              if (trigger) createTrigger();
            },
          });
        });
        // Set visible if initial state is true, when a paragraph was split:
        if (timeline && props.state?.value) timeline.progress(1);
      }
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
<span class="c-reveal-text-lines" :class="{ 'is-html': isHtml }" ref="root">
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
