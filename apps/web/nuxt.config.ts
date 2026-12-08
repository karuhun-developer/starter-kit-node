import { existsSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";

const rootEnv = resolve(process.cwd(), "../../.env");
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

const apiUrl = process.env.API_URL ?? "http://localhost:3001";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  telemetry: false,

  css: ["@fontsource-variable/manrope/index.css", "~/assets/css/main.css"],

  app: {
    head: {
      titleTemplate: "%s · Template GW",
      title: "Admin",
      htmlAttrs: { lang: "id" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#ffffff" },
        {
          name: "description",
          content: "Console admin untuk mengelola pengguna, antrean, dan aktivitas.",
        },
      ],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  components: [
    {
      path: "~/components",
      pathPrefix: false,
      ignore: ["**/ui/**/index.ts"],
    },
  ],

  nitro: {
    devProxy: {
      "/api": { target: `${apiUrl}/api`, changeOrigin: true },
    },
  },

  runtimeConfig: {
    apiUrl: process.env.NUXT_API_URL ?? process.env.API_URL ?? "http://localhost:3001",
    public: {
      appName: process.env.NUXT_PUBLIC_APP_NAME ?? "Template GW",
      showDemoCredentials: process.env.NUXT_PUBLIC_SHOW_DEMO_CREDENTIALS === "true",
      apiDocsUrl: process.env.NUXT_PUBLIC_API_DOCS_URL ?? "http://localhost:3001/docs",
    },
  },

  typescript: { strict: true },
});
