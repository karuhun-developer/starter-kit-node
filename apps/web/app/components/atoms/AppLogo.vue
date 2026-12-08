<script setup lang="ts">
import { computed } from "vue";
import { cn } from "~/utils/cn";

const props = withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    label?: string;
    decorative?: boolean;
    variant?: "default" | "inverted";
  }>(),
  { size: "md", label: "Template GW", decorative: false, variant: "default" },
);

const sizeClass = computed(() => {
  if (props.size === "sm") return "size-8";
  if (props.size === "lg") return "size-14";
  return "size-10";
});
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-lg"
    :class="
      cn(
        sizeClass,
        props.variant === 'inverted'
          ? 'bg-white text-[#050a16]'
          : 'bg-primary text-primary-foreground',
      )
    "
    :role="props.decorative ? undefined : 'img'"
    :aria-hidden="props.decorative ? 'true' : undefined"
    :aria-label="props.decorative ? undefined : props.label"
  >
    <svg viewBox="0 0 24 24" fill="none" class="size-[58%]" aria-hidden="true">
      <circle cx="12" cy="12" r="2.4" fill="currentColor" />
      <circle cx="12" cy="4.5" r="1.4" fill="currentColor" />
      <circle cx="18.5" cy="16" r="1.4" fill="currentColor" />
      <circle cx="5.5" cy="16" r="1.4" fill="currentColor" />
      <path
        d="M12 10V6.5M13.7 13.2l3.3 1.9M10.3 13.2l-3.3 1.9"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
      />
    </svg>
  </span>
</template>
