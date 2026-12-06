<script setup lang="ts">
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
      tone: "bg-primary/10 text-primary",
      path: "M12 5v14M5 12h14",
    };
  }
  if (action === "user.deleted") {
    return {
      label: "Pengguna dihapus",
      tone: "bg-destructive/10 text-destructive",
      path: "M6 6l12 12M18 6 6 18",
    };
  }
  if (action === "user.updated") {
    return {
      label: "Data pengguna diperbarui",
      tone: "bg-warning/10 text-warning",
      path: "M4 20h4l10-10-4-4L4 16v4Z",
    };
  }
  if (action === "auth.logout") {
    return {
      label: "Logout",
      tone: "bg-muted text-muted-foreground",
      path: "M15 12H3m0 0 4-4m-4 4 4 4M13 4h6v16h-6",
    };
  }
  return {
    label: "Login berhasil",
    tone: "bg-info/10 text-info",
    path: "M15 3h4v18h-4M10 17l5-5-5-5M15 12H3",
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
  <li class="flex gap-3">
    <span
      class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ring-white/5"
      :class="config.tone"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        class="size-4"
        aria-hidden="true"
      >
        <path :d="config.path" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-sm font-semibold text-foreground">{{ config.label }}</p>
      <p class="truncate text-xs text-muted-foreground">{{ target }}</p>
    </div>
    <time class="shrink-0 text-[11px] text-muted-foreground" :datetime="props.entry.created_at">
      {{ relativeTime(props.entry.created_at) }}
    </time>
  </li>
</template>
