<script setup lang="ts">
import { reactive } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppInput from "~/components/atoms/AppInput.vue";
import FormField from "~/components/molecules/FormField.vue";
import PasswordField from "~/components/molecules/PasswordField.vue";

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    error?: string;
    demo?: boolean;
  }>(),
  { loading: false, demo: false },
);

const emit = defineEmits<{ submit: [credentials: { email: string; password: string }] }>();

const form = reactive({ email: "", password: "" });
const errors = reactive<Record<string, string>>({});

function submit(): void {
  for (const key of Object.keys(errors)) delete errors[key];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Masukkan email yang valid.";
  }
  if (form.password.length < 1) {
    errors.password = "Password wajib diisi.";
  }
  if (Object.keys(errors).length > 0) return;

  emit("submit", { email: form.email.trim().toLowerCase(), password: form.password });
}

function fillDemo(): void {
  form.email = "admin@example.com";
  form.password = "admin12345";
  for (const key of Object.keys(errors)) delete errors[key];
}
</script>

<template>
  <div class="w-full">
    <div class="mb-7 text-center">
      <h1 class="text-[22px] font-semibold tracking-tight">Selamat datang kembali</h1>
      <p class="mt-1.5 text-sm text-muted-foreground">
        Masuk untuk melanjutkan ke konsol admin workspace.
      </p>
    </div>

    <div
      v-if="props.error"
      class="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      role="alert"
    >
      {{ props.error }}
    </div>

    <form class="space-y-4" novalidate @submit.prevent="submit">
      <FormField label="Email" for="login-email" :error="errors.email" required>
        <AppInput
          id="login-email"
          v-model="form.email"
          type="email"
          autocomplete="username"
          placeholder="nama@perusahaan.com"
          :invalid="Boolean(errors.email)"
        />
      </FormField>

      <PasswordField
        id="login-password"
        v-model="form.password"
        label="Password"
        required
        autocomplete="current-password"
        :error="errors.password"
      />

      <AppButton
        type="submit"
        size="lg"
        block
        :loading="props.loading"
        class="bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:ring-blue-500"
      >
        Masuk
      </AppButton>
    </form>

    <div
      v-if="props.demo"
      class="mt-6 flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2.5"
    >
      <div class="min-w-0">
        <p class="text-xs font-medium">Akun demo dari seeder</p>
        <p class="truncate font-mono text-xs text-muted-foreground">
          admin@example.com / admin12345
        </p>
      </div>
      <button
        type="button"
        class="focus-ring shrink-0 rounded px-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
        @click="fillDemo"
      >
        Isi otomatis
      </button>
    </div>

    <p class="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
      Akses hanya untuk anggota workspace yang aktif. Hubungi superadmin jika akun Anda belum
      dibuat.
    </p>
  </div>
</template>
