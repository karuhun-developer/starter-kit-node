<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "destructive" | "default";
    loading?: boolean;
  }>(),
  {
    confirmLabel: "Hapus",
    cancelLabel: "Batal",
    variant: "destructive",
    loading: false,
  },
);

const emit = defineEmits<{ close: []; confirm: [] }>();
const confirmButton = ref<InstanceType<typeof AppButton> | null>(null);

function close(): void {
  if (!props.loading) emit("close");
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") close();
}

function syncBody(open: boolean): void {
  if (!import.meta.client) return;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    window.addEventListener("keydown", onKeydown);
    void nextTick(() => {
      const element = confirmButton.value?.$el as HTMLElement | undefined;
      element?.focus();
    });
  } else {
    window.removeEventListener("keydown", onKeydown);
  }
}

watch(() => props.open, syncBody, { immediate: true });

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="confirm">
      <div
        v-if="props.open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        :aria-describedby="props.description ? 'confirm-description' : undefined"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-[2px]" @click="close" />
        <div
          class="relative w-full max-w-md rounded-2xl border border-border-strong bg-elevated p-5 shadow-pop"
        >
          <div class="flex items-start gap-3">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-full"
              :class="
                props.variant === 'destructive'
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-accent text-accent-foreground'
              "
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="size-5"
              >
                <path d="M12 8v5" stroke-linecap="round" />
                <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none" />
                <path
                  d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <div class="min-w-0">
              <h2 id="confirm-title" class="text-base font-bold text-foreground">
                {{ props.title }}
              </h2>
              <p
                v-if="props.description"
                id="confirm-description"
                class="mt-1 text-sm text-muted-foreground"
              >
                {{ props.description }}
              </p>
            </div>
          </div>
          <div class="mt-5 flex justify-end gap-2">
            <AppButton variant="outline" size="sm" :disabled="props.loading" @click="close">
              {{ props.cancelLabel }}
            </AppButton>
            <AppButton
              ref="confirmButton"
              :variant="props.variant"
              size="sm"
              :loading="props.loading"
              @click="emit('confirm')"
            >
              {{ props.confirmLabel }}
            </AppButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-enter-active,
.confirm-leave-active {
  transition: opacity 150ms ease;
}

.confirm-enter-from,
.confirm-leave-to {
  opacity: 0;
}
</style>
