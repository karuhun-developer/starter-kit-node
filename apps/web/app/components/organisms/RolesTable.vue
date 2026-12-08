<script setup lang="ts">
import type { PublicRole } from "@app/shared/browser";
import { Pencil, ShieldCheck, Trash } from "@lucide/vue";
import { computed } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppSkeleton from "~/components/atoms/AppSkeleton.vue";
import { Button } from "~/components/atoms/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/atoms/ui/table";
import EmptyState from "~/components/molecules/EmptyState.vue";
import SortableTableHead from "~/components/molecules/SortableTableHead.vue";
import { formatDateOnly } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    roles: PublicRole[];
    loading?: boolean;
    error?: string;
    skeletonRows?: number;
    query?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }>(),
  { loading: false, skeletonRows: 3, query: "", sortBy: "created_at", sortOrder: "desc" },
);

const emit = defineEmits<{
  edit: [role: PublicRole];
  delete: [role: PublicRole];
  retry: [];
  sort: [field: string, order: "asc" | "desc"];
}>();

const emptyTitle = computed(() => (props.query ? "Peran tidak ditemukan" : "Belum ada peran"));
const emptyDescription = computed(() =>
  props.query
    ? `Tidak ada peran yang cocok dengan "${props.query}". Coba kata kunci lain.`
    : "Tambahkan peran baru untuk mengelompokkan akses pengguna.",
);
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card shadow-sm">
    <Table class="min-w-[860px]">
      <TableHeader class="bg-muted/50">
        <TableRow class="hover:bg-transparent">
          <SortableTableHead
            field="name"
            label="Peran"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="description"
            label="Deskripsi"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="user_count"
            label="Pengguna"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            first-order="desc"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="is_system"
            label="Tipe"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="created_at"
            label="Dibuat"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            first-order="desc"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <TableHead class="h-11 px-4 text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <template v-if="props.loading">
          <TableRow
            v-for="row in props.skeletonRows"
            :key="`skeleton-${row}`"
            class="hover:bg-transparent"
          >
            <TableCell class="px-4 py-3">
              <div class="space-y-2">
                <AppSkeleton class="h-4 w-32" />
                <AppSkeleton class="h-3 w-20" />
              </div>
            </TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-4 w-56" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-4 w-12" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-5 w-20 rounded-full" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-4 w-20" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="ml-auto h-8 w-20" /></TableCell>
          </TableRow>
        </template>

        <TableRow v-else-if="props.error" class="hover:bg-transparent">
          <TableCell colspan="6" class="px-4 py-12">
            <div class="flex flex-col items-center gap-3 text-center">
              <p class="text-sm font-medium text-destructive">{{ props.error }}</p>
              <Button variant="outline" size="sm" @click="emit('retry')">Coba lagi</Button>
            </div>
          </TableCell>
        </TableRow>

        <TableRow v-else-if="props.roles.length === 0" class="hover:bg-transparent">
          <TableCell colspan="6" class="p-0">
            <EmptyState :title="emptyTitle" :description="emptyDescription" />
          </TableCell>
        </TableRow>

        <template v-else>
          <TableRow v-for="role in props.roles" :key="role.id">
            <TableCell class="px-4 py-3">
              <div class="flex items-center gap-3">
                <span
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"
                  aria-hidden="true"
                >
                  <ShieldCheck class="size-4" />
                </span>
                <div class="min-w-0">
                  <p class="truncate text-sm font-medium">{{ role.name }}</p>
                  <p class="truncate font-mono text-xs text-muted-foreground">{{ role.id }}</p>
                </div>
              </div>
            </TableCell>
            <TableCell class="max-w-[320px] px-4 py-3 text-sm text-muted-foreground">
              <p class="line-clamp-2">{{ role.description || "Tanpa deskripsi." }}</p>
            </TableCell>
            <TableCell class="px-4 py-3">
              <span class="nums text-sm font-medium">{{ role.userCount }}</span>
              <span class="ml-1 text-xs text-muted-foreground">akun</span>
            </TableCell>
            <TableCell class="px-4 py-3">
              <AppBadge :variant="role.isSystem ? 'secondary' : 'outline'">
                {{ role.isSystem ? "Bawaan" : "Kustom" }}
              </AppBadge>
            </TableCell>
            <TableCell class="px-4 py-3 text-sm text-muted-foreground">
              {{ formatDateOnly(role.createdAt) }}
            </TableCell>
            <TableCell class="px-4 py-3">
              <div class="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Ubah ${role.name}`"
                  title="Ubah"
                  @click="emit('edit', role)"
                >
                  <Pencil class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="text-muted-foreground hover:text-destructive"
                  :disabled="role.isSystem"
                  :aria-label="`Hapus ${role.name}`"
                  :title="role.isSystem ? 'Peran bawaan tidak bisa dihapus' : 'Hapus'"
                  @click="emit('delete', role)"
                >
                  <Trash class="size-4" aria-hidden="true" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>
  </div>
</template>
