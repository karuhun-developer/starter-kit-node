<script setup lang="ts">
import ToastViewport from "~/components/organisms/ToastViewport.vue";

const config = useRuntimeConfig();

const highlights = [
  "Kelola pengguna dan status akses",
  "Jejak audit untuk setiap perubahan",
  "Antrean dan penjadwalan latar belakang",
];
</script>

<template>
  <div class="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
    <section
      class="relative hidden overflow-hidden bg-slate-950 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between"
    >
      <div
        class="pointer-events-none absolute inset-0 opacity-90"
        style="
          background:
            radial-gradient(34rem 30rem at 15% 8%, rgba(99, 102, 241, 0.55), transparent 60%),
            radial-gradient(30rem 26rem at 85% 90%, rgba(14, 165, 233, 0.28), transparent 60%),
            linear-gradient(160deg, #0b1120 10%, #111c3a 55%, #0b1120 100%);
        "
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.16]"
        style="
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.22) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.22) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse at 30% 20%, black, transparent 72%);
        "
        aria-hidden="true"
      />

      <div class="relative flex items-center gap-3">
        <span
          class="flex size-10 items-center justify-center rounded-xl bg-white/10 text-sm font-extrabold ring-1 ring-white/20"
        >
          M
        </span>
        <div>
          <p class="text-sm font-bold">{{ config.public.appName }}</p>
          <p class="text-[11px] text-white/60">Admin starter kit</p>
        </div>
      </div>

      <div class="relative max-w-md">
        <p class="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-300">
          Workspace admin
        </p>
        <h2 class="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight">
          Satu tempat untuk mengelola akses tim.
        </h2>
        <p class="mt-4 text-sm leading-relaxed text-white/65">
          Dashboard ini sudah terhubung ke API yang sama: sesi login, manajemen pengguna, audit log,
          dan antrean job. Tidak ada data contoh yang disembunyikan.
        </p>
        <ul class="mt-7 space-y-3">
          <li
            v-for="item in highlights"
            :key="item"
            class="flex items-center gap-3 text-sm text-white/80"
          >
            <span
              class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                class="size-3.5"
                aria-hidden="true"
              >
                <path d="m5 12.5 4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            {{ item }}
          </li>
        </ul>
      </div>

      <p class="relative text-[11px] text-white/40">
        Node 24 · Express · Nuxt · Knex · SQLite/MySQL
      </p>
    </section>

    <section class="flex min-h-screen flex-col bg-background">
      <div class="flex items-center gap-2 px-6 py-5 lg:hidden">
        <span
          class="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-xs font-extrabold text-white"
        >
          M
        </span>
        <span class="text-sm font-bold text-foreground">{{ config.public.appName }}</span>
      </div>
      <div class="flex flex-1 items-center justify-center px-5 pb-16 pt-4 sm:px-10">
        <div
          class="w-full max-w-[400px] rounded-xl border border-border bg-card p-6 shadow-soft sm:p-8"
        >
          <slot />
        </div>
      </div>
    </section>

    <ToastViewport />
  </div>
</template>
