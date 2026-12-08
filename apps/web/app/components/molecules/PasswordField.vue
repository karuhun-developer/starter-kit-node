<script setup lang="ts">
import { Eye, EyeOff } from "@lucide/vue";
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
  <div class="space-y-2">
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
        class="pr-10"
      />
      <button
        type="button"
        class="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="visible ? 'Sembunyikan password' : 'Tampilkan password'"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <EyeOff v-if="visible" class="size-4" aria-hidden="true" />
        <Eye v-else class="size-4" aria-hidden="true" />
      </button>
    </div>
    <p v-if="props.error" class="text-xs font-medium text-destructive">{{ props.error }}</p>
    <p v-else-if="props.hint" class="text-xs text-muted-foreground">{{ props.hint }}</p>
  </div>
</template>
