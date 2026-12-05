<script setup lang="ts">
import AppLabel from "~/components/atoms/AppLabel.vue";

const props = withDefaults(
  defineProps<{
    label?: string;
    for?: string;
    hint?: string;
    error?: string;
    required?: boolean;
  }>(),
  { required: false },
);
</script>

<template>
  <div class="space-y-1.5">
    <AppLabel v-if="props.label" :for="props.for" :required="props.required">
      {{ props.label }}
    </AppLabel>
    <slot />
    <p v-if="props.error" class="text-xs font-medium text-destructive">{{ props.error }}</p>
    <p v-else-if="props.hint" class="text-xs text-muted-foreground">{{ props.hint }}</p>
  </div>
</template>
