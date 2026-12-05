<script setup lang="ts">
import { computed } from "vue";
import type { PublicUser } from "@app/shared/browser";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppSkeleton from "~/components/atoms/AppSkeleton.vue";
import ActivityFeed from "~/components/organisms/ActivityFeed.vue";
import StatsGrid from "~/components/organisms/StatsGrid.vue";
import PanelCard from "~/components/molecules/PanelCard.vue";
import StatusBadge from "~/components/molecules/StatusBadge.vue";
import UserIdentity from "~/components/molecules/UserIdentity.vue";
import { useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { relativeTime } from "~/utils/format";

definePageMeta({ title: "Dashboard" });
useHead({ title: "Dashboard" });

type AuditEntry = {
  id: string;
  action: string;
  target_id: string;
  created_at: string;
  metadata_parsed?: unknown;
};

type QueueStats = {
  pending: number;
  running: number;
  done: number;
  failed: number;
  total: number;
  oldestPendingAt: string | null;
};

type DashboardData = {
  stats: {
    totalUsers: number;
    activeUsers: number;
    invitedUsers: number;
    suspendedUsers: number;
    admins: number;
  };
  recentUsers: PublicUser[];
  activity: AuditEntry[];
  queue: QueueStats;
};

type DashboardResponse = { data: DashboardData };

const auth = useAuth();
const config = useRuntimeConfig();
const { fetchApi } = useApi();

const { data, pending, error, refresh } = await useAsyncData<DashboardResponse>("dashboard", () =>
  fetchApi<DashboardResponse>("/api/dashboard"),
);

const dashboard = computed(() => data.value?.data);
const firstName = computed(() => auth.user.value?.name.split(" ")[0] ?? "Admin");
const isAdmin = computed(() => auth.user.value?.role === "admin");
const errorMessage = computed(() =>
  error.value ? "Dashboard gagal dimuat. Periksa koneksi ke API lalu coba lagi." : "",
);

const queue = computed(() => dashboard.value?.queue);

function refreshDashboard(): void {
  void refresh();
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Ringkasan</p>
        <h2 class="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
          Halo, {{ firstName }}
        </h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Kondisi pengguna, aktivitas, dan antrean job hari ini.
        </p>
      </div>
      <AppButton variant="outline" size="sm" :loading="pending" @click="refreshDashboard">
        Muat ulang
      </AppButton>
    </div>

    <div
      v-if="errorMessage"
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3"
      role="alert"
    >
      <p class="text-sm font-medium text-rose-700">{{ errorMessage }}</p>
      <AppButton variant="outline" size="sm" @click="refreshDashboard">Coba lagi</AppButton>
    </div>

    <template v-if="!dashboard">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AppSkeleton v-for="item in 4" :key="item" class="h-[132px] rounded-xl" />
      </div>
      <div class="grid gap-4 lg:grid-cols-3">
        <AppSkeleton class="h-[360px] rounded-xl lg:col-span-2" />
        <AppSkeleton class="h-[360px] rounded-xl" />
      </div>
    </template>

    <template v-else>
      <StatsGrid :stats="dashboard.stats" />

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <PanelCard title="Pengguna terbaru" description="Lima akun yang paling baru dibuat.">
            <template #actions>
              <NuxtLink
                v-if="isAdmin"
                to="/settings/users"
                class="focus-ring rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-accent"
              >
                Kelola pengguna
              </NuxtLink>
            </template>

            <ul v-if="dashboard.recentUsers.length > 0" class="divide-y divide-border">
              <li
                v-for="user in dashboard.recentUsers"
                :key="user.id"
                class="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <UserIdentity
                  :name="user.name"
                  :email="user.email"
                  :color="user.avatarColor"
                  size="sm"
                />
                <div class="flex items-center gap-3">
                  <StatusBadge :status="user.status" />
                  <span class="hidden w-24 text-right text-[11px] text-muted-foreground sm:block">
                    {{ relativeTime(user.createdAt) }}
                  </span>
                </div>
              </li>
            </ul>
            <p v-else class="py-6 text-center text-sm text-muted-foreground">
              Belum ada pengguna. Jalankan seeder untuk membuat akun admin.
            </p>
          </PanelCard>
        </div>

        <PanelCard title="Antrean job" description="Status worker dan scheduler.">
          <template #actions>
            <AppBadge :variant="queue && queue.failed > 0 ? 'warning' : 'success'" dot>
              {{ queue && queue.failed > 0 ? "Perlu perhatian" : "Sehat" }}
            </AppBadge>
          </template>

          <dl class="space-y-3">
            <div class="flex items-center justify-between gap-3">
              <dt class="text-xs font-medium text-muted-foreground">Menunggu</dt>
              <dd class="text-sm font-bold text-foreground">{{ queue?.pending ?? 0 }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-xs font-medium text-muted-foreground">Sedang jalan</dt>
              <dd class="text-sm font-bold text-foreground">{{ queue?.running ?? 0 }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-xs font-medium text-muted-foreground">Gagal</dt>
              <dd
                class="text-sm font-bold"
                :class="queue && queue.failed > 0 ? 'text-destructive' : 'text-foreground'"
              >
                {{ queue?.failed ?? 0 }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-border pt-3">
              <dt class="text-xs font-medium text-muted-foreground">Total job</dt>
              <dd class="text-sm font-bold text-foreground">{{ queue?.total ?? 0 }}</dd>
            </div>
          </dl>

          <p
            class="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground"
          >
            <template v-if="queue?.oldestPendingAt">
              Job tertua menunggu {{ relativeTime(queue.oldestPendingAt) }}.
            </template>
            <template v-else> Tidak ada job yang menunggu diproses. </template>
          </p>

          <NuxtLink
            :to="config.public.apiDocsUrl"
            target="_blank"
            class="focus-ring mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Buka API reference
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="size-3"
              aria-hidden="true"
            >
              <path d="M8 16 16 8M9 8h7v7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </NuxtLink>
        </PanelCard>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <ActivityFeed :entries="dashboard.activity" />
        </div>

        <PanelCard title="Pintasan" description="Langkah yang sering dipakai.">
          <div class="space-y-2">
            <NuxtLink
              v-if="isAdmin"
              to="/settings/users"
              class="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Manajemen pengguna
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="size-4 text-muted-foreground"
                aria-hidden="true"
              >
                <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
            <a
              :href="config.public.apiDocsUrl"
              target="_blank"
              rel="noreferrer"
              class="focus-ring flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Dokumentasi API
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="size-4 text-muted-foreground"
                aria-hidden="true"
              >
                <path d="M8 16 16 8M9 8h7v7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
          </div>
          <p class="mt-4 text-[11px] leading-relaxed text-muted-foreground">
            <template v-if="isAdmin">
              Tambah pengguna lewat flyout, dan konfirmasi setiap penghapusan lewat modal.
            </template>
            <template v-else>
              Hanya admin yang bisa mengubah pengguna. Hubungi admin workspace untuk perubahan
              akses.
            </template>
          </p>
        </PanelCard>
      </div>
    </template>
  </div>
</template>
