<script setup lang="ts">
const props = defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
    <div
      class="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground ring-1 ring-inset ring-white/5"
    >
      <slot name="icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          class="size-6"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" stroke-linecap="round" />
        </svg>
      </slot>
    </div>
    <h3 class="mt-4 text-sm font-bold text-foreground">{{ props.title }}</h3>
    <p v-if="props.description" class="mt-1 max-w-sm text-sm text-muted-foreground">
      {{ props.description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
