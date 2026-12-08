<script setup lang="ts">
import { CircleCheck, CircleX, Info, X } from "@lucide/vue";
import { useToast } from "~/composables/useToast";

const toast = useToast();

function accentClass(variant: string): string {
  if (variant === "success")
    return "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400";
  if (variant === "destructive") return "bg-destructive/10 text-destructive";
  return "bg-secondary text-secondary-foreground";
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-stretch gap-2 sm:left-auto sm:right-4 sm:w-96"
      aria-live="polite"
      aria-atomic="false"
    >
      <TransitionGroup name="toast">
        <div
          v-for="item in toast.toasts.value"
          :key="item.id"
          class="pointer-events-auto flex items-start gap-3 rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg"
          role="status"
        >
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full"
            :class="accentClass(item.variant)"
          >
            <CircleCheck v-if="item.variant === 'success'" class="size-4" aria-hidden="true" />
            <CircleX v-else-if="item.variant === 'destructive'" class="size-4" aria-hidden="true" />
            <Info v-else class="size-4" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium">{{ item.title }}</p>
            <p v-if="item.description" class="mt-0.5 text-sm text-muted-foreground">
              {{ item.description }}
            </p>
          </div>
          <button
            type="button"
            class="focus-ring -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            aria-label="Tutup notifikasi"
            @click="toast.dismiss(item.id)"
          >
            <X class="size-4" aria-hidden="true" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
