<script setup lang="ts">
import { computed, ref } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import { useAuth } from "~/composables/useAuth";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();

const auth = useAuth();
const route = useRoute();
const config = useRuntimeConfig();
const loggingOut = ref(false);

const navItems = [
  {
    label: "Dashboard",
    to: "/",
    paths: ["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],
  },
];

const settingsItems = computed(() =>
  auth.user.value?.role === "admin"
    ? [
        {
          label: "Users",
          to: "/settings/users",
          paths: [
            "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1",
            "M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
            "M17 11a3 3 0 1 0 0-6",
            "M21 19v-1a4 4 0 0 0-3-3.9",
          ],
        },
      ]
    : [],
);

const roleLabel = computed(() => (auth.user.value?.role === "admin" ? "Administrator" : "Member"));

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
    class="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
    @click="emit('close')"
  />
  <aside
    class="fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-border bg-card transition-transform duration-200 lg:translate-x-0"
    :class="props.open ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
      <div class="flex items-center gap-3">
        <span
          class="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-sm font-extrabold text-white shadow-sm"
          aria-hidden="true"
        >
          M
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-bold text-foreground">{{ config.public.appName }}</p>
          <p class="text-[11px] font-medium text-muted-foreground">Admin console</p>
        </div>
      </div>
      <button
        type="button"
        class="focus-ring flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        aria-label="Tutup menu"
        @click="emit('close')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          class="size-4"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
        </svg>
      </button>
    </div>

    <nav
      class="scrollbar-slim flex-1 space-y-6 overflow-y-auto px-3 py-5"
      aria-label="Navigasi utama"
    >
      <div>
        <p class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/80">
          Workspace
        </p>
        <div class="mt-2 space-y-1">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="focus-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
            :class="
              isActive(item.to)
                ? 'bg-accent text-accent-foreground shadow-[inset_0_0_0_1px_rgb(99_102_241/0.12)]'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              class="size-[18px]"
              aria-hidden="true"
            >
              <path
                v-for="path in item.paths"
                :key="path"
                :d="path"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ item.label }}
          </NuxtLink>
        </div>
      </div>

      <div v-if="settingsItems.length > 0">
        <p class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/80">
          Settings
        </p>
        <div class="mt-2 space-y-1">
          <NuxtLink
            v-for="item in settingsItems"
            :key="item.to"
            :to="item.to"
            class="focus-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
            :class="
              isActive(item.to)
                ? 'bg-accent text-accent-foreground shadow-[inset_0_0_0_1px_rgb(99_102_241/0.12)]'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              class="size-[18px]"
              aria-hidden="true"
            >
              <path
                v-for="path in item.paths"
                :key="path"
                :d="path"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ item.label }}
          </NuxtLink>
        </div>
      </div>
    </nav>

    <div v-if="auth.user.value" class="border-t border-border p-3">
      <div class="flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-2.5">
        <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-bold text-foreground">{{ auth.user.value.name }}</p>
          <p class="truncate text-[11px] text-muted-foreground">{{ roleLabel }}</p>
        </div>
        <button
          type="button"
          class="focus-ring flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-60"
          aria-label="Keluar dari akun"
          title="Keluar"
          :disabled="loggingOut"
          @click="handleLogout"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            class="size-4"
            aria-hidden="true"
          >
            <path
              d="M15 12H3m0 0 4-4m-4 4 4 4M13 4h6v16h-6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </aside>
</template>
