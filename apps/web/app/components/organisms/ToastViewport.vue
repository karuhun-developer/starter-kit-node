<script setup lang="ts">
import { useToast } from "~/composables/useToast";

const toast = useToast();

function accentClass(variant: string): string {
  if (variant === "success") return "bg-primary/10 text-primary";
  if (variant === "destructive") return "bg-destructive/10 text-destructive";
  return "bg-info/10 text-info";
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
      aria-live="polite"
      aria-atomic="false"
    >
      <TransitionGroup name="toast">
        <div
          v-for="item in toast.toasts.value"
          :key="item.id"
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border-strong bg-elevated p-4 shadow-pop"
          role="status"
        >
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full"
            :class="accentClass(item.variant)"
          >
            <svg
              v-if="item.variant === 'success'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="size-4"
              aria-hidden="true"
            >
              <path d="m5 12.5 4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg
              v-else-if="item.variant === 'destructive'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="size-4"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="size-4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
            </svg>
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold text-foreground">{{ item.title }}</p>
            <p v-if="item.description" class="mt-0.5 text-xs text-muted-foreground">
              {{ item.description }}
            </p>
          </div>
          <button
            type="button"
            class="focus-ring -mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-card hover:text-foreground"
            aria-label="Tutup notifikasi"
            @click="toast.dismiss(item.id)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              class="size-3.5"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
            </svg>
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
