<script setup lang="ts">
import AppLogo from "~/components/atoms/AppLogo.vue";
import ToastViewport from "~/components/organisms/ToastViewport.vue";

const config = useRuntimeConfig();
const year = new Date().getFullYear();
</script>

<template>
  <div class="relative min-h-screen bg-muted/40 lg:grid lg:grid-cols-2">
    <section
      class="relative hidden overflow-hidden bg-[#030514] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-14 xl:py-12"
    >
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <div class="absolute -left-40 top-1/4 size-[36rem] rounded-full bg-blue-600/25 blur-3xl" />
        <div
          class="absolute -bottom-48 right-0 size-[32rem] rounded-full bg-cyan-500/10 blur-3xl"
        />
        <svg
          class="absolute inset-0 size-full opacity-90"
          viewBox="0 0 720 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="login-wave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#3b82f6" stop-opacity="0" />
              <stop offset="45%" stop-color="#60a5fa" stop-opacity="0.9" />
              <stop offset="100%" stop-color="#22d3ee" stop-opacity="0.05" />
            </linearGradient>
          </defs>
          <path
            d="M-60 560C80 400 240 700 400 520S640 330 800 470"
            stroke="url(#login-wave)"
            stroke-width="1.2"
          />
          <path
            d="M-60 620C90 470 250 760 410 585S650 400 800 540"
            stroke="url(#login-wave)"
            stroke-width="1"
            stroke-opacity="0.7"
          />
          <path
            d="M-60 680C100 540 260 820 420 650S660 470 800 610"
            stroke="url(#login-wave)"
            stroke-width="0.8"
            stroke-opacity="0.45"
          />
          <path
            d="M-40 300C120 180 220 420 380 300S620 140 780 260"
            stroke="url(#login-wave)"
            stroke-width="0.8"
            stroke-opacity="0.35"
          />
        </svg>
        <p
          class="absolute -bottom-10 left-4 select-none whitespace-nowrap text-[9rem] font-bold leading-none tracking-tighter text-white/[0.04] xl:-bottom-16 xl:text-[13rem]"
        >
          {{ config.public.appName }}
        </p>
      </div>

      <div class="relative flex items-center gap-2.5">
        <AppLogo size="md" :label="config.public.appName" variant="inverted" />
        <p class="text-xl font-semibold tracking-tight">{{ config.public.appName }}</p>
      </div>

      <div class="relative max-w-lg py-10">
        <p class="text-xs font-medium uppercase tracking-[0.22em] text-blue-300/80">Konsol admin</p>
        <h1 class="mt-4 text-4xl font-semibold leading-[1.12] tracking-tight xl:text-[2.9rem]">
          Kendali penuh atas akses tim Anda.
        </h1>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-white/60">
          Kelola pengguna, pantau aktivitas, dan periksa antrean job dari satu konsol yang memakai
          API dan sesi login yang sama.
        </p>
      </div>

      <p class="relative text-xs text-white/40">
        &copy; {{ year }} {{ config.public.appName }}. Hak cipta dilindungi.
      </p>
    </section>

    <section class="flex min-h-screen flex-col bg-muted">
      <div class="flex items-center gap-2.5 px-5 py-5 lg:hidden">
        <AppLogo size="sm" :label="config.public.appName" />
        <p class="text-base font-semibold tracking-tight">{{ config.public.appName }}</p>
      </div>

      <div class="flex flex-1 items-center justify-center px-5 pb-16 pt-4 sm:px-10">
        <div class="w-full max-w-[380px]">
          <slot />
        </div>
      </div>
    </section>

    <ToastViewport />
  </div>
</template>
