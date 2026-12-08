<script setup lang="ts">
import { computed } from "vue";
import MetricCard from "~/components/molecules/MetricCard.vue";

type Stats = {
  totalUsers: number;
  activeUsers: number;
  invitedUsers: number;
  suspendedUsers: number;
  superadmins: number;
};

const props = defineProps<{ stats: Stats }>();

const activeShare = computed(() => {
  if (props.stats.totalUsers === 0) return "0%";
  return `${Math.round((props.stats.activeUsers / props.stats.totalUsers) * 100)}% dari total`;
});

const invitedShare = computed(() => {
  if (props.stats.totalUsers === 0) return "Menunggu konfirmasi";
  return `${Math.round((props.stats.invitedUsers / props.stats.totalUsers) * 100)}% dari total`;
});
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <MetricCard
      label="Total pengguna"
      :value="props.stats.totalUsers"
      :hint="`${props.stats.superadmins} superadmin aktif`"
      tone="indigo"
    >
      <template #icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-5"
          aria-hidden="true"
        >
          <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" stroke-linecap="round" />
          <circle cx="9.5" cy="6.5" r="3.5" />
          <path d="M17 11a3 3 0 1 0 0-6M21 19v-1a4 4 0 0 0-3-3.9" stroke-linecap="round" />
        </svg>
      </template>
    </MetricCard>

    <MetricCard label="Aktif" :value="props.stats.activeUsers" :hint="activeShare" tone="emerald">
      <template #icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.5 12 2.5 2.5 4.5-5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </template>
    </MetricCard>

    <MetricCard
      label="Diundang"
      :value="props.stats.invitedUsers"
      :hint="invitedShare"
      tone="amber"
    >
      <template #icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-5"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </template>
    </MetricCard>

    <MetricCard
      label="Ditangguhkan"
      :value="props.stats.suspendedUsers"
      hint="Akses login dinonaktifkan"
      tone="rose"
    >
      <template #icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="size-5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 9.5h6M9 14.5h6" stroke-linecap="round" />
        </svg>
      </template>
    </MetricCard>
  </div>
</template>
