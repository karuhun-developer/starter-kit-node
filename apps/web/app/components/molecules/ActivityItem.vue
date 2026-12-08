<script setup lang="ts">
import { LogIn, LogOut, SquarePen, UserMinus, UserPlus } from "@lucide/vue";
import { computed } from "vue";
import { relativeTime } from "~/utils/format";

type AuditEntry = {
  id: string;
  action: string;
  target_id: string;
  created_at: string;
  metadata_parsed?: unknown;
};

const props = defineProps<{ entry: AuditEntry }>();

const config = computed(() => {
  const action = props.entry.action;
  if (action === "user.created") {
    return {
      label: "Pengguna dibuat",
      tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
      icon: UserPlus,
    };
  }
  if (action === "user.deleted") {
    return {
      label: "Pengguna dihapus",
      tone: "bg-destructive/10 text-destructive",
      icon: UserMinus,
    };
  }
  if (action === "user.updated") {
    return {
      label: "Data pengguna diperbarui",
      tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
      icon: SquarePen,
    };
  }
  if (action === "auth.logout") {
    return {
      label: "Logout",
      tone: "bg-muted text-muted-foreground",
      icon: LogOut,
    };
  }
  return {
    label: "Login berhasil",
    tone: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    icon: LogIn,
  };
});

const target = computed(() => {
  const metadata = props.entry.metadata_parsed;
  if (metadata && typeof metadata === "object" && "email" in metadata) {
    return String((metadata as { email: unknown }).email);
  }
  return props.entry.target_id;
});
</script>

<template>
  <li class="flex items-center gap-3">
    <span
      class="flex size-9 shrink-0 items-center justify-center rounded-full"
      :class="config.tone"
    >
      <component :is="config.icon" class="size-4" aria-hidden="true" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-sm font-medium">{{ config.label }}</p>
      <p class="truncate text-sm text-muted-foreground">{{ target }}</p>
    </div>
    <time class="shrink-0 text-xs text-muted-foreground" :datetime="props.entry.created_at">
      {{ relativeTime(props.entry.created_at) }}
    </time>
  </li>
</template>
