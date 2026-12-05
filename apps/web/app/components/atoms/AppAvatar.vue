<script setup lang="ts">
import { computed } from "vue";
import { cn } from "~/utils/cn";
import { initials } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    name: string;
    color?: string;
    size?: "sm" | "md" | "lg";
  }>(),
  { color: "#4f46e5", size: "md" },
);

const sizeClass = computed(() => {
  if (props.size === "sm") return "size-8 text-[11px]";
  if (props.size === "lg") return "size-12 text-base";
  return "size-10 text-sm";
});

const label = computed(() => initials(props.name));
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ring-2 ring-white',
        sizeClass,
      )
    "
    :style="{ backgroundColor: props.color }"
    :title="props.name"
  >
    <span aria-hidden="true">{{ label }}</span>
    <span class="sr-only">{{ props.name }}</span>
  </span>
</template>
