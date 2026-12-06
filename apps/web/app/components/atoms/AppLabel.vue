<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    for?: string;
    required?: boolean;
  }>(),
  { required: false },
);
</script>

<template>
  <label
    :for="props.for"
    class="flex items-center gap-1 text-xs font-semibold tracking-[0.02em] text-muted-foreground"
  >
    <slot />
    <span v-if="props.required" class="text-destructive" aria-hidden="true">*</span>
  </label>
</template>
