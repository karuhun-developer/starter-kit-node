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
  if (props.tone === "emerald") return "bg-emerald-50 text-emerald-600";
  if (props.tone === "amber") return "bg-amber-50 text-amber-600";
  if (props.tone === "rose") return "bg-rose-50 text-rose-600";
  return "bg-accent text-primary";
});
</script>

<template>
  <div class="rounded-xl border border-border bg-card p-5 shadow-soft">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {{ props.label }}
        </p>
        <p class="mt-2 text-2xl font-extrabold tracking-tight text-foreground">{{ props.value }}</p>
      </div>
      <span class="flex size-10 shrink-0 items-center justify-center rounded-lg" :class="toneClass">
        <slot name="icon" />
      </span>
    </div>
    <p v-if="props.hint" class="mt-3 text-xs text-muted-foreground">{{ props.hint }}</p>
  </div>
</template>
