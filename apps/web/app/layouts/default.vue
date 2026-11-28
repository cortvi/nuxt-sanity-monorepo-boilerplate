<script lang="ts" setup>
const route = useRoute();
const vp = useViewport();
const siteState = useSiteState();
const scrollSmoother = useScrollSmoother();
const main = useTemplateRef<HTMLElement>('main');
let isFocusPending = false;

const classHtml = computed(() => ({
  'is-loading': siteState.isLoading.value,
  'is-navigating': siteState.isNavigating.value,
  'is-menu-open': siteState.isMenuOpen.value,
  'is-modal-open': siteState.isModalOpen.value,
  'is-touch': vp.isTouch.value,
}));


watchEffect(() =>
  scrollSmoother.value?.paused(!siteState.hasScroll.value)
);
watch(() => route.path, () =>
{
  siteState.isMenuOpen.value = false;
  siteState.isModalOpen.value = false;
});
// After a client-side navigation, keyboard and screen reader users continue from the
// new page instead of the link they used (not on the first load, which has no
// navigation):
watch(siteState.isNavigating, isNavigating =>
{
  if (isNavigating) isFocusPending = true;
});
watch(siteState.isRevealed, isRevealed =>
{
  if (!isRevealed || !isFocusPending) return;
  isFocusPending = false;
  main.value?.focus({ preventScroll: true });
});
</script>


<template>
<Html :class="classHtml">
  <Body>
    <div id="smooth-wrapper">
      <div id="smooth-content">
        <main ref="main" tabindex="-1">
          <slot />
        </main>
      </div>
    </div>
    <Teleport to="#teleports">
      <LayoutLoader />
    </Teleport>
  </Body>
</Html>
</template>


<style lang="scss">
#smooth-wrapper
{
  height: 100%;
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  >#smooth-content
  {
    transition: filter 0.8s;
    perspective: none;
    transform-style: flat;
    backface-visibility: hidden;
    html.is-modal-open & { filter: blur(5px); }
    >main
    {
      min-height: 100vh;
      html:not(.is-touch) & { overflow: hidden; }
      // Script focuses it after a navigation. The ring is inset, so it stays in the viewport:
      &:focus-visible { @include fx.focus-ring(-2px); }
    }
  }
}
</style>
