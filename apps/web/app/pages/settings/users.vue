<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { PublicUser, UserRole, UserStatus } from "@app/shared/browser";
import AppButton from "~/components/atoms/AppButton.vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import ConfirmDialog from "~/components/molecules/ConfirmDialog.vue";
import PaginationControls from "~/components/molecules/PaginationControls.vue";
import SearchField from "~/components/molecules/SearchField.vue";
import UserFormSheet from "~/components/organisms/UserFormSheet.vue";
import UsersTable from "~/components/organisms/UsersTable.vue";
import { apiErrorMessage, useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { useToast } from "~/composables/useToast";

definePageMeta({ title: "Pengguna", requiresAdmin: true });
useHead({ title: "Pengguna" });

type StatusFilter = "all" | UserStatus;

type UserFormPayload = {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
};

type UsersResponse = {
  data: PublicUser[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    counts: { all: number; active: number; invited: number; suspended: number };
  };
};

const api = useApi();
const toast = useToast();
const auth = useAuth();
const route = useRoute();

const initialQuery = typeof route.query.q === "string" ? route.query.q : "";
const requestedStatus = typeof route.query.status === "string" ? route.query.status : "all";
const initialStatus: StatusFilter = ["active", "invited", "suspended"].includes(requestedStatus)
  ? (requestedStatus as StatusFilter)
  : "all";

const search = ref(initialQuery);
const query = ref(initialQuery);
const status = ref<StatusFilter>(initialStatus);
const page = ref(1);
const limit = ref(10);

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

watch(search, (value) => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    query.value = value.trim();
    page.value = 1;
  }, 300);
});

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer);
});

const { data, pending, error, refresh } = await useAsyncData<UsersResponse>(
  "users",
  () => {
    const params = new URLSearchParams({
      q: query.value,
      status: status.value,
      page: String(page.value),
      limit: String(limit.value),
    });
    return api.fetchApi<UsersResponse>(`/api/users?${params.toString()}`);
  },
  { watch: [query, status, page, limit] },
);

const counts = computed(
  () => data.value?.meta.counts ?? { all: 0, active: 0, invited: 0, suspended: 0 },
);

const filters = computed<Array<{ value: StatusFilter; label: string; count: number }>>(() => [
  { value: "all", label: "Semua", count: counts.value.all },
  { value: "active", label: "Aktif", count: counts.value.active },
  { value: "invited", label: "Diundang", count: counts.value.invited },
  { value: "suspended", label: "Ditangguhkan", count: counts.value.suspended },
]);

const listError = computed(() => (error.value ? apiErrorMessage(error.value) : undefined));

const initialLoading = computed(() => pending.value && !data.value);

function selectStatus(value: StatusFilter): void {
  if (status.value === value) return;
  status.value = value;
  page.value = 1;
}

function changePage(value: number): void {
  page.value = Math.max(1, value);
}

const formOpen = ref(false);
const editingUser = ref<PublicUser | null>(null);
const submitting = ref(false);
const formError = ref("");

function openCreate(): void {
  editingUser.value = null;
  formError.value = "";
  formOpen.value = true;
}

function openEdit(user: PublicUser): void {
  editingUser.value = user;
  formError.value = "";
  formOpen.value = true;
}

function closeForm(): void {
  if (submitting.value) return;
  formOpen.value = false;
}

async function submitForm(payload: UserFormPayload): Promise<void> {
  submitting.value = true;
  formError.value = "";

  try {
    if (editingUser.value) {
      await api.fetchApi<{ data: PublicUser }>(`/api/users/${editingUser.value.id}`, {
        method: "PATCH",
        body: payload,
      });
      toast.success("Pengguna diperbarui", `${payload.name} berhasil disimpan.`);
    } else {
      await api.fetchApi<{ data: PublicUser }>("/api/users", {
        method: "POST",
        body: payload,
      });
      toast.success(
        "Pengguna ditambahkan",
        `${payload.name} bisa login dengan password yang dibuat.`,
      );
    }

    formOpen.value = false;
    await refresh();
  } catch (cause) {
    formError.value = apiErrorMessage(cause);
  } finally {
    submitting.value = false;
  }
}

const deletingUser = ref<PublicUser | null>(null);
const deleting = ref(false);

function askDelete(user: PublicUser): void {
  if (user.id === auth.user.value?.id) {
    toast.error("Tidak bisa menghapus akun sendiri", "Minta admin lain untuk menghapus akun Anda.");
    return;
  }
  deletingUser.value = user;
}

function closeDelete(): void {
  if (deleting.value) return;
  deletingUser.value = null;
}

async function confirmDelete(): Promise<void> {
  const target = deletingUser.value;
  if (!target) return;

  deleting.value = true;
  try {
    await api.fetchApi(`/api/users/${target.id}`, { method: "DELETE" });
    toast.success("Pengguna dihapus", `${target.name} sudah tidak punya akses.`);
    deletingUser.value = null;

    if ((data.value?.data.length ?? 0) === 1 && page.value > 1) {
      page.value -= 1;
    }
    await refresh();
  } catch (cause) {
    toast.error("Gagal menghapus pengguna", apiErrorMessage(cause));
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-xs font-semibold text-muted-foreground">Pengaturan / Pengguna</p>
          <AppBadge variant="muted">{{ counts.all }} akun</AppBadge>
        </div>
        <p class="mt-1.5 text-sm text-muted-foreground">
          Kelola peran, status, dan akses login anggota workspace.
        </p>
      </div>
      <AppButton @click="openCreate">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="size-4"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" stroke-linecap="round" />
        </svg>
        Tambah pengguna
      </AppButton>
    </div>

    <div class="rounded-2xl border border-border bg-card p-3">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="w-full max-w-sm">
          <SearchField v-model="search" placeholder="Cari nama atau email…" />
        </div>
        <div
          class="scrollbar-slim -mx-1 flex gap-1 overflow-x-auto px-1"
          role="group"
          aria-label="Filter status"
        >
          <button
            v-for="filter in filters"
            :key="filter.value"
            type="button"
            :aria-pressed="status === filter.value"
            class="focus-ring flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors"
            :class="
              status === filter.value
                ? 'bg-accent text-accent-foreground ring-1 ring-inset ring-primary/20'
                : 'text-muted-foreground hover:bg-elevated hover:text-foreground'
            "
            @click="selectStatus(filter.value)"
          >
            {{ filter.label }}
            <span
              class="nums rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              :class="
                status === filter.value
                  ? 'bg-primary/10 text-primary'
                  : 'bg-muted text-muted-foreground'
              "
            >
              {{ filter.count }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <UsersTable
      :users="data?.data ?? []"
      :loading="initialLoading"
      :error="listError"
      @edit="openEdit"
      @delete="askDelete"
      @retry="refresh"
    >
      <template #empty-action>
        <AppButton size="sm" @click="openCreate">Tambah pengguna</AppButton>
      </template>
    </UsersTable>

    <PaginationControls
      v-if="data"
      :page="data.meta.page"
      :total-pages="data.meta.totalPages"
      :total="data.meta.total"
      :limit="data.meta.limit"
      @update:page="changePage"
    />

    <UserFormSheet
      :open="formOpen"
      :user="editingUser"
      :submitting="submitting"
      :server-error="formError"
      @close="closeForm"
      @submit="submitForm"
    />

    <ConfirmDialog
      :open="Boolean(deletingUser)"
      title="Hapus pengguna?"
      :description="
        deletingUser
          ? `${deletingUser.name} (${deletingUser.email}) akan kehilangan akses dan semua sesinya dicabut. Tindakan ini tidak bisa dibatalkan.`
          : ''
      "
      confirm-label="Hapus pengguna"
      :loading="deleting"
      @close="closeDelete"
      @confirm="confirmDelete"
    />
  </div>
</template>
