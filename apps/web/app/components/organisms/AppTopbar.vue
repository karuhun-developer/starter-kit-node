<script setup lang="ts">
import { computed, ref } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import { useAuth } from "~/composables/useAuth";
import { todayLabel } from "~/utils/format";

const props = defineProps<{ title: string }>();
const emit = defineEmits<{ menu: [] }>();

const auth = useAuth();
const loggingOut = ref(false);

const roleLabel = computed(() => (auth.user.value?.role === "admin" ? "Admin" : "Member"));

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
  <header
    class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:px-10"
  >
    <button
      type="button"
      class="focus-ring flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm hover:text-foreground lg:hidden"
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

    <h1 class="min-w-0 flex-1 truncate text-[15px] font-bold text-foreground">{{ props.title }}</h1>

    <span
      class="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground xl:flex"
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

    <div v-if="auth.user.value" class="flex items-center gap-2">
      <div class="hidden text-right sm:block">
        <p class="max-w-[160px] truncate text-xs font-bold text-foreground">
          {{ auth.user.value.name }}
        </p>
        <p class="text-[11px] text-muted-foreground">{{ roleLabel }}</p>
      </div>
      <AppAvatar :name="auth.user.value.name" :color="auth.user.value.avatarColor" size="sm" />
      <button
        type="button"
        class="focus-ring ml-1 flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:text-foreground disabled:opacity-60"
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
  </header>
</template>
