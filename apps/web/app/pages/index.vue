<script setup lang="ts">
import { computed } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppSkeleton from "~/components/atoms/AppSkeleton.vue";
import ActivityChart from "~/components/molecules/ActivityChart.vue";
import StatusBadge from "~/components/molecules/StatusBadge.vue";
import UserIdentity from "~/components/molecules/UserIdentity.vue";
import { useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import type { DashboardResponse } from "~/types/dashboard";
import { formatDateOnly, relativeTime } from "~/utils/format";

definePageMeta({ title: "Dashboard" });
useHead({ title: "Dashboard" });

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

const rangeLabel = computed(() => {
  const points = dashboard.value?.activitySeries ?? [];
  const first = points[0]?.key;
  const last = points[points.length - 1]?.key;
  if (!first || !last) return "Tujuh hari terakhir";
  return `${formatDateOnly(first)} - ${formatDateOnly(last)}`;
});

type StatusRow = {
  key: string;
  label: string;
  hint: string;
  value: number;
  tone: string;
};

const statusRows = computed<StatusRow[]>(() => {
  const stats = dashboard.value?.stats;
  if (!stats) return [];

  const share = (value: number): string => {
    if (stats.totalUsers === 0) return "Belum ada akun";
    return `${Math.round((value / stats.totalUsers) * 100)}% dari total`;
  };

  return [
    {
      key: "active",
      label: "Aktif",
      hint: share(stats.activeUsers),
      value: stats.activeUsers,
      tone: "border-primary/25 bg-primary/[0.07] text-primary",
    },
    {
      key: "invited",
      label: "Diundang",
      hint: share(stats.invitedUsers),
      value: stats.invitedUsers,
      tone: "border-warning/25 bg-warning/[0.07] text-warning",
    },
    {
      key: "suspended",
      label: "Ditangguhkan",
      hint: share(stats.suspendedUsers),
      value: stats.suspendedUsers,
      tone: "border-destructive/25 bg-destructive/[0.07] text-destructive",
    },
    {
      key: "admins",
      label: "Admin",
      hint: stats.admins > 0 ? "Memegang akses penuh" : "Belum ada admin",
      value: stats.admins,
      tone: "border-info/25 bg-info/[0.07] text-info",
    },
  ];
});

const queueRows = computed(() => {
  const stats = queue.value;
  return [
    { label: "Menunggu", value: stats?.pending ?? 0, tone: "text-warning" },
    { label: "Sedang jalan", value: stats?.running ?? 0, tone: "text-info" },
    { label: "Selesai", value: stats?.done ?? 0, tone: "text-primary" },
    {
      label: "Gagal",
      value: stats?.failed ?? 0,
      tone: stats && stats.failed > 0 ? "text-destructive" : "text-muted-foreground",
    },
  ];
});

function refreshDashboard(): void {
  void refresh();
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span
        class="inline-flex min-h-10 items-center gap-2.5 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-muted-foreground"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-4"
          aria-hidden="true"
        >
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M8 3v4M16 3v4M3.5 9.5h17" stroke-linecap="round" />
        </svg>
        {{ rangeLabel }}
      </span>

      <div class="flex flex-wrap items-center gap-2">
        <AppButton variant="outline" :loading="pending" @click="refreshDashboard">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="size-4"
            aria-hidden="true"
          >
            <path d="M20 11a8 8 0 1 0-2.3 4.2M20 5v6h-6" stroke-linecap="round" />
          </svg>
          Muat ulang
        </AppButton>
        <NuxtLink
          v-if="isAdmin"
          to="/settings/users"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-elevated"
        >
          Kelola pengguna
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
        </NuxtLink>
      </div>
    </div>

    <div
      v-if="errorMessage && dashboard"
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm font-medium text-destructive">{{ errorMessage }}</p>
      <AppButton variant="outline" size="sm" @click="refreshDashboard">Coba lagi</AppButton>
    </div>

    <template v-if="dashboard">
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <section class="rounded-2xl border border-border bg-card p-5">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-[15px] font-bold text-foreground">Aktivitas workspace</h2>
              <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
                Login dan perubahan pengguna dalam tujuh hari terakhir.
              </p>
            </div>
          </div>

          <div class="mt-5">
            <ActivityChart :points="dashboard.activitySeries" />
          </div>
        </section>

        <section class="flex flex-col rounded-2xl border border-border bg-card p-5">
          <div>
            <h2 class="text-[15px] font-bold text-foreground">Pengguna per status</h2>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
              Komposisi akun workspace saat ini.
            </p>
          </div>

          <ul class="mt-5 space-y-2.5">
            <li
              v-for="row in statusRows"
              :key="row.key"
              class="flex items-center gap-3 rounded-xl border px-4 py-3"
              :class="row.tone"
            >
              <span class="size-2 shrink-0 rounded-full bg-current" aria-hidden="true" />
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-foreground">{{ row.label }}</p>
                <p class="mt-0.5 truncate text-[11px] text-muted-foreground">{{ row.hint }}</p>
              </div>
              <span class="nums text-xl font-bold text-foreground">{{ row.value }}</span>
            </li>
          </ul>

          <div
            class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs"
          >
            <span class="text-muted-foreground">Total {{ dashboard.stats.totalUsers }} akun</span>
            <NuxtLink
              v-if="isAdmin"
              to="/settings/users"
              class="focus-ring inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              Kelola
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="size-3.5"
                aria-hidden="true"
              >
                <path d="M8 16 16 8M9 8h7v7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
          </div>
        </section>
      </div>

      <section
        class="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-border bg-card px-5 py-4"
      >
        <div class="flex items-center gap-2.5">
          <span class="size-2 rounded-full bg-primary" aria-hidden="true" />
          <p class="text-xs font-bold text-foreground">Antrean job</p>
          <AppBadge :variant="queue && queue.failed > 0 ? 'warning' : 'success'" dot>
            {{ queue && queue.failed > 0 ? "Perlu perhatian" : "Sehat" }}
          </AppBadge>
        </div>

        <dl class="flex flex-wrap items-center gap-x-7 gap-y-2">
          <div v-for="row in queueRows" :key="row.label" class="flex items-center gap-2">
            <dt class="text-[11px] text-muted-foreground">{{ row.label }}</dt>
            <dd class="nums text-sm font-bold" :class="row.tone">{{ row.value }}</dd>
          </div>
        </dl>

        <p class="ml-auto text-[11px] text-muted-foreground">
          <template v-if="queue?.oldestPendingAt">
            Tertua menunggu {{ relativeTime(queue.oldestPendingAt) }}.
          </template>
          <template v-else>Tidak ada job menunggu.</template>
        </p>
      </section>

      <section class="overflow-hidden rounded-2xl border border-border bg-card">
        <header class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div class="flex items-center gap-2.5">
            <h2 class="text-[15px] font-bold text-foreground">Pengguna terbaru</h2>
            <AppBadge variant="muted">{{ dashboard.recentUsers.length }} akun</AppBadge>
          </div>
          <NuxtLink
            v-if="isAdmin"
            to="/settings/users"
            class="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
          >
            Lihat semua
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              class="size-3.5"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </NuxtLink>
        </header>

        <div class="scrollbar-slim overflow-x-auto">
          <table class="w-full min-w-[840px] border-collapse text-left">
            <thead>
              <tr class="border-y border-border bg-rail/70">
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
                  Bergabung
                </th>
                <th
                  scope="col"
                  class="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
                >
                  Login terakhir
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
              <tr v-if="dashboard.recentUsers.length === 0">
                <td colspan="6" class="px-5 py-12 text-center">
                  <p class="text-sm font-semibold text-foreground">Belum ada pengguna</p>
                  <p class="mt-1 text-xs text-muted-foreground">
                    Jalankan seeder untuk membuat akun admin pertama.
                  </p>
                </td>
              </tr>
              <tr
                v-for="user in dashboard.recentUsers"
                :key="user.id"
                class="border-b border-border/70 transition-colors last:border-0 hover:bg-white/[0.025]"
              >
                <td class="px-5 py-3.5">
                  <UserIdentity
                    :name="user.name"
                    :email="user.email"
                    :color="user.avatarColor"
                    size="sm"
                  />
                </td>
                <td class="px-4 py-3.5">
                  <span
                    class="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold ring-1 ring-inset"
                    :class="
                      user.role === 'admin'
                        ? 'bg-primary/10 text-primary ring-primary/25'
                        : 'bg-muted text-muted-foreground ring-border-strong'
                    "
                  >
                    {{ user.role === "admin" ? "Admin" : "Anggota" }}
                  </span>
                </td>
                <td class="px-4 py-3.5">
                  <StatusBadge :status="user.status" />
                </td>
                <td class="nums px-4 py-3.5 text-xs text-muted-foreground">
                  {{ formatDateOnly(user.createdAt) }}
                </td>
                <td class="px-4 py-3.5 text-xs text-muted-foreground">
                  {{ user.lastLoginAt ? relativeTime(user.lastLoginAt) : "Belum pernah" }}
                </td>
                <td class="px-5 py-3.5 text-right">
                  <NuxtLink
                    :to="{ path: '/settings/users', query: { q: user.email } }"
                    class="focus-ring inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
                    :aria-label="`Lihat ${user.name} di halaman pengguna`"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      class="size-4"
                      aria-hidden="true"
                    >
                      <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <template v-else-if="pending">
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <AppSkeleton class="h-[392px] rounded-2xl" />
        <AppSkeleton class="h-[392px] rounded-2xl" />
      </div>
      <AppSkeleton class="h-[78px] rounded-2xl" />
      <AppSkeleton class="h-[330px] rounded-2xl" />
    </template>

    <div
      v-else
      class="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center"
      role="alert"
    >
      <span
        class="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/20"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-6"
        >
          <path d="M12 8v5M12 16.5v.5" stroke-linecap="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      </span>
      <p class="mt-4 text-sm font-semibold text-foreground">Dashboard tidak dapat dimuat</p>
      <p class="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
        Periksa koneksi ke API lalu coba lagi. Sesi Anda tidak terhapus.
      </p>
      <AppButton variant="outline" size="sm" class="mt-5" @click="refreshDashboard">
        Coba lagi
      </AppButton>
    </div>

    <p class="text-[11px] text-muted-foreground">
      Masuk sebagai {{ firstName }}.
      <a
        :href="config.public.apiDocsUrl"
        target="_blank"
        rel="noreferrer"
        class="focus-ring rounded font-semibold text-primary hover:underline"
      >
        Buka referensi API
      </a>
    </p>
  </div>
</template>
