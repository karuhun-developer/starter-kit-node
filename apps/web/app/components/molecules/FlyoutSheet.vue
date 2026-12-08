<script setup lang="ts">
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "~/components/atoms/ui/sheet";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    size?: "md" | "lg";
  }>(),
  { size: "md" },
);

const emit = defineEmits<{ close: [] }>();

function handleOpenChange(value: boolean): void {
  if (!value) emit("close");
}
</script>

<template>
  <Sheet :open="props.open" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="flex w-full flex-col gap-0 p-0"
      :class="props.size === 'lg' ? 'sm:max-w-xl' : 'sm:max-w-md'"
    >
      <SheetHeader class="gap-1 border-b p-5 pr-12 text-left">
        <SheetTitle>{{ props.title }}</SheetTitle>
        <SheetDescription v-if="props.description">{{ props.description }}</SheetDescription>
      </SheetHeader>
      <div class="scrollbar-slim flex-1 overflow-y-auto p-5">
        <slot />
      </div>
      <SheetFooter v-if="$slots.footer" class="border-t p-5 pt-4">
        <slot name="footer" />
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
