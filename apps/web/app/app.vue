<script setup lang="ts">
const { isDark } = useTheme();
const route = useRoute();

const darkActive = computed(() => isDark.value && route.meta.layout !== "auth");

useHead({
  htmlAttrs: {
    class: computed(() => (darkActive.value ? "dark" : undefined)),
  },
  meta: [
    {
      name: "theme-color",
      content: computed(() => (darkActive.value ? "#0a0a0a" : "#ffffff")),
    },
  ],
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
