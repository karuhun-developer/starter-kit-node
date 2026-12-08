<script setup lang="ts">
import { Inbox } from "@lucide/vue";

const props = defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div
      class="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"
    >
      <slot name="icon">
        <Inbox class="size-5" aria-hidden="true" />
      </slot>
    </div>
    <h3 class="mt-4 text-sm font-semibold">{{ props.title }}</h3>
    <p v-if="props.description" class="mt-1 max-w-sm text-sm text-muted-foreground">
      {{ props.description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
