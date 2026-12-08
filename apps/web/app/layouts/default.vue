<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppSidebar from "~/components/organisms/AppSidebar.vue";
import AppTopbar from "~/components/organisms/AppTopbar.vue";
import ToastViewport from "~/components/organisms/ToastViewport.vue";
import { useRoles } from "~/composables/useRoles";

await useRoles().fetchRoles();

const mobileOpen = ref(false);
const sidebarExpanded = useCookie<boolean>("tg_sidebar_expanded", {
  default: () => false,
  sameSite: "lax",
});
const route = useRoute();

const title = computed(() => {
  const metaTitle = route.meta.title;
  return typeof metaTitle === "string" ? metaTitle : "Dashboard";
});

function toggleSidebar(): void {
  sidebarExpanded.value = !sidebarExpanded.value;
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);
</script>

<template>
  <div class="min-h-screen bg-muted/30">
    <AppSidebar :open="mobileOpen" :expanded="sidebarExpanded" @close="mobileOpen = false" />
    <div
      class="transition-[padding] duration-200"
      :class="sidebarExpanded ? 'lg:pl-[264px]' : 'lg:pl-[76px]'"
    >
      <AppTopbar
        :title="title"
        :sidebar-expanded="sidebarExpanded"
        @menu="mobileOpen = true"
        @toggle-sidebar="toggleSidebar"
      />
      <main class="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <slot />
      </main>
    </div>
    <ToastViewport />
  </div>
</template>
