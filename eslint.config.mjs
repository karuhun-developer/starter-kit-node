import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import vue from "eslint-plugin-vue";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";

const globals = {
  process: "readonly",
  console: "readonly",
  Buffer: "readonly",
  URL: "readonly",
  URLSearchParams: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  setInterval: "readonly",
  clearInterval: "readonly",
  window: "readonly",
  document: "readonly",
  HTMLElement: "readonly",
  KeyboardEvent: "readonly",
  fetch: "readonly",
  __dirname: "readonly",
  __filename: "readonly",
  module: "readonly",
  require: "readonly",
  exports: "readonly",
};

const atomicImportMessage =
  "Arah import Atomic Design dilanggar. Atom hanya boleh memakai utils; molecule boleh memakai atom; organism boleh memakai molecule dan atom.";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.nuxt/**",
      "**/.output/**",
      "**/dist/**",
      "**/coverage/**",
      "data/**",
      ".agents/**",
      "apps/web/.nuxt/**",
      "apps/web/.output/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs["flat/recommended"],
  {
    languageOptions: {
      globals,
    },
    rules: {
      "no-undef": "off",
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        sourceType: "module",
        extraFileExtensions: [".vue"],
      },
    },
    rules: {
      "vue/multi-word-component-names": "off",
      "vue/require-default-prop": "off",
      "vue/no-mutating-props": "error",
      "vue/attributes-order": "warn",
      "vue/max-attributes-per-line": "off",
      "vue/html-self-closing": "off",
      "vue/singleline-html-element-content-newline": "off",
    },
  },
  {
    files: ["apps/web/app/components/atoms/**/*.vue"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "~/components/molecules/*",
                "~/components/organisms/*",
                "~/layouts/*",
                "~/pages/*",
                "~/composables/*",
              ],
              message: atomicImportMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/app/components/molecules/**/*.vue"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["~/components/organisms/*", "~/layouts/*", "~/pages/*", "~/composables/*"],
              message: atomicImportMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/app/components/organisms/**/*.vue"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["~/layouts/*", "~/pages/*"],
              message: atomicImportMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/app/pages/**/*.vue", "apps/web/app/layouts/**/*.vue"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../../apps/api/*", "../../apps/worker/*"],
              message: "Web tidak boleh mengimpor kode server secara langsung.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/src/http/types.ts"],
    rules: {
      "@typescript-eslint/no-namespace": "off",
    },
  },
  {
    files: ["scripts/**/*.{ts,mjs}", "ecosystem.config.js", "commitlint.config.js"],
    languageOptions: { globals },
  },
  prettier,
);
