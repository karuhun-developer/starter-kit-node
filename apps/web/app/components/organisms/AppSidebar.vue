<script setup lang="ts">
import { LayoutDashboard, LogOut, Users, X } from "@lucide/vue";
import { computed, ref } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import AppLogo from "~/components/atoms/AppLogo.vue";
import { useAuth } from "~/composables/useAuth";

const props = defineProps<{ open: boolean; expanded: boolean }>();
const emit = defineEmits<{ close: [] }>();

const auth = useAuth();
const route = useRoute();
const config = useRuntimeConfig();
const loggingOut = ref(false);

const navItems = [{ label: "Dashboard", to: "/", icon: LayoutDashboard }];

const settingsItems = computed(() =>
  auth.user.value?.role === "admin"
    ? [{ label: "Pengguna", to: "/settings/users", icon: Users }]
    : [],
);

const roleLabel = computed(() => (auth.user.value?.role === "admin" ? "Administrator" : "Anggota"));

function isActive(to: string): boolean {
  return to === "/" ? route.path === "/" : route.path.startsWith(to);
}

async function handleLogout(): Promise<void> {
  if (loggingOut.value) return;
  loggingOut.value = true;
  try {
    await auth.logout();
  } finally {
    loggingOut.value = false;
  }
}
</script>

<template>
  <div
    v-if="props.open"
    class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
    @click="emit('close')"
  />

  <aside
    id="app-sidebar"
    class="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 lg:translate-x-0"
    :class="[
      props.open ? 'translate-x-0' : '-translate-x-full',
      props.expanded ? 'lg:w-[264px]' : 'lg:w-[76px]',
    ]"
  >
    <div
      class="flex h-16 items-center gap-3 border-b border-sidebar-border px-4"
      :class="!props.expanded ? 'lg:justify-center lg:px-0' : ''"
    >
      <NuxtLink
        to="/"
        class="focus-ring flex min-w-0 items-center gap-3 rounded-md"
        :class="!props.expanded ? 'lg:gap-0' : ''"
        :aria-label="`${config.public.appName} dashboard`"
        @click="emit('close')"
      >
        <AppLogo size="md" :label="config.public.appName" />
        <div class="min-w-0" :class="props.expanded ? '' : 'lg:hidden'">
          <p class="truncate text-sm font-semibold">{{ config.public.appName }}</p>
          <p class="truncate text-xs text-muted-foreground">Konsol admin</p>
        </div>
      </NuxtLink>
      <button
        type="button"
        class="focus-ring ml-auto flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden"
        aria-label="Tutup menu"
        @click="emit('close')"
      >
        <X class="size-5" aria-hidden="true" />
      </button>
    </div>

    <nav class="flex-1 space-y-6 overflow-y-auto p-3" aria-label="Navigasi utama">
      <div>
        <p
          class="px-2 pb-2 text-xs font-medium text-muted-foreground"
          :class="props.expanded ? '' : 'lg:hidden'"
        >
          Ruang kerja
        </p>
        <div class="space-y-1">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :title="item.label"
            :aria-label="item.label"
            class="focus-ring flex h-9 items-center gap-3 rounded-md px-2 text-sm font-medium transition-colors"
            :class="[
              isActive(item.to)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              props.expanded ? '' : 'lg:justify-center lg:px-0',
            ]"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
            <span class="truncate" :class="props.expanded ? '' : 'lg:hidden'">{{
              item.label
            }}</span>
          </NuxtLink>
        </div>
      </div>

      <div v-if="settingsItems.length > 0">
        <p
          class="px-2 pb-2 text-xs font-medium text-muted-foreground"
          :class="props.expanded ? '' : 'lg:hidden'"
        >
          Pengaturan
        </p>
        <div class="space-y-1">
          <NuxtLink
            v-for="item in settingsItems"
            :key="item.to"
            :to="item.to"
            :title="item.label"
            :aria-label="item.label"
            class="focus-ring flex h-9 items-center gap-3 rounded-md px-2 text-sm font-medium transition-colors"
            :class="[
              isActive(item.to)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              props.expanded ? '' : 'lg:justify-center lg:px-0',
            ]"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
            <span class="truncate" :class="props.expanded ? '' : 'lg:hidden'">{{
              item.label
            }}</span>
          </NuxtLink>
        </div>
      </div>
    </nav>

    <div v-if="auth.user.value" class="border-t border-sidebar-border p-3">
      <div
        class="flex items-center gap-3 rounded-md p-2"
        :class="!props.expanded ? 'lg:flex-col lg:gap-2 lg:p-0' : ''"
      >
        <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
        <div class="min-w-0 flex-1" :class="props.expanded ? '' : 'lg:hidden'">
          <p class="truncate text-sm font-medium">{{ auth.user.value.name }}</p>
          <p class="truncate text-xs text-muted-foreground">{{ roleLabel }}</p>
        </div>
        <button
          type="button"
          class="focus-ring flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-60"
          aria-label="Keluar dari akun"
          title="Keluar"
          :disabled="loggingOut"
          @click="handleLogout"
        >
          <LogOut class="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  </aside>
</template>
