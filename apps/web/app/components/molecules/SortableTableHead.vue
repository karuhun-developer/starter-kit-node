<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpDown } from "@lucide/vue";
import { computed } from "vue";
import type { HTMLAttributes } from "vue";
import { TableHead } from "~/components/atoms/ui/table";
import { cn } from "~/utils/cn";

type SortOrder = "asc" | "desc";

const props = withDefaults(
  defineProps<{
    field: string;
    label: string;
    sortBy: string;
    sortOrder: SortOrder;
    firstOrder?: SortOrder;
    align?: "left" | "right";
    class?: HTMLAttributes["class"];
  }>(),
  { firstOrder: "asc", align: "left" },
);

const emit = defineEmits<{ sort: [field: string, order: SortOrder] }>();

const active = computed(() => props.sortBy === props.field);
const ariaSort = computed(() => {
  if (!active.value) return "none" as const;
  return props.sortOrder === "asc" ? ("ascending" as const) : ("descending" as const);
});

function toggle(): void {
  if (active.value) {
    emit("sort", props.field, props.sortOrder === "asc" ? "desc" : "asc");
    return;
  }
  emit("sort", props.field, props.firstOrder);
}
</script>

<template>
  <TableHead :aria-sort="ariaSort" :class="props.class">
    <button
      type="button"
      :class="
        cn(
          '-mx-1 inline-flex items-center gap-1 rounded px-1 py-0.5 text-left transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          props.align === 'right' && 'ml-auto justify-end',
        )
      "
      :title="active ? 'Ubah arah urutan' : 'Urutkan berdasarkan kolom ini'"
      @click="toggle"
    >
      {{ props.label }}
      <ArrowUp v-if="active && props.sortOrder === 'asc'" class="size-3.5" aria-hidden="true" />
      <ArrowDown v-else-if="active" class="size-3.5" aria-hidden="true" />
      <ArrowUpDown v-else class="size-3.5 opacity-40" aria-hidden="true" />
    </button>
  </TableHead>
</template>
