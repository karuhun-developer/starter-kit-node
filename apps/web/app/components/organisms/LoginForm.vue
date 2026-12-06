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

function fillDemo(): void {
  form.email = "admin@example.com";
  form.password = "admin12345";
  for (const key of Object.keys(errors)) delete errors[key];
}
</script>

<template>
  <div class="w-full">
    <div class="mb-6">
      <h1 class="text-2xl font-extrabold tracking-tight text-foreground">Masuk ke konsol</h1>
      <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        Gunakan email dan password akun workspace Anda untuk melanjutkan.
      </p>
    </div>

    <div
      v-if="props.error"
      class="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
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
          class="focus-ring h-11 w-full rounded-lg border bg-shell px-3 text-sm text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] placeholder:text-muted-foreground/80"
          :class="errors.email ? 'border-destructive' : 'border-input'"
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

      <AppButton type="submit" size="lg" block :loading="props.loading"
        >Masuk ke dashboard</AppButton
      >
    </form>

    <div v-if="props.demo" class="mt-6 rounded-xl border border-border bg-rail px-4 py-3.5">
      <div class="flex items-center justify-between gap-3">
        <p class="text-xs font-semibold text-foreground">Akun demo dari seeder</p>
        <button
          type="button"
          class="focus-ring rounded-md px-2 py-1 text-[11px] font-semibold text-primary hover:bg-accent"
          @click="fillDemo"
        >
          Isi otomatis
        </button>
      </div>
      <dl class="mt-3 space-y-1.5 text-[11px]">
        <div class="flex items-center justify-between gap-3">
          <dt class="text-muted-foreground">Email</dt>
          <dd class="font-mono text-foreground">admin@example.com</dd>
        </div>
        <div class="flex items-center justify-between gap-3">
          <dt class="text-muted-foreground">Password</dt>
          <dd class="font-mono text-foreground">admin12345</dd>
        </div>
      </dl>
      <p class="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        Ganti kredensial ini sebelum deploy lewat
        <span class="font-mono text-foreground/80">SEED_ADMIN_*</span> di
        <span class="font-mono text-foreground/80">.env</span>.
      </p>
    </div>
  </div>
</template>
