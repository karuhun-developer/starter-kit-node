<script setup lang="ts">
import { computed } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";

type Status = "active" | "invited" | "suspended";

const props = defineProps<{ status: Status }>();

const config = computed(() => {
  if (props.status === "active") return { label: "Aktif", variant: "success" as const };
  if (props.status === "invited") return { label: "Diundang", variant: "warning" as const };
  return { label: "Ditangguhkan", variant: "destructive" as const };
});
</script>

<template>
  <AppBadge :variant="config.variant" dot>{{ config.label }}</AppBadge>
</template>
