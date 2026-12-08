<script setup lang="ts">
import type { PublicRole } from "@app/shared/browser";
import { Pencil, ShieldCheck, Trash } from "@lucide/vue";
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

const props = withDefaults(
  defineProps<{
    roles: PublicRole[];
    loading?: boolean;
    error?: string;
    skeletonRows?: number;
  }>(),
  { loading: false, skeletonRows: 3 },
);

const emit = defineEmits<{
  edit: [role: PublicRole];
  delete: [role: PublicRole];
  retry: [];
}>();
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card shadow-sm">
    <Table class="min-w-[760px]">
      <TableHeader class="bg-muted/50">
        <TableRow class="hover:bg-transparent">
          <TableHead class="h-11 px-4">Peran</TableHead>
          <TableHead class="h-11 px-4">Deskripsi</TableHead>
          <TableHead class="h-11 px-4">Pengguna</TableHead>
          <TableHead class="h-11 px-4">Tipe</TableHead>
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
            <TableCell class="px-4 py-3"><AppSkeleton class="ml-auto h-8 w-20" /></TableCell>
          </TableRow>
        </template>

        <TableRow v-else-if="props.error" class="hover:bg-transparent">
          <TableCell colspan="5" class="px-4 py-12">
            <div class="flex flex-col items-center gap-3 text-center">
              <p class="text-sm font-medium text-destructive">{{ props.error }}</p>
              <Button variant="outline" size="sm" @click="emit('retry')">Coba lagi</Button>
            </div>
          </TableCell>
        </TableRow>

        <TableRow v-else-if="props.roles.length === 0" class="hover:bg-transparent">
          <TableCell colspan="5" class="p-0">
            <EmptyState
              title="Belum ada peran"
              description="Tambahkan peran baru untuk mengelompokkan akses pengguna."
            />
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
