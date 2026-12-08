<script setup lang="ts">
import type { PublicUser } from "@app/shared/browser";
import { reactive, ref, watch } from "vue";
import AppAvatar from "~/components/atoms/AppAvatar.vue";
import AppBadge from "~/components/atoms/AppBadge.vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppInput from "~/components/atoms/AppInput.vue";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/atoms/ui/card";
import FormField from "~/components/molecules/FormField.vue";
import PasswordField from "~/components/molecules/PasswordField.vue";
import { apiErrorMessage, useApi } from "~/composables/useApi";
import { useAuth } from "~/composables/useAuth";
import { useRoles } from "~/composables/useRoles";
import { useToast } from "~/composables/useToast";

definePageMeta({ title: "Profil" });
useHead({ title: "Profil" });

type UserResponse = { data: { user: PublicUser } };
type FieldIssue = { path: string; message: string };

const auth = useAuth();
const api = useApi();
const toast = useToast();
const { roleName } = useRoles();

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
</script>

<template>
  <div class="mx-auto w-full max-w-5xl space-y-5">
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-2">
        <p class="text-sm text-muted-foreground">Pengaturan / Profil</p>
        <AppBadge v-if="auth.user.value" variant="secondary">
          {{ roleName(auth.user.value.role) }}
        </AppBadge>
      </div>
      <p class="mt-1 text-sm text-muted-foreground">
        Kelola identitas dan password akun Anda sendiri.
      </p>
    </div>

    <div class="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-base">Informasi profil</CardTitle>
          <CardDescription>Nama dan email ini dipakai untuk login dan notifikasi.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-5">
          <div class="flex items-center gap-3">
            <AppAvatar
              :name="profile.name || auth.user.value?.name || 'Akun'"
              :color="auth.user.value?.avatarColor"
              size="lg"
            />
            <div class="min-w-0">
              <p class="truncate text-sm font-medium">{{ profile.name || "Tanpa nama" }}</p>
              <p class="truncate text-xs text-muted-foreground">
                {{ profile.email || "Belum ada email" }}
              </p>
            </div>
          </div>

          <div
            v-if="profileServerError"
            class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {{ profileServerError }}
          </div>

          <form class="space-y-4" novalidate @submit.prevent="saveProfile">
            <FormField label="Nama lengkap" for="profile-name" :error="profileErrors.name" required>
              <AppInput
                id="profile-name"
                v-model="profile.name"
                type="text"
                autocomplete="name"
                placeholder="Nama lengkap"
                :invalid="Boolean(profileErrors.name)"
              />
            </FormField>

            <FormField
              label="Email"
              for="profile-email"
              :error="profileErrors.email"
              required
              hint="Email baru harus unik dan belum dipakai akun lain."
            >
              <AppInput
                id="profile-email"
                v-model="profile.email"
                type="email"
                autocomplete="email"
                placeholder="nama@perusahaan.com"
                :invalid="Boolean(profileErrors.email)"
              />
            </FormField>

            <div class="flex justify-end">
              <AppButton type="submit" :loading="profileSaving">Simpan profil</AppButton>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-base">Password</CardTitle>
          <CardDescription>
            Masukkan password saat ini sebelum membuat password baru.
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-5">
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
              required
              autocomplete="current-password"
              :error="passwordErrors.currentPassword"
            />

            <PasswordField
              id="profile-new-password"
              v-model="password.newPassword"
              label="Password baru"
              required
              autocomplete="new-password"
              :error="passwordErrors.newPassword"
              hint="Minimal 8 karakter."
            />

            <PasswordField
              id="profile-confirm-password"
              v-model="password.confirmPassword"
              label="Konfirmasi password baru"
              required
              autocomplete="new-password"
              :error="passwordErrors.confirmPassword"
            />

            <div class="flex justify-end">
              <AppButton type="submit" :loading="passwordSaving">Ganti password</AppButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
