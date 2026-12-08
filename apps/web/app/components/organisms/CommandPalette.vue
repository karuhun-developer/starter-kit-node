<script setup lang="ts">
import { CornerDownLeft, Search } from "@lucide/vue";
import { computed, nextTick, ref, watch } from "vue";
import { Input } from "~/components/atoms/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/atoms/ui/dialog";
import { useNavigation, type NavItem } from "~/composables/useNavigation";
import { cn } from "~/utils/cn";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();

const navigation = useNavigation();
const query = ref("");
const selected = ref(0);
const input = ref<InstanceType<typeof Input> | null>(null);

function matches(item: NavItem, term: string): boolean {
  if (!term) return true;
  const haystack = [item.label, item.description, ...item.keywords].join(" ").toLowerCase();
  return haystack.includes(term);
}

const groups = computed(() => {
  const term = query.value.trim().toLowerCase();
  return navigation.groups.value
    .map((group) => ({
      label: group.label,
      items: group.items.filter((item) => matches(item, term)),
    }))
    .filter((group) => group.items.length > 0);
});

const flat = computed(() => groups.value.flatMap((group) => group.items));

watch(query, () => {
  selected.value = 0;
});

watch(
  () => props.open,
  async (open) => {
    if (!open) return;
    query.value = "";
    selected.value = 0;
    await nextTick();
    const element = input.value?.$el as HTMLInputElement | undefined;
    element?.focus();
  },
);

function go(item: NavItem | undefined): void {
  if (!item) return;
  emit("close");
  void navigateTo(item.to);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (flat.value.length === 0) return;
    selected.value = (selected.value + 1) % flat.value.length;
    return;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    if (flat.value.length === 0) return;
    selected.value = (selected.value - 1 + flat.value.length) % flat.value.length;
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    go(flat.value[selected.value]);
    return;
  }
  if (event.key === "Home") {
    event.preventDefault();
    selected.value = 0;
  }
}

function itemIndex(item: NavItem): number {
  return flat.value.indexOf(item);
}

function handleOpenChange(value: boolean): void {
  if (!value) emit("close");
}
</script>

<template>
  <Dialog :open="props.open" @update:open="handleOpenChange">
    <DialogContent
      hide-close
      class="top-[18%] max-h-[80vh] w-[calc(100%-2rem)] max-w-[560px] translate-y-0 gap-0 overflow-hidden rounded-lg p-0"
    >
      <DialogTitle class="sr-only">Cari menu</DialogTitle>
      <DialogDescription class="sr-only">
        Ketik untuk mencari menu, lalu tekan Enter untuk membuka.
      </DialogDescription>

      <div class="flex items-center gap-2 border-b px-4">
        <Search class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <Input
          ref="input"
          v-model="query"
          type="text"
          class="h-12 flex-1 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          placeholder="Cari menu..."
          aria-label="Cari menu"
          autocomplete="off"
          @keydown="onKeydown"
          @keydown.esc="emit('close')"
        />
        <kbd
          class="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          Esc
        </kbd>
      </div>

      <div class="scrollbar-slim max-h-[340px] overflow-y-auto p-2" @keydown="onKeydown">
        <template v-if="flat.length > 0">
          <div v-for="group in groups" :key="group.label" class="pb-1">
            <p
              class="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              {{ group.label }}
            </p>
            <ul :aria-label="group.label" class="space-y-0.5">
              <li v-for="item in group.items" :key="item.to">
                <button
                  type="button"
                  class="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm transition-colors"
                  :class="
                    cn(
                      itemIndex(item) === selected
                        ? 'bg-accent text-accent-foreground'
                        : 'text-foreground hover:bg-accent/60',
                    )
                  "
                  :aria-current="itemIndex(item) === selected ? 'true' : undefined"
                  @mouseenter="selected = itemIndex(item)"
                  @click="go(item)"
                >
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background"
                  >
                    <component :is="item.icon" class="size-4" aria-hidden="true" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-medium">{{ item.label }}</span>
                    <span class="block truncate text-xs text-muted-foreground">
                      {{ item.description }}
                    </span>
                  </span>
                  <CornerDownLeft
                    v-if="itemIndex(item) === selected"
                    class="size-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </button>
              </li>
            </ul>
          </div>
        </template>

        <div v-else class="px-3 py-10 text-center">
          <p class="text-sm font-medium">Menu tidak ditemukan</p>
          <p class="mt-1 text-sm text-muted-foreground">
            Coba kata lain seperti dashboard, pengguna, peran, atau profil.
          </p>
        </div>
      </div>

      <div
        class="flex items-center gap-4 border-t px-4 py-2 text-[11px] text-muted-foreground"
        aria-hidden="true"
      >
        <span class="flex items-center gap-1">
          <kbd class="rounded border bg-muted px-1 py-0.5">↑</kbd>
          <kbd class="rounded border bg-muted px-1 py-0.5">↓</kbd>
          pilih
        </span>
        <span class="flex items-center gap-1">
          <kbd class="rounded border bg-muted px-1 py-0.5">Enter</kbd>
          buka
        </span>
      </div>
    </DialogContent>
  </Dialog>
</template>
