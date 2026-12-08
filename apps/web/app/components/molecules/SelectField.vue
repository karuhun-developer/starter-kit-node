<script setup lang="ts">
import { computed } from "vue";
import AppLabel from "~/components/atoms/AppLabel.vue";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/atoms/ui/select";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    id?: string;
    label?: string;
    error?: string;
    disabled?: boolean;
    placeholder?: string;
    options: Array<{ value: string; label: string }>;
  }>(),
  { disabled: false, placeholder: "Pilih opsi" },
);

const invalid = computed(() => Boolean(props.error));
</script>

<template>
  <div class="space-y-2">
    <AppLabel v-if="props.label" :for="props.id">{{ props.label }}</AppLabel>
    <Select v-model="model" :disabled="props.disabled">
      <SelectTrigger
        :id="props.id"
        :aria-invalid="invalid || undefined"
        :class="invalid && 'border-destructive focus:ring-destructive/40'"
      >
        <SelectValue :placeholder="props.placeholder" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="option in props.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </SelectItem>
      </SelectContent>
    </Select>
    <p v-if="props.error" class="text-xs font-medium text-destructive">{{ props.error }}</p>
  </div>
</template>
