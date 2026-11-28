<script lang="ts" setup>
import '~/assets/scss/pages/home.scss';


// Runs before the layout renders, so the data is there on the first server pass:
definePageMeta({ middleware: () => usePageHome().fetch() });


const { data } = usePageHome();


usePageMeta(composeSanitySeo(() => data.value?.seo));
</script>


<template>
<div class="p-home">
  <h1>
    {{ data?.title }}
  </h1>
</div>
</template>
