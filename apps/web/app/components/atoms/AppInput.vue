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
        'focus-ring h-11 w-full rounded-lg border border-input bg-shell px-3 text-sm text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] transition-colors placeholder:text-muted-foreground/80 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
        props.invalid && 'border-destructive focus-visible:outline-destructive',
      )
    "
  />
</template>
