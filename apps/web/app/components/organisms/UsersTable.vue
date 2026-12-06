<script setup lang="ts">
import type { PublicUser } from "@app/shared/browser";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppSkeleton from "~/components/atoms/AppSkeleton.vue";
import EmptyState from "~/components/molecules/EmptyState.vue";
import StatusBadge from "~/components/molecules/StatusBadge.vue";
import UserIdentity from "~/components/molecules/UserIdentity.vue";
import { formatDateOnly, relativeTime } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    users: PublicUser[];
    loading?: boolean;
    error?: string;
    skeletonRows?: number;
  }>(),
  { loading: false, skeletonRows: 6 },
);

const emit = defineEmits<{
  edit: [user: PublicUser];
  delete: [user: PublicUser];
  retry: [];
}>();
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-border bg-card">
    <div class="scrollbar-slim overflow-x-auto">
      <table class="w-full min-w-[960px] border-collapse text-left">
        <thead>
          <tr class="border-b border-border bg-rail/80">
            <th
              scope="col"
              class="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Pengguna
            </th>
            <th
              scope="col"
              class="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Peran
            </th>
            <th
              scope="col"
              class="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Status
            </th>
            <th
              scope="col"
              class="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Login terakhir
            </th>
            <th
              scope="col"
              class="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Bergabung
            </th>
            <th
              scope="col"
              class="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-if="props.loading">
            <tr
              v-for="row in props.skeletonRows"
              :key="`skeleton-${row}`"
              class="border-b border-border/70 last:border-0"
            >
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <AppSkeleton class="size-10 rounded-full" />
                  <div class="space-y-2">
                    <AppSkeleton class="h-3 w-36" />
                    <AppSkeleton class="h-2.5 w-48" />
                  </div>
                </div>
              </td>
              <td class="px-4 py-4"><AppSkeleton class="h-5 w-16 rounded-full" /></td>
              <td class="px-4 py-4"><AppSkeleton class="h-5 w-20 rounded-full" /></td>
              <td class="px-4 py-4"><AppSkeleton class="h-3 w-24" /></td>
              <td class="px-4 py-4"><AppSkeleton class="h-3 w-24" /></td>
              <td class="px-5 py-4"><AppSkeleton class="ml-auto h-8 w-20 rounded-lg" /></td>
            </tr>
          </template>

          <tr v-else-if="props.error">
            <td colspan="6" class="px-5 py-12">
              <div class="flex flex-col items-center gap-3 text-center">
                <p class="text-sm font-semibold text-destructive">{{ props.error }}</p>
                <button
                  type="button"
                  class="focus-ring rounded-lg border border-border-strong bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-elevated"
                  @click="emit('retry')"
                >
                  Coba lagi
                </button>
              </div>
            </td>
          </tr>

          <tr v-else-if="props.users.length === 0">
            <td colspan="6">
              <EmptyState
                title="Tidak ada pengguna yang cocok"
                description="Ubah kata kunci atau filter status, atau tambahkan pengguna baru."
              >
                <template #action>
                  <slot name="empty-action" />
                </template>
              </EmptyState>
            </td>
          </tr>

          <template v-else>
            <tr
              v-for="user in props.users"
              :key="user.id"
              class="group border-b border-border/70 transition-colors last:border-0 hover:bg-white/[0.025]"
            >
              <td class="px-5 py-3.5">
                <UserIdentity
                  :name="user.name"
                  :email="user.email"
                  :color="user.avatarColor"
                  size="md"
                />
              </td>
              <td class="px-4 py-3.5">
                <AppBadge v-if="user.role === 'admin'" variant="default">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    class="size-3"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 3.5 19 6v5.2c0 4.3-2.9 7.7-7 9.3-4.1-1.6-7-5-7-9.3V6l7-2.5Z"
                      stroke-linejoin="round"
                    />
                  </svg>
                  Admin
                </AppBadge>
                <span v-else class="text-xs font-semibold text-muted-foreground">Anggota</span>
              </td>
              <td class="px-4 py-3.5">
                <StatusBadge :status="user.status" />
              </td>
              <td
                class="px-4 py-3.5 text-xs text-muted-foreground"
                :title="user.lastLoginAt ?? undefined"
              >
                {{ relativeTime(user.lastLoginAt) }}
              </td>
              <td class="px-4 py-3.5 text-xs text-muted-foreground">
                {{ formatDateOnly(user.createdAt) }}
              </td>
              <td class="px-5 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    class="focus-ring flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                    :aria-label="`Ubah ${user.name}`"
                    title="Ubah"
                    @click="emit('edit', user)"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"
                      class="size-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 20h4l10-10-4-4L4 16v4Z"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path d="m13.5 6.5 4 4" stroke-linecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="focus-ring flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    :aria-label="`Hapus ${user.name}`"
                    title="Hapus"
                    @click="emit('delete', user)"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"
                      class="size-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 7h16M9 7V5h6v2M6.5 7l.8 12.1A2 2 0 0 0 9.3 21h5.4a2 2 0 0 0 2-1.9L17.5 7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path d="M10 11v6M14 11v6" stroke-linecap="round" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
