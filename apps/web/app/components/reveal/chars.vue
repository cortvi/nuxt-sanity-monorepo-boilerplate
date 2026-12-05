<script lang="ts" setup>
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


const emit = defineEmits<{
  'on-create': [trigger: ScrollTrigger]
}>();
const props = defineProps<{
  timeScale?: number
  delay?: number
  state?: { value: boolean }
}>();
const root = useTemplateRef<HTMLElement>('root');
let timeline: gsap.core.Timeline;

const isControlled = computed(() => props.state !== undefined);
const isReduced = useReducedMotion();
// Shared by the trigger (`onReady`) and the timeline (`onMount`):
const ANIM_PROPS = {
  start: 'top bottom+=100',
  delay: 0,
  ease: 'power1.inOut',
  duration: 0.6,
  stagger: 0.02,
  lineOffset: 0.05,
};


useGsap({
  scope: root,
  onReady: () =>
  {
    // Reduced motion shows the end state, so there is nothing to trigger:
    if (isControlled.value || isReduced.value) return;
    const trigger = ScrollTrigger.create({
      trigger: root.value,
      start: ANIM_PROPS.start,
      animation: timeline,
      ...ONCE_UNLESS_REPLAYING,
    });
    emit('on-create', trigger);
  },
  onMount: () =>
  {
    // Reduced motion shows the end state: no default state to animate from:
    if (isReduced.value) return;
    if (import.meta.dev && !root.value!.querySelector('.char'))
    {
      console.warn('RevealChars: no `.char` to animate (wrap the text in <TextBreaker>)');
    }
    // Default state:
    gsap.set('.char', { opacity: 0 });
    timeline = gsap.timeline({
      paused: true,
      delay: props.delay || ANIM_PROPS.delay,
      defaults: { ease: ANIM_PROPS.ease },
    });
    const lines = root.value!.querySelectorAll('.line');
    // When lines are present:
    if (lines.length) lines.forEach((line, i) =>
    {
      timeline.to(line.querySelectorAll('.char'), {
        opacity: 1,
        duration: ANIM_PROPS.duration,
        stagger: ANIM_PROPS.stagger,
      }, i * ANIM_PROPS.lineOffset);
    });
    // When only chars are present:
    else
    {
      timeline.to('.char', {
        opacity: 1,
        duration: ANIM_PROPS.duration,
        stagger: ANIM_PROPS.stagger,
      });
    }
    timeline.timeScale(props.timeScale || 1);

    // Set visible if initial state is true:
    if (props.state?.value) timeline.progress(1);
  },
});

watch([() => isControlled.value, () => props.state?.value], () =>
{
  if (!isControlled.value || !timeline) return;
  if (props.state!.value) timeline.play(0);
  else timeline.revert();
});
</script>


<template>
<span class="c-reveal-chars" ref="root">
  <slot />
</span>
</template>
