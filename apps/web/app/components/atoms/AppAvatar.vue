<script setup lang="ts">
import { computed } from "vue";
import { Avatar } from "~/components/atoms/ui/avatar";
import { AvatarFallback } from "~/components/atoms/ui/avatar";
import { initials } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    name: string;
    color?: string;
    size?: "sm" | "md" | "lg";
  }>(),
  { color: "#2f7d6d", size: "md" },
);

const sizeClass = computed(() => {
  if (props.size === "sm") return "size-8 text-[11px]";
  if (props.size === "lg") return "size-12 text-base";
  return "size-10 text-sm";
});

const label = computed(() => initials(props.name));
</script>

<template>
  <Avatar :class="sizeClass" :title="props.name">
    <AvatarFallback class="font-semibold text-white" :style="{ backgroundColor: props.color }">
      <span aria-hidden="true">{{ label }}</span>
      <span class="sr-only">{{ props.name }}</span>
    </AvatarFallback>
  </Avatar>
</template>
