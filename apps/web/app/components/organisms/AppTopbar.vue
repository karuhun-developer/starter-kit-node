<script setup lang="ts">
import {
  CalendarDays,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  Search,
  Sun,
  User,
} from "@lucide/vue";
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
import CommandPalette from "~/components/organisms/CommandPalette.vue";
import { useAuth } from "~/composables/useAuth";
import { useRoles } from "~/composables/useRoles";
import { useTheme } from "~/composables/useTheme";
import { todayLabel } from "~/utils/format";

const props = defineProps<{ title: string; sidebarExpanded: boolean }>();
const emit = defineEmits<{ menu: []; toggleSidebar: [] }>();

const auth = useAuth();
const theme = useTheme();
const { roleName } = useRoles();
const loggingOut = ref(false);
const paletteOpen = ref(false);

const roleLabel = computed(() => (auth.user.value ? roleName(auth.user.value.role) : "Anggota"));

const themeLabel = computed(() =>
  theme.isDark.value ? "Aktifkan mode terang" : "Aktifkan mode gelap",
);

async function handleLogout(): Promise<void> {
  if (loggingOut.value) return;
  loggingOut.value = true;
  try {
    await auth.logout();
  } finally {
    loggingOut.value = false;
  }
}

function openProfile(): void {
  void navigateTo("/settings/profile");
}

function handleShortcut(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    paletteOpen.value = !paletteOpen.value;
  }
}

onMounted(() => window.addEventListener("keydown", handleShortcut));
onBeforeUnmount(() => window.removeEventListener("keydown", handleShortcut));
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:gap-3 sm:px-6 lg:px-8"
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

    <Button
      variant="outline"
      class="hidden h-9 w-56 justify-start gap-2 px-3 text-sm font-normal text-muted-foreground md:flex xl:w-72"
      aria-label="Cari menu"
      @click="paletteOpen = true"
    >
      <Search class="size-4" aria-hidden="true" />
      <span class="flex-1 text-left">Cari menu...</span>
      <kbd
        class="rounded border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground"
      >
        Ctrl K
      </kbd>
    </Button>

    <Button
      variant="ghost"
      size="icon"
      class="md:hidden"
      aria-label="Cari menu"
      title="Cari menu"
      @click="paletteOpen = true"
    >
      <Search class="size-5" aria-hidden="true" />
    </Button>

    <span
      class="hidden items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground xl:flex"
    >
      <CalendarDays class="size-3.5" aria-hidden="true" />
      {{ todayLabel() }}
    </span>

    <Button
      variant="ghost"
      size="icon"
      :aria-label="themeLabel"
      :title="themeLabel"
      :aria-pressed="theme.isDark.value"
      @click="theme.toggle()"
    >
      <Sun v-if="theme.isDark.value" class="size-5" aria-hidden="true" />
      <Moon v-else class="size-5" aria-hidden="true" />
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
        <DropdownMenuItem @select="openProfile">
          <User aria-hidden="true" />
          Profil
        </DropdownMenuItem>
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

    <CommandPalette :open="paletteOpen" @close="paletteOpen = false" />
  </header>
</template>
