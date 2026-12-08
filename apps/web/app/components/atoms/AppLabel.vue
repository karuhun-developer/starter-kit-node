<script setup lang="ts">
import { Label } from "~/components/atoms/ui/label";

const props = withDefaults(
  defineProps<{
    for?: string;
    required?: boolean;
  }>(),
  { required: false },
);
</script>

<template>
  <Label :for="props.for" class="flex items-center gap-1 text-sm font-medium">
    <slot />
    <span v-if="props.required" class="text-destructive" aria-hidden="true">*</span>
  </Label>
</template>
