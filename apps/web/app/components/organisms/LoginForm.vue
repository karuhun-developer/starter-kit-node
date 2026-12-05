<script setup lang="ts">
import { reactive } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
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
</script>

<template>
  <div class="w-full">
    <div class="mb-6">
      <p class="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Admin console</p>
      <h1 class="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
        Masuk ke workspace
      </h1>
      <p class="mt-1.5 text-sm text-muted-foreground">
        Gunakan email dan password akun Anda untuk melanjutkan.
      </p>
    </div>

    <div
      v-if="props.error"
      class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
      role="alert"
    >
      {{ props.error }}
    </div>

    <form class="space-y-4" novalidate @submit.prevent="submit">
      <FormField label="Email" for="login-email" :error="errors.email" required>
        <input
          id="login-email"
          v-model="form.email"
          type="email"
          autocomplete="username"
          placeholder="nama@perusahaan.com"
          class="focus-ring h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-[inset_0_1px_1px_rgb(15_23_42/0.03)] placeholder:text-muted-foreground/70"
          :class="errors.email && 'border-destructive'"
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

      <AppButton type="submit" size="lg" block :loading="props.loading"> Masuk </AppButton>
    </form>

    <div
      v-if="props.demo"
      class="mt-6 rounded-lg border border-border bg-muted/50 px-3 py-3 text-xs text-muted-foreground"
    >
      <p class="font-semibold text-foreground">Akun demo dari seeder</p>
      <p class="mt-1 font-mono">admin@example.com</p>
      <p class="font-mono">admin12345</p>
      <p class="mt-1.5 leading-relaxed">
        Ganti kredensial ini sebelum deploy. Atur lewat
        <span class="font-mono">SEED_ADMIN_*</span> di <span class="font-mono">.env</span>.
      </p>
    </div>
  </div>
</template>
