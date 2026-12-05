<script setup lang="ts">
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground ring-indigo-200",
        success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        warning: "bg-amber-50 text-amber-700 ring-amber-200",
        destructive: "bg-rose-50 text-rose-700 ring-rose-200",
        muted: "bg-muted text-muted-foreground ring-slate-200",
        outline: "bg-card text-muted-foreground ring-border",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

const props = defineProps<{
  variant?: VariantProps<typeof badgeVariants>["variant"];
  dot?: boolean;
}>();
</script>

<template>
  <span :class="cn(badgeVariants({ variant: props.variant }))">
    <span
      v-if="props.dot"
      class="size-1.5 rounded-full bg-current"
      :class="props.variant === 'success' ? 'text-emerald-500' : ''"
      aria-hidden="true"
    />
    <slot />
  </span>
</template>
