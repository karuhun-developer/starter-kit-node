<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "~/components/atoms/ui/badge";
import { cn } from "~/utils/cn";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";
type Variant = BadgeVariant | "success" | "warning" | "muted";

const props = withDefaults(
  defineProps<{
    variant?: Variant;
    dot?: boolean;
  }>(),
  { variant: "default", dot: false },
);

const badgeVariant = computed<BadgeVariant>(() => {
  if (props.variant === "success" || props.variant === "warning") return "outline";
  if (props.variant === "destructive") return "outline";
  if (props.variant === "muted") return "secondary";
  return props.variant;
});

const toneClass = computed(() => {
  if (props.variant === "success")
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (props.variant === "warning")
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400";
  if (props.variant === "destructive")
    return "border-destructive/30 bg-destructive/10 text-destructive";
  return undefined;
});
</script>

<template>
  <Badge :variant="badgeVariant" :class="cn('gap-1.5', toneClass)">
    <span v-if="props.dot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    <slot />
  </Badge>
</template>
