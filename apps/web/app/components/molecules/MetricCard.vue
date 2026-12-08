<script setup lang="ts">
import { computed } from "vue";
import { Card, CardContent, CardHeader } from "~/components/atoms/ui/card";
import { cn } from "~/utils/cn";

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
  if (props.tone === "emerald")
    return "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (props.tone === "amber")
    return "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400";
  if (props.tone === "rose")
    return "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400";
  return "bg-secondary text-secondary-foreground";
});
</script>

<template>
  <Card>
    <CardHeader class="flex flex-row items-start justify-between gap-3 space-y-0 pb-2">
      <div class="min-w-0">
        <p class="text-sm font-medium text-muted-foreground">{{ props.label }}</p>
        <p class="nums mt-2 text-3xl font-semibold tracking-tight">{{ props.value }}</p>
      </div>
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-lg"
        :class="cn(toneClass)"
      >
        <slot name="icon" />
      </span>
    </CardHeader>
    <CardContent v-if="props.hint" class="pb-5">
      <p class="text-xs text-muted-foreground">{{ props.hint }}</p>
    </CardContent>
  </Card>
</template>
