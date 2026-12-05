<script setup lang="ts">
import ActivityItem from "~/components/molecules/ActivityItem.vue";
import EmptyState from "~/components/molecules/EmptyState.vue";
import PanelCard from "~/components/molecules/PanelCard.vue";

type AuditEntry = {
  id: string;
  action: string;
  target_id: string;
  created_at: string;
  metadata_parsed?: unknown;
};

const props = defineProps<{ entries: AuditEntry[] }>();
</script>

<template>
  <PanelCard
    title="Aktivitas terbaru"
    description="Jejak audit dari tindakan terakhir di workspace."
  >
    <EmptyState
      v-if="props.entries.length === 0"
      title="Belum ada aktivitas"
      description="Aktivitas login dan perubahan pengguna akan muncul di sini."
    />
    <ul v-else class="space-y-4">
      <ActivityItem v-for="entry in props.entries" :key="entry.id" :entry="entry" />
    </ul>
  </PanelCard>
</template>
