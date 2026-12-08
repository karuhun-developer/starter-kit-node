<script setup lang="ts">
import { TriangleExclamationPoint } from "@lucide/vue";
import { computed } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/atoms/ui/dialog";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "destructive" | "default";
    loading?: boolean;
    confirmDisabled?: boolean;
  }>(),
  {
    confirmLabel: "Hapus",
    cancelLabel: "Batal",
    variant: "destructive",
    loading: false,
    confirmDisabled: false,
  },
);

const emit = defineEmits<{ close: []; confirm: [] }>();

const open = computed({
  get: () => props.open,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader class="gap-3">
        <div class="flex items-start gap-3 text-left">
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-full"
            :class="
              props.variant === 'destructive'
                ? 'bg-destructive/10 text-destructive'
                : 'bg-secondary text-secondary-foreground'
            "
            aria-hidden="true"
          >
            <TriangleExclamationPoint class="size-5" />
          </span>
          <div class="min-w-0 space-y-1.5">
            <DialogTitle>{{ props.title }}</DialogTitle>
            <DialogDescription v-if="props.description">
              {{ props.description }}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <slot />
      <DialogFooter class="gap-2">
        <AppButton variant="outline" :disabled="props.loading" @click="emit('close')">
          {{ props.cancelLabel }}
        </AppButton>
        <AppButton
          :variant="props.variant === 'destructive' ? 'destructive' : 'default'"
          :loading="props.loading"
          :disabled="props.confirmDisabled"
          @click="emit('confirm')"
        >
          {{ props.confirmLabel }}
        </AppButton>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
