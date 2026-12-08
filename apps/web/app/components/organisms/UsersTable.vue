<script setup lang="ts">
import type { PublicUser } from "@app/shared/browser";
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
import SortableTableHead from "~/components/molecules/SortableTableHead.vue";
import StatusBadge from "~/components/molecules/StatusBadge.vue";
import UserIdentity from "~/components/molecules/UserIdentity.vue";
import { useRoles } from "~/composables/useRoles";
import { formatDateOnly, relativeTime } from "~/utils/format";

const { roleName } = useRoles();

const props = withDefaults(
  defineProps<{
    users: PublicUser[];
    loading?: boolean;
    error?: string;
    skeletonRows?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }>(),
  { loading: false, skeletonRows: 6, sortBy: "created_at", sortOrder: "desc" },
);

const emit = defineEmits<{
  edit: [user: PublicUser];
  delete: [user: PublicUser];
  retry: [];
  sort: [field: string, order: "asc" | "desc"];
}>();
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card shadow-sm">
    <Table class="min-w-[920px]">
      <TableHeader class="bg-muted/50">
        <TableRow class="hover:bg-transparent">
          <SortableTableHead
            field="name"
            label="Pengguna"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="role"
            label="Peran"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="status"
            label="Status"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="last_login_at"
            label="Login terakhir"
            :sort-by="props.sortBy"
            :sort-order="props.sortOrder"
            first-order="desc"
            class="h-11 px-4"
            @sort="(field, order) => emit('sort', field, order)"
          />
          <SortableTableHead
            field="created_at"
            label="Bergabung"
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
              <div class="flex items-center gap-3">
                <AppSkeleton class="size-10 rounded-full" />
                <div class="space-y-2">
                  <AppSkeleton class="h-3 w-36" />
                  <AppSkeleton class="h-3 w-48" />
                </div>
              </div>
            </TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-5 w-16 rounded-full" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-5 w-20 rounded-full" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-4 w-24" /></TableCell>
            <TableCell class="px-4 py-3"><AppSkeleton class="h-4 w-24" /></TableCell>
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

        <TableRow v-else-if="props.users.length === 0" class="hover:bg-transparent">
          <TableCell colspan="6" class="p-0">
            <EmptyState
              title="Tidak ada pengguna yang cocok"
              description="Ubah kata kunci atau filter status, atau tambahkan pengguna baru."
            >
              <template #action>
                <slot name="empty-action" />
              </template>
            </EmptyState>
          </TableCell>
        </TableRow>

        <template v-else>
          <TableRow v-for="user in props.users" :key="user.id">
            <TableCell class="px-4 py-3">
              <UserIdentity
                :name="user.name"
                :email="user.email"
                :color="user.avatarColor"
                size="md"
              />
            </TableCell>
            <TableCell class="px-4 py-3">
              <AppBadge v-if="user.role === 'superadmin'" variant="default">
                <ShieldCheck class="size-3" aria-hidden="true" />
                {{ roleName(user.role) }}
              </AppBadge>
              <span v-else class="text-sm text-muted-foreground">{{ roleName(user.role) }}</span>
            </TableCell>
            <TableCell class="px-4 py-3">
              <StatusBadge :status="user.status" />
            </TableCell>
            <TableCell
              class="px-4 py-3 text-sm text-muted-foreground"
              :title="user.lastLoginAt ?? undefined"
            >
              {{ relativeTime(user.lastLoginAt) }}
            </TableCell>
            <TableCell class="px-4 py-3 text-sm text-muted-foreground">
              {{ formatDateOnly(user.createdAt) }}
            </TableCell>
            <TableCell class="px-4 py-3">
              <div class="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Ubah ${user.name}`"
                  title="Ubah"
                  @click="emit('edit', user)"
                >
                  <Pencil class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="text-muted-foreground hover:text-destructive"
                  :aria-label="`Hapus ${user.name}`"
                  title="Hapus"
                  @click="emit('delete', user)"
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
