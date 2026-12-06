<script setup lang="ts">
import { onBeforeUnmount, watch } from "vue";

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

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") emit("close");
}

function syncBody(open: boolean): void {
  if (!import.meta.client) return;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    window.addEventListener("keydown", onKeydown);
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
    <Transition name="page-overlay">
      <div
        v-if="props.open"
        class="fixed inset-0 z-40 bg-black/70 backdrop-blur-[2px]"
        @click="emit('close')"
      />
    </Transition>
    <Transition name="sheet">
      <aside
        v-if="props.open"
        class="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border-strong bg-elevated shadow-pop"
        :class="props.size === 'lg' ? 'sm:max-w-lg' : 'sm:max-w-md'"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
      >
        <header class="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 id="sheet-title" class="text-base font-bold text-foreground">{{ props.title }}</h2>
            <p v-if="props.description" class="mt-0.5 text-sm text-muted-foreground">
              {{ props.description }}
            </p>
          </div>
          <button
            type="button"
            class="focus-ring -mr-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Tutup panel"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              class="size-4"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
            </svg>
          </button>
        </header>
        <div class="scrollbar-slim flex-1 overflow-y-auto px-5 py-5">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="border-t border-border bg-rail/80 px-5 py-4">
          <slot name="footer" />
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.page-overlay-enter-active,
.page-overlay-leave-active {
  transition: opacity 180ms ease;
}

.page-overlay-enter-from,
.page-overlay-leave-to {
  opacity: 0;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  transform: translateX(100%);
}
</style>
