<script setup lang="ts">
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
          label: "Pengguna",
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
    class="fixed inset-0 z-40 bg-black/70 backdrop-blur-[2px] lg:hidden"
    @click="emit('close')"
  />
  <aside
    id="app-sidebar"
    class="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-border bg-rail transition-[width,transform] duration-200 lg:translate-x-0"
    :class="[
      props.open ? 'translate-x-0' : '-translate-x-full',
      props.expanded ? 'lg:w-[264px]' : 'lg:w-[76px]',
    ]"
  >
    <div
      class="flex h-[72px] items-center justify-between gap-3 border-b border-border px-4"
      :class="!props.expanded ? 'lg:justify-center lg:px-0' : ''"
    >
      <NuxtLink
        to="/"
        class="focus-ring flex min-w-0 items-center gap-3 rounded-xl"
        :class="!props.expanded ? 'lg:gap-0' : ''"
        :aria-label="`${config.public.appName} dashboard`"
        @click="emit('close')"
      >
        <AppLogo size="md" :label="config.public.appName" />
        <div class="min-w-0" :class="props.expanded ? '' : 'lg:hidden'">
          <p class="truncate text-sm font-bold text-foreground">{{ config.public.appName }}</p>
          <p class="text-[11px] font-medium text-muted-foreground">Konsol operasi</p>
        </div>
      </NuxtLink>
      <button
        type="button"
        class="focus-ring flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground lg:hidden"
        aria-label="Tutup menu"
        @click="emit('close')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          class="size-5"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
        </svg>
      </button>
    </div>

    <nav
      class="scrollbar-slim flex-1 space-y-6 overflow-y-auto px-3 py-5 lg:overflow-visible lg:px-3"
      aria-label="Navigasi utama"
    >
      <div>
        <p
          class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70"
          :class="props.expanded ? '' : 'lg:hidden'"
        >
          Ruang kerja
        </p>
        <div class="mt-2 space-y-2">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :title="item.label"
            :aria-label="item.label"
            class="focus-ring group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors"
            :class="[
              isActive(item.to)
                ? 'bg-accent text-primary ring-1 ring-inset ring-primary/30'
                : 'text-muted-foreground hover:bg-elevated hover:text-foreground',
              props.expanded ? '' : 'lg:justify-center lg:px-0',
            ]"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              class="size-5 shrink-0"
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
            <span class="min-w-0 flex-1 truncate" :class="props.expanded ? '' : 'lg:hidden'">
              {{ item.label }}
            </span>
            <span
              v-if="isActive(item.to) && !props.expanded"
              class="absolute -bottom-1 left-1/2 hidden size-1 -translate-x-1/2 rounded-full bg-primary lg:block"
              aria-hidden="true"
            />
            <span
              v-if="!props.expanded"
              class="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-border-strong bg-elevated px-2.5 py-1.5 text-xs font-semibold text-foreground shadow-pop lg:group-hover:block lg:group-focus-visible:block"
              aria-hidden="true"
            >
              {{ item.label }}
            </span>
          </NuxtLink>
        </div>
      </div>

      <div v-if="settingsItems.length > 0">
        <p
          class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70"
          :class="props.expanded ? '' : 'lg:hidden'"
        >
          Pengaturan
        </p>
        <div class="mt-2 space-y-2">
          <NuxtLink
            v-for="item in settingsItems"
            :key="item.to"
            :to="item.to"
            :title="item.label"
            :aria-label="item.label"
            class="focus-ring group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors"
            :class="[
              isActive(item.to)
                ? 'bg-accent text-primary ring-1 ring-inset ring-primary/30'
                : 'text-muted-foreground hover:bg-elevated hover:text-foreground',
              props.expanded ? '' : 'lg:justify-center lg:px-0',
            ]"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              class="size-5 shrink-0"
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
            <span class="min-w-0 flex-1 truncate" :class="props.expanded ? '' : 'lg:hidden'">
              {{ item.label }}
            </span>
            <span
              v-if="isActive(item.to) && !props.expanded"
              class="absolute -bottom-1 left-1/2 hidden size-1 -translate-x-1/2 rounded-full bg-primary lg:block"
              aria-hidden="true"
            />
            <span
              v-if="!props.expanded"
              class="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-border-strong bg-elevated px-2.5 py-1.5 text-xs font-semibold text-foreground shadow-pop lg:group-hover:block lg:group-focus-visible:block"
              aria-hidden="true"
            >
              {{ item.label }}
            </span>
          </NuxtLink>
        </div>
      </div>
    </nav>

    <div v-if="auth.user.value" class="border-t border-border p-3">
      <div
        class="flex items-center gap-3 rounded-xl bg-shell px-3 py-2.5"
        :class="!props.expanded ? 'lg:flex-col lg:gap-2 lg:px-0' : ''"
      >
        <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
        <div class="min-w-0 flex-1" :class="props.expanded ? '' : 'lg:hidden'">
          <p class="truncate text-xs font-bold text-foreground">{{ auth.user.value.name }}</p>
          <p class="truncate text-[11px] text-muted-foreground">{{ roleLabel }}</p>
        </div>
        <button
          type="button"
          class="focus-ring flex h-11 items-center justify-center gap-2 rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-60"
          :class="props.expanded ? 'px-3' : 'px-3 lg:w-11 lg:px-0'"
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
          <span class="text-xs font-semibold" :class="props.expanded ? '' : 'lg:hidden'"
            >Keluar</span
          >
        </button>
      </div>
    </div>
  </aside>
</template>
