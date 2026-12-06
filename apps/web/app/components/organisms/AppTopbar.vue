<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import { useAuth } from "~/composables/useAuth";
import { todayLabel } from "~/utils/format";

const props = defineProps<{ title: string; sidebarExpanded: boolean }>();
const emit = defineEmits<{ menu: []; toggleSidebar: [] }>();

const auth = useAuth();
const config = useRuntimeConfig();
const loggingOut = ref(false);
const search = ref("");
const searchInput = ref<HTMLInputElement | null>(null);

const isAdmin = computed(() => auth.user.value?.role === "admin");
const roleLabel = computed(() => (auth.user.value?.role === "admin" ? "Administrator" : "Anggota"));

async function handleLogout(): Promise<void> {
  if (loggingOut.value) return;
  loggingOut.value = true;
  try {
    await auth.logout();
  } finally {
    loggingOut.value = false;
  }
}

function submitSearch(): void {
  const term = search.value.trim();
  if (!term) return;
  void navigateTo({ path: "/settings/users", query: { q: term } });
}

function focusSearch(event: KeyboardEvent): void {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
  if (!searchInput.value) return;
  event.preventDefault();
  searchInput.value.focus();
}

onMounted(() => window.addEventListener("keydown", focusSearch));
onBeforeUnmount(() => window.removeEventListener("keydown", focusSearch));
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-border bg-shell/95 px-4 sm:px-6 lg:px-8"
  >
    <button
      type="button"
      class="focus-ring flex size-11 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground lg:hidden"
      aria-label="Buka menu"
      @click="emit('menu')"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        class="size-5"
        aria-hidden="true"
      >
        <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
      </svg>
    </button>

    <button
      type="button"
      class="focus-ring hidden size-11 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground lg:flex"
      :aria-label="props.sidebarExpanded ? 'Ringkas sidebar' : 'Perluas sidebar'"
      :title="props.sidebarExpanded ? 'Ringkas sidebar' : 'Perluas sidebar'"
      :aria-expanded="props.sidebarExpanded"
      aria-controls="app-sidebar"
      @click="emit('toggleSidebar')"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        class="size-5"
        aria-hidden="true"
      >
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
        <path d="M9 4.5v15" stroke-linecap="round" />
        <path
          v-if="props.sidebarExpanded"
          d="m15 9-3 3 3 3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path v-else d="m12 9 3 3-3 3" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <h1 class="min-w-0 flex-1 truncate text-lg font-bold tracking-tight text-foreground">
      {{ props.title }}
    </h1>

    <form
      v-if="isAdmin"
      class="relative hidden w-[280px] shrink-0 md:block xl:w-[340px]"
      role="search"
      @submit.prevent="submitSearch"
    >
      <svg
        class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" stroke-linecap="round" />
      </svg>
      <input
        ref="searchInput"
        v-model="search"
        type="search"
        name="q"
        class="focus-ring h-10 w-full rounded-full border border-border bg-rail pl-10 pr-12 text-sm text-foreground transition-colors placeholder:text-muted-foreground/80 hover:border-border-strong"
        placeholder="Cari pengguna..."
        aria-label="Cari pengguna"
        @keydown.esc="search = ''"
      />
      <kbd
        class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground xl:block"
        aria-hidden="true"
      >
        /
      </kbd>
    </form>

    <span
      class="hidden items-center gap-2 rounded-full border border-border bg-rail px-3 py-1.5 text-[11px] font-medium text-muted-foreground xl:flex"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        class="size-3.5"
        aria-hidden="true"
      >
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M8 3v4M16 3v4M3.5 9.5h17" stroke-linecap="round" />
      </svg>
      {{ todayLabel() }}
    </span>

    <a
      :href="config.public.apiDocsUrl"
      target="_blank"
      rel="noreferrer"
      class="focus-ring hidden size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground sm:flex"
      aria-label="Buka dokumentasi API"
      title="Dokumentasi API"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        class="size-5"
        aria-hidden="true"
      >
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
        <path d="M8 7h8M8 11h6" stroke-linecap="round" />
      </svg>
    </a>

    <div v-if="auth.user.value" class="flex items-center gap-1.5">
      <div class="hidden text-right sm:block">
        <p class="max-w-[160px] truncate text-xs font-bold text-foreground">
          {{ auth.user.value.name }}
        </p>
        <p class="text-[11px] text-muted-foreground">{{ roleLabel }}</p>
      </div>
      <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
      <button
        type="button"
        class="focus-ring ml-0.5 flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground disabled:opacity-60"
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
          class="size-5"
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
  </header>
</template>
