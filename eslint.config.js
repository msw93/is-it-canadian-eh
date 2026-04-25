import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // Deno edge functions run in a different environment with their own toolchain.
  { ignores: ["dist", "supabase/functions/**", "e2e/**", "playwright-report/**", "test-results/**"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // shadcn/ui scaffolds empty-interface-extends-type idioms; don't fight them.
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-empty-object-type": "off",
    },
  },
  {
    // Generated shadcn files mix component and helper exports by design.
    // The fast-refresh warning is noise we'd just have to suppress per-line.
    files: ["src/components/ui/**/*.{ts,tsx}", "src/hooks/use-toast.ts"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  }
);
