<script setup lang="ts">
import { computed } from "vue";
import AppLabel from "~/components/atoms/AppLabel.vue";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    id?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    options: Array<{ value: string; label: string }>;
  }>(),
  { disabled: false },
);

const invalid = computed(() => Boolean(props.error));
</script>

<template>
  <div class="space-y-1.5">
    <AppLabel v-if="props.label" :for="props.id">{{ props.label }}</AppLabel>
    <div class="relative">
      <select
        :id="props.id"
        v-model="model"
        :disabled="props.disabled"
        :aria-invalid="invalid || undefined"
        class="focus-ring h-10 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-9 text-sm text-foreground shadow-[inset_0_1px_1px_rgb(15_23_42/0.03)] transition-colors disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70"
        :class="invalid && 'border-destructive'"
      >
        <option v-for="option in props.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <svg
        class="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
    <p v-if="props.error" class="text-xs font-medium text-destructive">{{ props.error }}</p>
  </div>
</template>
