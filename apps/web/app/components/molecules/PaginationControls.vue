<script setup lang="ts">
import { computed } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";

const props = withDefaults(
  defineProps<{
    page: number;
    totalPages: number;
    total?: number;
    limit?: number;
  }>(),
  { limit: 10 },
);

const emit = defineEmits<{ "update:page": [value: number] }>();

const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.limit + 1));
const to = computed(() =>
  Math.min(props.page * props.limit, props.total ?? props.page * props.limit),
);
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p class="text-xs text-muted-foreground">
      <template v-if="props.total !== undefined">
        Menampilkan <span class="font-semibold text-foreground">{{ from }}–{{ to }}</span> dari
        <span class="font-semibold text-foreground">{{ props.total }}</span> pengguna
      </template>
      <template v-else>Halaman {{ props.page }} dari {{ props.totalPages }}</template>
    </p>
    <div class="flex items-center gap-2">
      <AppButton
        variant="outline"
        size="sm"
        :disabled="props.page <= 1"
        aria-label="Halaman sebelumnya"
        @click="emit('update:page', props.page - 1)"
      >
        Sebelumnya
      </AppButton>
      <span class="min-w-16 text-center text-xs font-semibold text-muted-foreground">
        {{ props.page }} / {{ props.totalPages }}
      </span>
      <AppButton
        variant="outline"
        size="sm"
        :disabled="props.page >= props.totalPages"
        aria-label="Halaman berikutnya"
        @click="emit('update:page', props.page + 1)"
      >
        Berikutnya
      </AppButton>
    </div>
  </div>
</template>
