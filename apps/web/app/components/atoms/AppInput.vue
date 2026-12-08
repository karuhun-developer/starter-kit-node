<script setup lang="ts">
import { Input } from "~/components/atoms/ui/input";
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
  <Input
    v-model="model"
    :type="props.type"
    :disabled="props.disabled"
    :aria-invalid="props.invalid || undefined"
    :class="cn('h-9', props.invalid && 'border-destructive focus-visible:ring-destructive/40')"
  />
</template>
