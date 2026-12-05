<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    padded?: boolean;
  }>(),
  { padded: true },
);
</script>

<template>
  <section class="rounded-xl border border-border bg-card shadow-soft">
    <header
      v-if="props.title || $slots.actions"
      class="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4"
    >
      <div class="min-w-0">
        <h2 v-if="props.title" class="text-[15px] font-bold text-foreground">{{ props.title }}</h2>
        <p v-if="props.description" class="mt-0.5 text-xs text-muted-foreground">
          {{ props.description }}
        </p>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <div :class="props.padded ? 'px-5 py-4' : ''">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="border-t border-border px-5 py-3">
      <slot name="footer" />
    </footer>
  </section>
</template>
