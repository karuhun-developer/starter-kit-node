<script setup lang="ts">
import { computed, ref } from "vue";
import LoginForm from "~/components/organisms/LoginForm.vue";
import { useAuth } from "~/composables/useAuth";
import { apiErrorMessage } from "~/composables/useApi";

definePageMeta({ layout: "auth", title: "Masuk" });
useHead({ title: "Masuk" });

const auth = useAuth();
const route = useRoute();
const config = useRuntimeConfig();

const loading = ref(false);
const error = ref("");

const demo = computed(() => config.public.showDemoCredentials === true);

async function handleSubmit(credentials: { email: string; password: string }): Promise<void> {
  loading.value = true;
  error.value = "";

  try {
    await auth.login(credentials.email, credentials.password);
    const requested = route.query.redirect;
    const target =
      typeof requested === "string" && requested.startsWith("/") && !requested.startsWith("/login")
        ? requested
        : "/";
    await navigateTo(target);
  } catch (cause) {
    error.value = apiErrorMessage(cause);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <LoginForm :loading="loading" :error="error" :demo="demo" @submit="handleSubmit" />
</template>
