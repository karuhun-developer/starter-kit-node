<script setup lang="ts">
import { cn } from "~/utils/cn";

const model = defineModel<string | number>({ default: "" });

const props = withDefaults(
  defineProps<{
    type?: string;
    invalid?: boolean;
    disabled?: boolean;
  }>(),
  { type: "text", invalid: false, disabled: false },
);
</script>

<template>
  <input
    v-model="model"
    :type="props.type"
    :disabled="props.disabled"
    :aria-invalid="props.invalid || undefined"
    :class="
      cn(
        'focus-ring h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-[inset_0_1px_1px_rgb(15_23_42/0.03)] transition-colors placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70',
        props.invalid && 'border-destructive focus-visible:outline-destructive',
      )
    "
  />
</template>
