<script setup lang="ts">
import AppLogo from "~/components/atoms/AppLogo.vue";
import ToastViewport from "~/components/organisms/ToastViewport.vue";

const config = useRuntimeConfig();

const capabilities = [
  {
    title: "Akses per peran",
    description: "Admin mengatur peran, status, dan sesi anggota.",
    tone: "bg-info/10 text-info",
    path: "M12 3.5 19 6v5.2c0 4.3-2.9 7.7-7 9.3-4.1-1.6-7-5-7-9.3V6l7-2.5Z",
  },
  {
    title: "Jejak audit",
    description: "Setiap perubahan pengguna tercatat dengan waktu.",
    tone: "bg-primary/10 text-primary",
    path: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4",
  },
  {
    title: "Antrean latar belakang",
    description: "Job dan jadwal berjalan di worker terpisah.",
    tone: "bg-warning/10 text-warning",
    path: "M4 7.5 12 3l8 4.5-8 4.5-8-4.5ZM4 12l8 4.5 8-4.5M4 16.5 12 21l8-4.5",
  },
];
</script>

<template>
  <div class="relative min-h-screen bg-background lg:grid lg:grid-cols-[1.08fr_1fr]">
    <section
      class="relative hidden overflow-hidden border-r border-border bg-rail px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12"
    >
      <div
        class="pointer-events-none absolute inset-0"
        style="
          background:
            radial-gradient(38rem 30rem at 8% -4%, rgba(56, 224, 165, 0.11), transparent 62%),
            radial-gradient(30rem 24rem at 92% 108%, rgba(107, 168, 255, 0.05), transparent 60%);
        "
        aria-hidden="true"
      />

      <div class="relative flex items-center gap-3">
        <AppLogo size="md" :label="config.public.appName" />
        <div>
          <p class="text-sm font-bold text-foreground">{{ config.public.appName }}</p>
          <p class="text-[11px] font-medium text-muted-foreground">Konsol operasi</p>
        </div>
      </div>

      <div class="relative max-w-xl py-10">
        <p class="text-xs font-semibold tracking-[0.04em] text-primary">Konsol admin</p>
        <h1 class="mt-4 text-[2.6rem] font-extrabold leading-[1.08] tracking-tight text-foreground">
          Kendali akses tim, tanpa kehilangan konteks.
        </h1>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Satu konsol untuk pengguna, audit, dan antrean job. Semua data berasal dari API yang sama
          dengan sesi login Anda.
        </p>

        <ul class="mt-9 space-y-3">
          <li
            v-for="item in capabilities"
            :key="item.title"
            class="flex items-start gap-3 rounded-xl border border-border bg-card/80 px-4 py-3.5"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ring-white/5"
              :class="item.tone"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                class="size-[18px]"
              >
                <path :d="item.path" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-foreground">{{ item.title }}</p>
              <p class="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {{ item.description }}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <p class="relative text-xs text-muted-foreground">
        Akses hanya untuk anggota workspace yang aktif.
      </p>
    </section>

    <section class="flex min-h-screen flex-col">
      <div class="flex items-center gap-3 px-5 py-5 lg:hidden">
        <AppLogo size="sm" :label="config.public.appName" />
        <div>
          <p class="text-sm font-bold text-foreground">{{ config.public.appName }}</p>
          <p class="text-[11px] text-muted-foreground">Konsol operasi</p>
        </div>
      </div>

      <div class="flex flex-1 items-center justify-center px-5 pb-16 pt-4 sm:px-10">
        <div class="w-full max-w-[420px] rounded-2xl border border-border bg-card p-6 sm:p-8">
          <slot />
        </div>
      </div>
    </section>

    <ToastViewport />
  </div>
</template>
