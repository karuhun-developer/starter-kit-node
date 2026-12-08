<script setup lang="ts">
import type { PublicUser, UserRole, UserStatus } from "@app/shared/browser";
import { Plus } from "@lucide/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import { Card, CardContent } from "~/components/atoms/ui/card";
import { Tabs, TabsList, TabsTrigger } from "~/components/atoms/ui/tabs";
import ConfirmDialog from "~/components/molecules/ConfirmDialog.vue";
import PaginationControls from "~/components/molecules/PaginationControls.vue";
import PageSizeSelect from "~/components/molecules/PageSizeSelect.vue";
import SearchField from "~/components/molecules/SearchField.vue";
import UserFormSheet from "~/components/organisms/UserFormSheet.vue";
import UsersTable from "~/components/organisms/UsersTable.vue";
import { apiErrorMessage, useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { useToast } from "~/composables/useToast";

definePageMeta({ title: "Pengguna", requiresSuperadmin: true });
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
const sortBy = ref("created_at");
const sortOrder = ref<"asc" | "desc">("desc");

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
      sort: sortBy.value,
      order: sortOrder.value,
      page: String(page.value),
      limit: String(limit.value),
    });
    return api.fetchApi<UsersResponse>(`/api/users?${params.toString()}`);
  },
  { watch: [query, status, sortBy, sortOrder, page, limit] },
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

function handleTabChange(value: string | number): void {
  const next = String(value);
  if (next === "all" || next === "active" || next === "invited" || next === "suspended") {
    selectStatus(next);
  }
}

function changePage(value: number): void {
  page.value = Math.max(1, value);
}

function changeLimit(value: number): void {
  if (limit.value === value) return;
  limit.value = value;
  page.value = 1;
}

function changeSort(field: string, order: "asc" | "desc"): void {
  sortBy.value = field;
  sortOrder.value = order;
  page.value = 1;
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
    toast.error(
      "Tidak bisa menghapus akun sendiri",
      "Minta superadmin lain untuk menghapus akun Anda.",
    );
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
          <p class="text-sm text-muted-foreground">Pengaturan / Pengguna</p>
          <AppBadge variant="secondary">{{ counts.all }} akun</AppBadge>
        </div>
        <p class="mt-1 text-sm text-muted-foreground">
          Kelola peran, status, dan akses login anggota workspace.
        </p>
      </div>
      <AppButton @click="openCreate">
        <Plus class="size-4" aria-hidden="true" />
        Tambah pengguna
      </AppButton>
    </div>

    <Card>
      <CardContent class="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="w-full max-w-sm">
            <SearchField v-model="search" placeholder="Cari nama atau email..." />
          </div>
          <PageSizeSelect :model-value="limit" @update:model-value="changeLimit" />
        </div>
        <Tabs :model-value="status" @update:model-value="handleTabChange">
          <TabsList class="h-auto max-w-full justify-start overflow-x-auto">
            <TabsTrigger
              v-for="filter in filters"
              :key="filter.value"
              :value="filter.value"
              class="gap-2"
            >
              {{ filter.label }}
              <span
                class="nums rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground data-[state=active]:bg-background"
              >
                {{ filter.count }}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardContent>
    </Card>

    <UsersTable
      :users="data?.data ?? []"
      :loading="initialLoading"
      :error="listError"
      :sort-by="sortBy"
      :sort-order="sortOrder"
      @edit="openEdit"
      @sort="changeSort"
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
