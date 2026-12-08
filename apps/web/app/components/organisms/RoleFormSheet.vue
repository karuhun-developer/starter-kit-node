<script setup lang="ts">
import type { PublicRole } from "@app/shared/browser";
import { computed, reactive, watch } from "vue";
import AppButton from "~/components/atoms/AppButton.vue";
import AppInput from "~/components/atoms/AppInput.vue";
import { Textarea } from "~/components/atoms/ui/textarea";
import FlyoutSheet from "~/components/molecules/FlyoutSheet.vue";
import FormField from "~/components/molecules/FormField.vue";

type RoleFormPayload = { name: string; description: string };

const props = withDefaults(
  defineProps<{
    open: boolean;
    role?: PublicRole | null;
    submitting?: boolean;
    serverError?: string;
  }>(),
  { role: null, submitting: false },
);

const emit = defineEmits<{ close: []; submit: [payload: RoleFormPayload] }>();

const form = reactive({ name: "", description: "" });
const errors = reactive<Record<string, string>>({});

const isEdit = computed(() => Boolean(props.role));
const title = computed(() => (isEdit.value ? "Ubah peran" : "Tambah peran"));
const description = computed(() =>
  isEdit.value
    ? "Perbarui nama atau deskripsi peran. ID peran tetap sama."
    : "Buat peran baru untuk mengelompokkan akses pengguna.",
);

function reset(): void {
  form.name = props.role?.name ?? "";
  form.description = props.role?.description ?? "";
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
  if (form.name.trim().length < 2) errors.name = "Nama peran minimal 2 karakter.";
  if (form.description.length > 200) errors.description = "Deskripsi maksimal 200 karakter.";
  return Object.keys(errors).length === 0;
}

function submit(): void {
  if (!validate()) return;
  emit("submit", { name: form.name.trim(), description: form.description.trim() });
}
</script>

<template>
  <FlyoutSheet :open="props.open" :title="title" :description="description" @close="emit('close')">
    <div
      v-if="props.serverError"
      class="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      role="alert"
    >
      {{ props.serverError }}
    </div>

    <form id="role-form" class="space-y-4" novalidate @submit.prevent="submit">
      <FormField label="Nama peran" for="role-name" :error="errors.name" required>
        <AppInput
          id="role-name"
          v-model="form.name"
          type="text"
          placeholder="Contoh: Editor konten"
          :invalid="Boolean(errors.name)"
        />
      </FormField>

      <FormField
        label="Deskripsi"
        for="role-description"
        :error="errors.description"
        hint="Jelaskan siapa yang memakai peran ini. Maksimal 200 karakter."
      >
        <Textarea
          id="role-description"
          v-model="form.description"
          rows="4"
          maxlength="200"
          placeholder="Contoh: Tim yang mengelola konten dan publikasi."
        />
      </FormField>

      <p
        v-if="props.role?.isSystem"
        class="rounded-md border bg-muted/50 px-3 py-2 text-xs text-muted-foreground"
      >
        Peran bawaan tidak bisa dihapus. Anda masih bisa mengubah nama dan deskripsinya.
      </p>
    </form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton variant="outline" :disabled="props.submitting" @click="emit('close')">
          Batal
        </AppButton>
        <AppButton type="submit" form="role-form" :loading="props.submitting">
          {{ isEdit ? "Simpan perubahan" : "Tambah peran" }}
        </AppButton>
      </div>
    </template>
  </FlyoutSheet>
</template>
