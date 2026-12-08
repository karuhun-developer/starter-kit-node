<script setup lang="ts">
import { Search, X } from "@lucide/vue";
import AppInput from "~/components/atoms/AppInput.vue";

const model = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    placeholder?: string;
  }>(),
  { placeholder: "Cari..." },
);
</script>

<template>
  <div class="relative w-full">
    <Search
      class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />
    <AppInput v-model="model" class="pl-9 pr-9" :placeholder="placeholder" />
    <button
      v-if="model"
      type="button"
      class="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Bersihkan pencarian"
      @click="model = ''"
    >
      <X class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
