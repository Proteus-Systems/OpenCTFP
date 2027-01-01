import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import betterTailwind from "eslint-plugin-better-tailwindcss";
import unusedImports from "eslint-plugin-unused-imports";
import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "docs/dist/**",
    "docs/.astro/**",
  ]),
  {
    plugins: { "unused-imports": unusedImports },
    rules: { "unused-imports/no-unused-imports": "error" },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "react/jsx-sort-props": [
        "error",
        { reservedFirst: true, callbacksLast: true, ignoreCase: true },
      ],
    },
  },
  {
    files: ["**/*.tsx"],
    plugins: { "better-tailwindcss": betterTailwind },
    settings: {
      "better-tailwindcss": { entryPoint: "src/app/globals.css" },
    },
    rules: { "better-tailwindcss/enforce-canonical-classes": "error" },
  },
  prettier,
]);

export default eslintConfig;
