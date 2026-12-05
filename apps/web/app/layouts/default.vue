<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppSidebar from "~/components/organisms/AppSidebar.vue";
import AppTopbar from "~/components/organisms/AppTopbar.vue";
import ToastViewport from "~/components/organisms/ToastViewport.vue";

const mobileOpen = ref(false);
const route = useRoute();

const title = computed(() => {
  const metaTitle = route.meta.title;
  return typeof metaTitle === "string" ? metaTitle : "Dashboard";
});

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);
</script>

<template>
  <div class="min-h-screen">
    <AppSidebar :open="mobileOpen" @close="mobileOpen = false" />
    <div class="lg:pl-[272px]">
      <AppTopbar :title="title" @menu="mobileOpen = true" />
      <main class="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-6 lg:px-10">
        <slot />
      </main>
    </div>
    <ToastViewport />
  </div>
</template>
