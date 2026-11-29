<script lang="ts" setup>
import '~/assets/scss/components/reveal/underline.scss';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


const props = defineProps<{
  isRevealed?: boolean
  state?: { value: boolean }
}>();
const root = useTemplateRef<HTMLElement>('root');
const isOn = ref(props.state?.value ?? false);
let trigger: ScrollTrigger | undefined;

const isControlled = computed(() => props.state !== undefined);
const isReduced = useReducedMotion();


useGsap({
  scope: root,
  onReady: () =>
  {
    if (!props.isRevealed || isControlled.value) return;
    // Reduced motion shows the end state, so there is nothing to trigger:
    if (isReduced.value)
    {
      isOn.value = true;
      return;
    }
    if (trigger) trigger.kill();
    const ANIM_PROPS = {
      start: 'top bottom+=100',
    };
    trigger = ScrollTrigger.create({
      trigger: root.value,
      start: ANIM_PROPS.start,
      ...ONCE_UNLESS_REPLAYING,
      onLeaveBack: getIfReplaying(() => isOn.value = false),
      onEnter: () => isOn.value = true,
    });
  },
});

watch([() => isControlled.value, () => props.state?.value], () =>
{
  if (!isControlled.value) return;
  isOn.value = props.state!.value;
});
</script>


<template>
<span class="c-reveal-underline" ref="root">
  <slot />
  <span class="line" :class="{ 'is-on': isOn }" />
</span>
</template>
