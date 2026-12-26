import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // The 1.x site is kept for reference until its removal is approved.
  { ignores: ["**/dist/**", "**/node_modules/**", ".backup/**", "js/**", "server.js", "pages/**"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { globals: globals.node },
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^(req|res|next|_)$" }], eqeqeq: "error", "no-console": "off" },
  },
  // page.evaluate() runs its callback in the browser.
  { files: ["e2e/**/*.js"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ["frontend/public/**/*.js", "frontend/src/sw.js"], languageOptions: { globals: { ...globals.browser, ...globals.serviceworker, __FILES__: "readonly", __VERSION__: "readonly" } } },
  {
    files: ["frontend/src/**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: { eqeqeq: "error", "no-console": "error", "react-hooks/exhaustive-deps": "error" },
  },
  {
    // Raw SQL only as tagged templates, which Prisma sends as bound parameters.
    files: ["backend/src/**/*.js"],
    rules: { "no-restricted-properties": ["error", { property: "$queryRawUnsafe" }, { property: "$executeRawUnsafe" }] },
  },
);
