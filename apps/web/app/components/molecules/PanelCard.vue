<script setup lang="ts">
import { computed, useSlots } from "vue";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/atoms/ui/card";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    padded?: boolean;
  }>(),
  { padded: true },
);

const slots = useSlots();
const hasHeader = computed(() => Boolean(props.title || slots.actions));
</script>

<template>
  <Card>
    <CardHeader
      v-if="hasHeader"
      class="flex-row items-start justify-between gap-3 space-y-0 border-b p-5"
    >
      <div class="min-w-0 space-y-1">
        <CardTitle v-if="props.title" class="text-base">{{ props.title }}</CardTitle>
        <CardDescription v-if="props.description">{{ props.description }}</CardDescription>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </CardHeader>
    <CardContent :class="props.padded ? (hasHeader ? 'p-5 pt-5' : 'p-5') : 'p-0'">
      <slot />
    </CardContent>
    <CardFooter v-if="$slots.footer" class="border-t p-5 pt-4">
      <slot name="footer" />
    </CardFooter>
  </Card>
</template>
