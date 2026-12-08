<script setup lang="ts">
import { ArrowUpRight, CalendarDays, ChevronRight, RefreshCw, ShieldCheck } from "@lucide/vue";
import { computed } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppSkeleton from "~/components/atoms/AppSkeleton.vue";
import { Button } from "~/components/atoms/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/atoms/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/atoms/ui/table";
import ActivityChart from "~/components/molecules/ActivityChart.vue";
import StatusBadge from "~/components/molecules/StatusBadge.vue";
import UserIdentity from "~/components/molecules/UserIdentity.vue";
import { useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { useRoles } from "~/composables/useRoles";
import type { DashboardResponse } from "~/types/dashboard";
import { formatDateOnly, relativeTime } from "~/utils/format";

definePageMeta({ title: "Dashboard" });
useHead({ title: "Dashboard" });

const auth = useAuth();
const config = useRuntimeConfig();
const { fetchApi } = useApi();
const { roleName } = useRoles();

const { data, pending, error, refresh } = await useAsyncData<DashboardResponse>("dashboard", () =>
  fetchApi<DashboardResponse>("/api/dashboard"),
);

const dashboard = computed(() => data.value?.data);
const firstName = computed(() => auth.user.value?.name.split(" ")[0] ?? "Admin");
const isSuperadmin = computed(() => auth.user.value?.role === "superadmin");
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
  dot: string;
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
      dot: "bg-emerald-500",
    },
    {
      key: "invited",
      label: "Diundang",
      hint: share(stats.invitedUsers),
      value: stats.invitedUsers,
      dot: "bg-amber-500",
    },
    {
      key: "suspended",
      label: "Ditangguhkan",
      hint: share(stats.suspendedUsers),
      value: stats.suspendedUsers,
      dot: "bg-rose-500",
    },
    {
      key: "superadmins",
      label: "Superadmin",
      hint: stats.superadmins > 0 ? "Memegang akses penuh" : "Belum ada superadmin",
      value: stats.superadmins,
      dot: "bg-blue-500",
    },
  ];
});

const queueRows = computed(() => {
  const stats = queue.value;
  return [
    { label: "Menunggu", value: stats?.pending ?? 0, tone: "text-amber-600" },
    { label: "Sedang jalan", value: stats?.running ?? 0, tone: "text-blue-600" },
    { label: "Selesai", value: stats?.done ?? 0, tone: "text-emerald-600" },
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
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        class="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground"
      >
        <CalendarDays class="size-4" aria-hidden="true" />
        {{ rangeLabel }}
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <AppButton variant="outline" :loading="pending" @click="refreshDashboard">
          <RefreshCw class="size-4" aria-hidden="true" />
          Muat ulang
        </AppButton>
        <Button v-if="isSuperadmin" as-child>
          <NuxtLink to="/settings/users">
            Kelola pengguna
            <ArrowUpRight class="size-4" aria-hidden="true" />
          </NuxtLink>
        </Button>
      </div>
    </div>

    <div
      v-if="errorMessage && dashboard"
      class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3"
      role="alert"
    >
      <p class="text-sm text-destructive">{{ errorMessage }}</p>
      <AppButton variant="outline" size="sm" @click="refreshDashboard">Coba lagi</AppButton>
    </div>

    <template v-if="dashboard">
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader class="pb-2">
            <CardTitle class="text-base">Aktivitas workspace</CardTitle>
            <CardDescription>
              Login dan perubahan pengguna dalam tujuh hari terakhir.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityChart :points="dashboard.activitySeries" />
          </CardContent>
        </Card>

        <Card class="flex flex-col">
          <CardHeader class="pb-2">
            <CardTitle class="text-base">Pengguna per status</CardTitle>
            <CardDescription>Komposisi akun workspace saat ini.</CardDescription>
          </CardHeader>
          <CardContent class="flex-1">
            <ul class="space-y-2">
              <li
                v-for="row in statusRows"
                :key="row.key"
                class="flex items-center gap-3 rounded-lg border p-3"
              >
                <span class="size-2.5 shrink-0 rounded-full" :class="row.dot" aria-hidden="true" />
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium">{{ row.label }}</p>
                  <p class="truncate text-xs text-muted-foreground">{{ row.hint }}</p>
                </div>
                <span class="nums text-xl font-semibold">{{ row.value }}</span>
              </li>
            </ul>
          </CardContent>
          <div class="flex items-center justify-between border-t px-5 py-3 text-sm">
            <span class="text-muted-foreground">Total {{ dashboard.stats.totalUsers }} akun</span>
            <NuxtLink
              v-if="isSuperadmin"
              to="/settings/users"
              class="focus-ring inline-flex items-center gap-1 rounded font-medium text-foreground hover:underline"
            >
              Kelola
              <ChevronRight class="size-3.5" aria-hidden="true" />
            </NuxtLink>
          </div>
        </Card>
      </div>

      <Card>
        <CardContent class="flex flex-wrap items-center gap-x-8 gap-y-3 p-4">
          <div class="flex items-center gap-2.5">
            <span class="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <p class="text-sm font-medium">Antrean job</p>
            <AppBadge :variant="queue && queue.failed > 0 ? 'warning' : 'success'" dot>
              {{ queue && queue.failed > 0 ? "Perlu perhatian" : "Sehat" }}
            </AppBadge>
          </div>

          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div v-for="row in queueRows" :key="row.label" class="flex items-center gap-2">
              <dt class="text-xs text-muted-foreground">{{ row.label }}</dt>
              <dd class="nums text-sm font-semibold" :class="row.tone">{{ row.value }}</dd>
            </div>
          </dl>

          <p class="ml-auto text-xs text-muted-foreground">
            <template v-if="queue?.oldestPendingAt">
              Tertua menunggu {{ relativeTime(queue.oldestPendingAt) }}.
            </template>
            <template v-else>Tidak ada job menunggu.</template>
          </p>
        </CardContent>
      </Card>

      <Card class="overflow-hidden">
        <CardHeader class="flex-row items-center justify-between space-y-0 border-b p-5">
          <div class="flex items-center gap-2">
            <CardTitle class="text-base">Pengguna terbaru</CardTitle>
            <AppBadge variant="secondary">{{ dashboard.recentUsers.length }} akun</AppBadge>
          </div>
          <NuxtLink
            v-if="isSuperadmin"
            to="/settings/users"
            class="focus-ring inline-flex items-center gap-1 rounded text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Lihat semua
            <ChevronRight class="size-4" aria-hidden="true" />
          </NuxtLink>
        </CardHeader>

        <Table class="min-w-[840px]">
          <TableHeader class="bg-muted/50">
            <TableRow class="hover:bg-transparent">
              <TableHead class="h-10 px-4">Pengguna</TableHead>
              <TableHead class="h-10 px-4">Peran</TableHead>
              <TableHead class="h-10 px-4">Status</TableHead>
              <TableHead class="h-10 px-4">Bergabung</TableHead>
              <TableHead class="h-10 px-4">Login terakhir</TableHead>
              <TableHead class="h-10 px-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="dashboard.recentUsers.length === 0" class="hover:bg-transparent">
              <TableCell colspan="6" class="px-4 py-12 text-center">
                <p class="text-sm font-medium">Belum ada pengguna</p>
                <p class="mt-1 text-sm text-muted-foreground">
                  Jalankan seeder untuk membuat akun superadmin pertama.
                </p>
              </TableCell>
            </TableRow>
            <TableRow v-for="user in dashboard.recentUsers" :key="user.id">
              <TableCell class="px-4 py-3">
                <UserIdentity
                  :name="user.name"
                  :email="user.email"
                  :color="user.avatarColor"
                  size="sm"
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
              <TableCell class="px-4 py-3 text-sm text-muted-foreground">
                {{ formatDateOnly(user.createdAt) }}
              </TableCell>
              <TableCell class="px-4 py-3 text-sm text-muted-foreground">
                {{ user.lastLoginAt ? relativeTime(user.lastLoginAt) : "Belum pernah" }}
              </TableCell>
              <TableCell class="px-4 py-3 text-right">
                <Button
                  as-child
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Lihat ${user.name} di halaman pengguna`"
                >
                  <NuxtLink :to="{ path: '/settings/users', query: { q: user.email } }">
                    <ChevronRight class="size-4" aria-hidden="true" />
                  </NuxtLink>
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </template>

    <template v-else-if="pending">
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <AppSkeleton class="h-[392px] rounded-xl" />
        <AppSkeleton class="h-[392px] rounded-xl" />
      </div>
      <AppSkeleton class="h-[78px] rounded-xl" />
      <AppSkeleton class="h-[330px] rounded-xl" />
    </template>

    <Card v-else>
      <CardContent
        class="flex flex-col items-center justify-center px-6 py-12 text-center"
        role="alert"
      >
        <span
          class="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            class="size-5"
          >
            <path d="M12 8v5M12 16.5v.5" stroke-linecap="round" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </span>
        <p class="mt-4 text-sm font-medium">Dashboard tidak dapat dimuat</p>
        <p class="mt-1 max-w-sm text-sm text-muted-foreground">
          Periksa koneksi ke API lalu coba lagi. Sesi Anda tidak terhapus.
        </p>
        <AppButton variant="outline" size="sm" class="mt-5" @click="refreshDashboard">
          Coba lagi
        </AppButton>
      </CardContent>
    </Card>

    <p class="text-xs text-muted-foreground">
      Masuk sebagai {{ firstName }}.
      <a
        :href="config.public.apiDocsUrl"
        target="_blank"
        rel="noreferrer"
        class="focus-ring rounded font-medium text-foreground hover:underline"
      >
        Buka referensi API
      </a>
    </p>
  </div>
</template>
