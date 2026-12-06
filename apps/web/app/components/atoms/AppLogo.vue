<script setup lang="ts">
import { computed } from "vue";
import { cn } from "~/utils/cn";

const props = withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    label?: string;
    decorative?: boolean;
  }>(),
  { size: "md", label: "Starter Kit Node", decorative: false },
);

const sizeClass = computed(() => {
  if (props.size === "sm") return "size-8";
  if (props.size === "lg") return "size-14";
  return "size-10";
});
</script>

<template>
  <span
    :class="cn('inline-flex shrink-0 text-primary', sizeClass)"
    :role="props.decorative ? undefined : 'img'"
    :aria-hidden="props.decorative ? 'true' : undefined"
    :aria-label="props.decorative ? undefined : props.label"
  >
    <svg viewBox="0 0 40 40" fill="none" class="size-full" aria-hidden="true">
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill="#0b110e" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11"
        stroke="currentColor"
        stroke-opacity="0.32"
      />
      <path
        d="M20 19 20 9M20 19 30 21M20 19 13 30"
        stroke="currentColor"
        stroke-opacity="0.5"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <circle cx="20" cy="9" r="2.2" fill="#0b110e" stroke="currentColor" stroke-width="1.4" />
      <circle cx="30" cy="21" r="2.2" fill="#0b110e" stroke="currentColor" stroke-width="1.4" />
      <circle cx="13" cy="30" r="2.2" fill="#0b110e" stroke="currentColor" stroke-width="1.4" />
      <circle cx="20" cy="19" r="4.2" fill="currentColor" />
      <circle cx="20" cy="19" r="1.5" fill="#0b110e" />
    </svg>
  </span>
</template>
