<script setup lang="ts">
import AppAvatar from "~/components/atoms/AppAvatar.vue";

const props = withDefaults(
  defineProps<{
    name: string;
    email?: string;
    color?: string;
    size?: "sm" | "md" | "lg";
  }>(),
  { color: "#4f46e5", size: "md" },
);
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <AppAvatar :name="props.name" :color="props.color" :size="props.size" />
    <div class="min-w-0">
      <p class="truncate text-sm font-semibold text-foreground">{{ props.name }}</p>
      <p v-if="props.email" class="truncate text-xs text-muted-foreground">{{ props.email }}</p>
    </div>
  </div>
</template>
