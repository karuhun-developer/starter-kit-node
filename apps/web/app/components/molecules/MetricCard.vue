<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    hint?: string;
    tone?: "indigo" | "emerald" | "amber" | "rose";
  }>(),
  { tone: "indigo" },
);

const toneClass = computed(() => {
  if (props.tone === "emerald") return "bg-primary/10 text-primary";
  if (props.tone === "amber") return "bg-warning/10 text-warning";
  if (props.tone === "rose") return "bg-destructive/10 text-destructive";
  return "bg-info/10 text-info";
});
</script>

<template>
  <div class="rounded-2xl border border-border bg-card p-5">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {{ props.label }}
        </p>
        <p class="nums mt-2 text-3xl font-extrabold text-foreground">{{ props.value }}</p>
      </div>
      <span class="flex size-10 shrink-0 items-center justify-center rounded-lg" :class="toneClass">
        <slot name="icon" />
      </span>
    </div>
    <p v-if="props.hint" class="mt-3 text-xs text-muted-foreground">{{ props.hint }}</p>
  </div>
</template>
