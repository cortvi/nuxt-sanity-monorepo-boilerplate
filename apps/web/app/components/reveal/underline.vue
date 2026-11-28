<script lang="ts" setup>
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
    trigger = ScrollTrigger.create({
      trigger: root.value,
      start: 'top bottom+=100',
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


<style lang="scss">
.c-reveal-underline
{
  position: relative;
  display: inline-block;
  >.line
  {
    height: 2px;
    width: 100%;
    background-color: currentColor;
    position: absolute;
    left: 0;
    bottom: -0.1em;
    display: block;
    transform: scale(0, 0.5);
    transform-origin: right center;
    transition: transform 0.5s;
    @include fx.reduced-motion { transition: none; }
  }
  &:hover>.line, >.line.is-on
  {
    transform: scale(1, 0.5);
    transform-origin: left center;
  }
}
</style>
