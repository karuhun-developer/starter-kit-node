<script setup lang="ts">
import type { PublicUser } from "@app/shared/browser";
import { reactive, ref, watch } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppInput from "~/components/atoms/AppInput.vue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/atoms/ui/tabs";
import ConfirmDialog from "~/components/molecules/ConfirmDialog.vue";
import FormField from "~/components/molecules/FormField.vue";
import PasswordField from "~/components/molecules/PasswordField.vue";
import { apiErrorMessage, useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { useToast } from "~/composables/useToast";

definePageMeta({ title: "Pengaturan" });
useHead({ title: "Pengaturan" });

type UserResponse = { data: { user: PublicUser } };
type FieldIssue = { path: string; message: string };

const auth = useAuth();
const api = useApi();
const toast = useToast();

const activeTab = ref("profil");

const profile = reactive({ name: "", email: "" });
const profileErrors = reactive<Record<string, string>>({});
const profileSaving = ref(false);
const profileServerError = ref("");

watch(
  () => auth.user.value,
  (user) => {
    if (!user) return;
    profile.name = user.name;
    profile.email = user.email;
  },
  { immediate: true },
);

function clearErrors(errors: Record<string, string>): void {
  for (const key of Object.keys(errors)) delete errors[key];
}

function serverFieldIssues(cause: unknown): FieldIssue[] {
  const details = (cause as { data?: { error?: { details?: unknown } } }).data?.error?.details;
  if (!Array.isArray(details)) return [];
  return details.filter(
    (item): item is FieldIssue =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as FieldIssue).path === "string" &&
      typeof (item as FieldIssue).message === "string",
  );
}

async function saveProfile(): Promise<void> {
  clearErrors(profileErrors);
  profileServerError.value = "";

  if (profile.name.trim().length < 2) profileErrors.name = "Nama minimal 2 karakter.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
    profileErrors.email = "Format email tidak valid.";
  }
  if (Object.keys(profileErrors).length > 0) return;

  profileSaving.value = true;
  try {
    const response = await api.fetchApi<UserResponse>("/api/auth/profile", {
      method: "PATCH",
      body: { name: profile.name.trim(), email: profile.email.trim().toLowerCase() },
    });
    auth.user.value = response.data.user;
    toast.success("Profil diperbarui", "Nama dan email akun sudah disimpan.");
  } catch (cause) {
    const issues = serverFieldIssues(cause);
    for (const issue of issues) profileErrors[issue.path] = issue.message;
    if (issues.length === 0) profileServerError.value = apiErrorMessage(cause);
  } finally {
    profileSaving.value = false;
  }
}

const password = reactive({ currentPassword: "", newPassword: "", confirmPassword: "" });
const passwordErrors = reactive<Record<string, string>>({});
const passwordSaving = ref(false);
const passwordServerError = ref("");

async function savePassword(): Promise<void> {
  clearErrors(passwordErrors);
  passwordServerError.value = "";

  if (password.currentPassword.length === 0) {
    passwordErrors.currentPassword = "Password saat ini wajib diisi.";
  }
  if (password.newPassword.length < 8) {
    passwordErrors.newPassword = "Password baru minimal 8 karakter.";
  } else if (password.newPassword === password.currentPassword) {
    passwordErrors.newPassword = "Password baru harus berbeda dari password saat ini.";
  }
  if (password.confirmPassword !== password.newPassword) {
    passwordErrors.confirmPassword = "Konfirmasi password belum sama.";
  }
  if (Object.keys(passwordErrors).length > 0) return;

  passwordSaving.value = true;
  try {
    await api.fetchApi<UserResponse>("/api/auth/change-password", {
      method: "POST",
      body: {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      },
    });
    password.currentPassword = "";
    password.newPassword = "";
    password.confirmPassword = "";
    toast.success("Password diperbarui", "Sesi lain pada akun ini sudah dikeluarkan.");
  } catch (cause) {
    const issues = serverFieldIssues(cause);
    for (const issue of issues) passwordErrors[issue.path] = issue.message;
    if (issues.length === 0) passwordServerError.value = apiErrorMessage(cause);
  } finally {
    passwordSaving.value = false;
  }
}

const deleteOpen = ref(false);
const deletePassword = ref("");
const deleteError = ref("");
const deleting = ref(false);

function openDelete(): void {
  deletePassword.value = "";
  deleteError.value = "";
  deleteOpen.value = true;
}

function closeDelete(): void {
  if (deleting.value) return;
  deleteOpen.value = false;
  deletePassword.value = "";
  deleteError.value = "";
}

async function confirmDelete(): Promise<void> {
  deleteError.value = "";
  if (deletePassword.value.length === 0) {
    deleteError.value = "Password wajib diisi untuk menghapus akun.";
    return;
  }

  deleting.value = true;
  try {
    await api.fetchApi("/api/auth/account", {
      method: "DELETE",
      body: { password: deletePassword.value },
    });
    deleteOpen.value = false;
    auth.user.value = null;
    toast.success("Akun dihapus", "Akun dan seluruh sesinya sudah dihapus.");
    await navigateTo("/login");
  } catch (cause) {
    const issues = serverFieldIssues(cause);
    deleteError.value = issues[0]?.message ?? apiErrorMessage(cause);
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-3xl">
    <header class="space-y-1 border-b border-border pb-6">
      <h1 class="text-2xl font-semibold tracking-tight">Pengaturan</h1>
      <p class="text-sm text-muted-foreground">Kelola profil dan pengaturan akun Anda.</p>
    </header>

    <Tabs v-model="activeTab" orientation="vertical" class="mt-6 flex flex-col gap-6 md:flex-row">
      <TabsList
        class="flex h-auto w-full shrink-0 flex-row items-stretch justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0 text-muted-foreground md:w-52 md:flex-col"
      >
        <TabsTrigger
          value="profil"
          class="flex-1 justify-center px-3 py-2 text-sm font-normal data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=active]:shadow-none md:flex-none md:justify-start"
        >
          Profil
        </TabsTrigger>
        <TabsTrigger
          value="password"
          class="flex-1 justify-center px-3 py-2 text-sm font-normal data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=active]:shadow-none md:flex-none md:justify-start"
        >
          Password
        </TabsTrigger>
      </TabsList>

      <div class="min-w-0 flex-1">
        <TabsContent value="profil" class="mt-0 space-y-10">
          <section class="space-y-4">
            <div class="space-y-1">
              <h2 class="text-base font-semibold">Profil</h2>
              <p class="text-sm text-muted-foreground">Perbarui nama dan alamat email Anda.</p>
            </div>

            <div
              v-if="profileServerError"
              class="max-w-lg rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {{ profileServerError }}
            </div>

            <form class="max-w-lg space-y-4" novalidate @submit.prevent="saveProfile">
              <FormField label="Nama" for="profile-name" :error="profileErrors.name">
                <AppInput
                  id="profile-name"
                  v-model="profile.name"
                  type="text"
                  autocomplete="name"
                  :invalid="Boolean(profileErrors.name)"
                />
              </FormField>

              <FormField label="Email" for="profile-email" :error="profileErrors.email">
                <AppInput
                  id="profile-email"
                  v-model="profile.email"
                  type="email"
                  autocomplete="email"
                  :invalid="Boolean(profileErrors.email)"
                />
              </FormField>

              <AppButton type="submit" :loading="profileSaving">Simpan</AppButton>
            </form>
          </section>

          <section class="max-w-lg space-y-3">
            <div class="space-y-1">
              <h2 class="text-base font-semibold">Hapus akun</h2>
              <p class="text-sm text-muted-foreground">
                Hapus akun beserta seluruh sesi dan akses yang terkait.
              </p>
            </div>
            <AppButton variant="destructive" @click="openDelete">Hapus akun</AppButton>
          </section>
        </TabsContent>

        <TabsContent value="password" class="mt-0">
          <section class="max-w-lg space-y-4">
            <div class="space-y-1">
              <h2 class="text-base font-semibold">Password</h2>
              <p class="text-sm text-muted-foreground">Ganti password untuk akun Anda.</p>
            </div>

            <div
              v-if="passwordServerError"
              class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {{ passwordServerError }}
            </div>

            <form class="space-y-4" novalidate @submit.prevent="savePassword">
              <PasswordField
                id="profile-current-password"
                v-model="password.currentPassword"
                label="Password saat ini"
                autocomplete="current-password"
                :error="passwordErrors.currentPassword"
              />

              <PasswordField
                id="profile-new-password"
                v-model="password.newPassword"
                label="Password baru"
                autocomplete="new-password"
                hint="Minimal 8 karakter."
                :error="passwordErrors.newPassword"
              />

              <PasswordField
                id="profile-confirm-password"
                v-model="password.confirmPassword"
                label="Konfirmasi password baru"
                autocomplete="new-password"
                :error="passwordErrors.confirmPassword"
              />

              <AppButton type="submit" :loading="passwordSaving">Simpan</AppButton>
            </form>
          </section>
        </TabsContent>
      </div>
    </Tabs>

    <ConfirmDialog
      :open="deleteOpen"
      title="Hapus akun?"
      description="Akun, seluruh sesi login, dan akses akan dihapus permanen. Tindakan ini tidak bisa dibatalkan."
      confirm-label="Hapus akun"
      :loading="deleting"
      :confirm-disabled="deletePassword.length === 0"
      @close="closeDelete"
      @confirm="confirmDelete"
    >
      <div class="space-y-2">
        <PasswordField
          id="delete-account-password"
          v-model="deletePassword"
          label="Password saat ini"
          autocomplete="current-password"
          :error="deleteError"
          @keyup.enter="confirmDelete"
        />
        <p class="text-xs text-muted-foreground">
          Riwayat audit tetap tersimpan tanpa identitas akun ini.
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
