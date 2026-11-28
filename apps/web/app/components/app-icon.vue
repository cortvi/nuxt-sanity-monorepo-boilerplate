<script lang="ts" setup>
/**
 * `<Icon>` rendered on the client only: icons rendered on the server cause hydration
 * mismatches and flashes. The server renders a `<span>` placeholder (valid inside a
 * `<button>` or `<a>`, unlike the `<div>` of a `.client.vue` component) with the same
 * `nuxt-icon` class as the icon, so the reset gives it the icon's box (1em square,
 * inline-block) and nothing shifts when the icon replaces it. Attributes (`class`,
 * `aria-hidden`, …) land on both the placeholder and the icon.
 */


defineProps<{
  name: string
}>();
</script>


<template>
<ClientOnly class="nuxt-icon" fallback-tag="span">
  <Icon :name="name" />
</ClientOnly>
</template>
