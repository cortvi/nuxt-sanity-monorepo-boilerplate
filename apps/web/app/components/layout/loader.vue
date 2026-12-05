<script lang="ts" setup>
import '~/assets/scss/components/layout/loader.scss';


const app = useNuxtApp();
const siteState = useSiteState();
const isLoading = ref(true);
const isVisible = ref(true);
// The fade lasts `duration` until the site is revealed, then
// `revealedDuration` (the page transition middleware waits for the same time). The
// `0.5s` is also the fallback of `--duration` in `loader.scss`:
const ANIM_PROPS = {
  duration: '0.5s',
  revealedDuration: '0.25s',
  revealDelay: 700, // ms
  refreshDelay: 200, // ms
};
const duration = ref(ANIM_PROPS.duration);


// When the site is navigating to a new page:
watch(siteState.isNavigating, value =>
{
  isVisible.value = value;
});

// When the site loads for the first time:
watch(isLoading, () =>
{
  if (isLoading.value) return;
  // Hide loader and unlock scroll after refreshing GSAP:
  useRefreshTriggers(ANIM_PROPS.refreshDelay, async () =>
  {
    siteState.isLoading.value = false;
    await nextTick();
    useScrollSmoother().value?.scrollTop(0);
    isVisible.value = false;
  });
  // Enable reveal when the loader is hidden:
  useTimeout('loader-reveal', ANIM_PROPS.revealDelay, () =>
  {
    siteState.isRevealed.value = true;
    duration.value = ANIM_PROPS.revealedDuration;
  });
});

onMounted(async () =>
{
  while (app.isHydrating) await skipFrame();
  await nextTick();
  isLoading.value = false;
});
</script>


<template>
<div class="c-layout-loader" :class="{ 'is-visible': isVisible }" />
</template>


<style>
.c-layout-loader { --duration: v-bind(duration); }
</style>
