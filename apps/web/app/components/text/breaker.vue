<script lang="ts" setup>
defineProps<{
  text: string
}>();
</script>


<template>
<span class="c-text-breaker">
  <span class="visually-hidden">{{ text }}</span>
  <span class="char" v-for="(char, index) in text" :key="char + index" aria-hidden="true">
    {{ char }}
  </span>
</span>
</template>
