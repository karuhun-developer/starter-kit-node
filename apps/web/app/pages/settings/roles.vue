<script setup lang="ts">
import type { PublicRole } from "@app/shared/browser";
import { Info, Plus } from "@lucide/vue";
import { computed, ref } from "vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import ConfirmDialog from "~/components/molecules/ConfirmDialog.vue";
import RoleFormSheet from "~/components/organisms/RoleFormSheet.vue";
import RolesTable from "~/components/organisms/RolesTable.vue";
import { apiErrorMessage, useApi } from "~/composables/useApi";
import { useRoles } from "~/composables/useRoles";
import { useToast } from "~/composables/useToast";

definePageMeta({ title: "Peran", requiresSuperadmin: true });
useHead({ title: "Peran" });

type RolesResponse = { data: PublicRole[] };
type RoleFormPayload = { name: string; description: string };

const api = useApi();
const toast = useToast();
const { fetchRoles } = useRoles();

const { data, pending, error, refresh } = await useAsyncData<RolesResponse>("roles-page", () =>
  api.fetchApi<RolesResponse>("/api/roles"),
);

const roles = computed(() => data.value?.data ?? []);
const initialLoading = computed(() => pending.value && !data.value);
const listError = computed(() => (error.value ? apiErrorMessage(error.value) : undefined));

const formOpen = ref(false);
const editingRole = ref<PublicRole | null>(null);
const submitting = ref(false);
const formError = ref("");

function openCreate(): void {
  editingRole.value = null;
  formError.value = "";
  formOpen.value = true;
}

function openEdit(role: PublicRole): void {
  editingRole.value = role;
  formError.value = "";
  formOpen.value = true;
}

function closeForm(): void {
  if (submitting.value) return;
  formOpen.value = false;
}

async function submitForm(payload: RoleFormPayload): Promise<void> {
  submitting.value = true;
  formError.value = "";

  try {
    if (editingRole.value) {
      await api.fetchApi<{ data: PublicRole }>(`/api/roles/${editingRole.value.id}`, {
        method: "PATCH",
        body: payload,
      });
      toast.success("Peran diperbarui", `${payload.name} berhasil disimpan.`);
    } else {
      await api.fetchApi<{ data: PublicRole }>("/api/roles", {
        method: "POST",
        body: payload,
      });
      toast.success(
        "Peran ditambahkan",
        `${payload.name} sekarang bisa dipilih saat membuat akun.`,
      );
    }

    formOpen.value = false;
    await Promise.all([refresh(), fetchRoles(true)]);
  } catch (cause) {
    formError.value = apiErrorMessage(cause);
  } finally {
    submitting.value = false;
  }
}

const deletingRole = ref<PublicRole | null>(null);
const deleting = ref(false);

function askDelete(role: PublicRole): void {
  if (role.isSystem) return;
  deletingRole.value = role;
}

function closeDelete(): void {
  if (deleting.value) return;
  deletingRole.value = null;
}

async function confirmDelete(): Promise<void> {
  const target = deletingRole.value;
  if (!target) return;

  deleting.value = true;
  try {
    await api.fetchApi(`/api/roles/${target.id}`, { method: "DELETE" });
    toast.success("Peran dihapus", `${target.name} sudah tidak tersedia.`);
    deletingRole.value = null;
    await Promise.all([refresh(), fetchRoles(true)]);
  } catch (cause) {
    toast.error("Gagal menghapus peran", apiErrorMessage(cause));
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
          <p class="text-sm text-muted-foreground">Pengaturan / Peran</p>
          <AppBadge variant="secondary">{{ roles.length }} peran</AppBadge>
        </div>
        <p class="mt-1 text-sm text-muted-foreground">
          Kelola daftar peran yang bisa dipilih saat menambah atau mengubah pengguna.
        </p>
      </div>
      <AppButton @click="openCreate">
        <Plus class="size-4" aria-hidden="true" />
        Tambah peran
      </AppButton>
    </div>

    <div
      class="flex items-start gap-3 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
    >
      <Info class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        Akses pengaturan hanya dimiliki peran
        <span class="font-medium text-foreground">superadmin</span>. Peran lain memakai akses
        standar ke dashboard dan profil.
      </p>
    </div>

    <RolesTable
      :roles="roles"
      :loading="initialLoading"
      :error="listError"
      @edit="openEdit"
      @delete="askDelete"
      @retry="refresh"
    />

    <RoleFormSheet
      :open="formOpen"
      :role="editingRole"
      :submitting="submitting"
      :server-error="formError"
      @close="closeForm"
      @submit="submitForm"
    />

    <ConfirmDialog
      :open="Boolean(deletingRole)"
      title="Hapus peran?"
      :description="
        deletingRole
          ? `${deletingRole.name} akan dihapus dari daftar peran. Peran yang masih dipakai pengguna tidak bisa dihapus.`
          : ''
      "
      confirm-label="Hapus peran"
      :loading="deleting"
      @close="closeDelete"
      @confirm="confirmDelete"
    />
  </div>
</template>
