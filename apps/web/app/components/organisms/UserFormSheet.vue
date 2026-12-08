<script setup lang="ts">
import type { PublicUser, UserRole, UserStatus } from "@app/shared/browser";
import { computed, reactive, watch } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppInput from "~/components/atoms/AppInput.vue";
import FlyoutSheet from "~/components/molecules/FlyoutSheet.vue";
import FormField from "~/components/molecules/FormField.vue";
import PasswordField from "~/components/molecules/PasswordField.vue";
import SelectField from "~/components/molecules/SelectField.vue";
import { useRoles } from "~/composables/useRoles";

type UserFormPayload = {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
};

const props = withDefaults(
  defineProps<{
    open: boolean;
    user?: PublicUser | null;
    submitting?: boolean;
    serverError?: string;
  }>(),
  { user: null, submitting: false },
);

const emit = defineEmits<{
  close: [];
  submit: [payload: UserFormPayload];
}>();

const { roles } = useRoles();

const form = reactive({
  name: "",
  email: "",
  password: "",
  role: "user" as UserRole,
  status: "active" as UserStatus,
});

const errors = reactive<Record<string, string>>({});

const isEdit = computed(() => Boolean(props.user));
const title = computed(() => (isEdit.value ? "Ubah pengguna" : "Tambah pengguna"));
const description = computed(() =>
  isEdit.value
    ? "Perbarui profil, role, atau status akses pengguna."
    : "Buat akun baru dan tentukan akses awalnya.",
);

const roleOptions = computed(() =>
  roles.value.map((role) => ({ value: role.id, label: role.name })),
);

const statusOptions = [
  { value: "active", label: "Aktif" },
  { value: "invited", label: "Diundang" },
  { value: "suspended", label: "Ditangguhkan" },
];

function reset(): void {
  form.name = props.user?.name ?? "";
  form.email = props.user?.email ?? "";
  form.password = "";
  form.role = props.user?.role ?? "user";
  form.status = props.user?.status ?? "active";
  for (const key of Object.keys(errors)) delete errors[key];
}

watch(
  () => props.open,
  (open) => {
    if (open) reset();
  },
);

function validate(): boolean {
  for (const key of Object.keys(errors)) delete errors[key];

  if (form.name.trim().length < 2) errors.name = "Nama minimal 2 karakter.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Format email tidak valid.";
  }
  if (!isEdit.value && form.password.length < 8) {
    errors.password = "Password minimal 8 karakter.";
  }
  if (isEdit.value && form.password.length > 0 && form.password.length < 8) {
    errors.password = "Password minimal 8 karakter.";
  }

  return Object.keys(errors).length === 0;
}

function submit(): void {
  if (!validate()) return;
  emit("submit", {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    password: form.password.length > 0 ? form.password : undefined,
    role: form.role,
    status: form.status,
  });
}
</script>

<template>
  <FlyoutSheet
    :open="props.open"
    :title="title"
    :description="description"
    size="lg"
    @close="emit('close')"
  >
    <div
      v-if="props.serverError"
      class="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      role="alert"
    >
      {{ props.serverError }}
    </div>

    <form id="user-form" class="space-y-4" novalidate @submit.prevent="submit">
      <FormField label="Nama lengkap" for="user-name" :error="errors.name" required>
        <AppInput
          id="user-name"
          v-model="form.name"
          type="text"
          autocomplete="name"
          placeholder="Contoh: Rani Puspita"
          :invalid="Boolean(errors.name)"
        />
      </FormField>

      <FormField
        label="Email"
        for="user-email"
        :error="errors.email"
        required
        hint="Email dipakai untuk login dan notifikasi."
      >
        <AppInput
          id="user-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="nama@perusahaan.com"
          :invalid="Boolean(errors.email)"
        />
      </FormField>

      <div class="grid gap-4 sm:grid-cols-2">
        <SelectField id="user-role" v-model="form.role" label="Peran" :options="roleOptions" />
        <SelectField
          id="user-status"
          v-model="form.status"
          label="Status"
          :options="statusOptions"
        />
      </div>

      <PasswordField
        id="user-password"
        v-model="form.password"
        :label="isEdit ? 'Password baru' : 'Password'"
        :required="!isEdit"
        :error="errors.password"
        autocomplete="new-password"
        :hint="
          isEdit
            ? 'Kosongkan jika tidak ingin mengganti password.'
            : 'Minimal 8 karakter. Minta pengguna menggantinya setelah login pertama.'
        "
      />
    </form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton variant="outline" :disabled="props.submitting" @click="emit('close')">
          Batal
        </AppButton>
        <AppButton type="submit" form="user-form" :loading="props.submitting">
          {{ isEdit ? "Simpan perubahan" : "Tambah pengguna" }}
        </AppButton>
      </div>
    </template>
  </FlyoutSheet>
</template>
