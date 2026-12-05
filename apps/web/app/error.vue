<script lang="ts" setup>
import '~/assets/scss/pages/error.scss';
import type { NuxtError } from '#app';


// The title when the error has no status:
const FALLBACK_STATUS = 404;


const props = defineProps<{
  error: NuxtError
}>();


onMounted(() => console.error(props.error));

usePageMeta({ title: String(props.error.status || FALLBACK_STATUS) });
</script>


<template>
<NuxtLayout>
  <!-- TODO: Style error page -->
  <section class="p-error | boxed-h">
    <div class="">
      {{ error.status || 404 }}
    </div>
  </section>
</NuxtLayout>
</template>
