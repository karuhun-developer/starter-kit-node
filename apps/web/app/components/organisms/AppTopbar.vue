<script setup lang="ts">
import { BookOpen, CalendarDays, ChevronDown, LogOut, Menu, PanelLeft, Search } from "@lucide/vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import { Button } from "~/components/atoms/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/atoms/ui/dropdown-menu";
import { Input } from "~/components/atoms/ui/input";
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
    class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6 lg:px-8"
  >
    <Button
      variant="ghost"
      size="icon"
      class="lg:hidden"
      aria-label="Buka menu"
      @click="emit('menu')"
    >
      <Menu class="size-5" aria-hidden="true" />
    </Button>

    <Button
      variant="ghost"
      size="icon"
      class="hidden lg:inline-flex"
      :aria-label="props.sidebarExpanded ? 'Ringkas sidebar' : 'Perluas sidebar'"
      :title="props.sidebarExpanded ? 'Ringkas sidebar' : 'Perluas sidebar'"
      :aria-expanded="props.sidebarExpanded"
      aria-controls="app-sidebar"
      @click="emit('toggleSidebar')"
    >
      <PanelLeft class="size-5" aria-hidden="true" />
    </Button>

    <h1 class="min-w-0 flex-1 truncate text-base font-semibold tracking-tight">
      {{ props.title }}
    </h1>

    <form
      v-if="isAdmin"
      class="relative hidden w-64 shrink-0 md:block xl:w-80"
      role="search"
      @submit.prevent="submitSearch"
    >
      <Search
        class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        ref="searchInput"
        v-model="search"
        type="search"
        name="q"
        class="pl-9 pr-10"
        placeholder="Cari pengguna..."
        aria-label="Cari pengguna"
        @keydown.esc="search = ''"
      />
      <kbd
        class="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground xl:block"
        aria-hidden="true"
      >
        /
      </kbd>
    </form>

    <span
      class="hidden items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground xl:flex"
    >
      <CalendarDays class="size-3.5" aria-hidden="true" />
      {{ todayLabel() }}
    </span>

    <Button
      as="a"
      variant="ghost"
      size="icon"
      :href="config.public.apiDocsUrl"
      target="_blank"
      rel="noreferrer"
      aria-label="Buka dokumentasi API"
      title="Dokumentasi API"
    >
      <BookOpen class="size-5" aria-hidden="true" />
    </Button>

    <DropdownMenu v-if="auth.user.value">
      <DropdownMenuTrigger as-child>
        <Button variant="ghost" class="h-9 gap-2 px-2">
          <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
          <span class="hidden max-w-[140px] truncate text-sm font-medium sm:block">
            {{ auth.user.value.name }}
          </span>
          <ChevronDown class="size-4 text-muted-foreground" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-56">
        <DropdownMenuLabel>
          <p class="truncate text-sm font-medium">{{ auth.user.value.name }}</p>
          <p class="truncate text-xs font-normal text-muted-foreground">
            {{ auth.user.value.email }}
          </p>
          <p class="mt-1 text-xs font-normal text-muted-foreground">{{ roleLabel }}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          :disabled="loggingOut"
          class="text-destructive focus:text-destructive"
          @select="handleLogout"
        >
          <LogOut aria-hidden="true" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </header>
</template>
