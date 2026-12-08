<script setup lang="ts">
import { computed } from "vue";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/atoms/ui/select";

const props = withDefaults(
  defineProps<{
    modelValue: number;
    options?: number[];
    label?: string;
  }>(),
  {
    options: () => [10, 25, 50, 100],
    label: "Baris per halaman",
  },
);

const emit = defineEmits<{ "update:modelValue": [value: number] }>();

const value = computed({
  get: () => String(props.modelValue),
  set: (next: string) => emit("update:modelValue", Number(next)),
});
</script>

<template>
  <div class="flex items-center gap-2">
    <span class="hidden text-sm text-muted-foreground sm:inline">Tampilkan</span>
    <Select v-model="value">
      <SelectTrigger class="h-9 w-[112px]" :aria-label="props.label">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="option in props.options" :key="option" :value="String(option)">
          {{ option }} baris
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
