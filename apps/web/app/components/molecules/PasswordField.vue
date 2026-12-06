<script setup lang="ts">
import { ref } from "vue";
import AppInput from "~/components/atoms/AppInput.vue";
import AppLabel from "~/components/atoms/AppLabel.vue";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    id?: string;
    label?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    autocomplete?: string;
  }>(),
  { required: false },
);

const visible = ref(false);
</script>

<template>
  <div class="space-y-1.5">
    <AppLabel v-if="props.label" :for="props.id" :required="props.required">
      {{ props.label }}
    </AppLabel>
    <div class="relative">
      <AppInput
        :id="props.id"
        v-model="model"
        :type="visible ? 'text' : 'password'"
        :invalid="Boolean(props.error)"
        :autocomplete="props.autocomplete"
        class="pr-11"
      />
      <button
        type="button"
        class="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="visible ? 'Sembunyikan password' : 'Tampilkan password'"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <svg
          v-if="visible"
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <path d="M3 3l18 18" stroke-linecap="round" />
          <path d="M10.6 10.7a2 2 0 0 0 2.8 2.8" stroke-linecap="round" />
          <path
            d="M6.5 6.6C4.6 7.9 3.2 9.7 2.5 12c1.3 3.9 5 6.5 9.5 6.5 1.6 0 3.1-.4 4.4-1.1M9.9 4.6c.7-.2 1.4-.3 2.1-.3 4.5 0 8.2 2.6 9.5 6.5-.4 1.2-1 2.3-1.8 3.2"
            stroke-linecap="round"
          />
        </svg>
        <svg
          v-else
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <path
            d="M2.5 12C3.8 8.1 7.5 5.5 12 5.5s8.2 2.6 9.5 6.5c-1.3 3.9-5 6.5-9.5 6.5s-8.2-2.6-9.5-6.5Z"
          />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </div>
    <p v-if="props.error" class="text-xs font-medium text-destructive">{{ props.error }}</p>
    <p v-else-if="props.hint" class="text-xs text-muted-foreground">{{ props.hint }}</p>
  </div>
</template>
