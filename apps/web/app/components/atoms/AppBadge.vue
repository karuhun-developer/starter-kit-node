<script setup lang="ts">
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground ring-primary/25",
        success: "bg-primary/10 text-primary ring-primary/25",
        warning: "bg-warning/10 text-warning ring-warning/25",
        destructive: "bg-destructive/10 text-destructive ring-destructive/25",
        muted: "bg-muted text-muted-foreground ring-border-strong",
        outline: "bg-transparent text-muted-foreground ring-border-strong",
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
    <span v-if="props.dot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    <slot />
  </span>
</template>
