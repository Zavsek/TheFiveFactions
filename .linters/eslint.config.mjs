import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/out/**",
      "**/build/**",
      "**/coverage/**",
      "**/test-results/**",
      "**/playwright-report/**",
      "**/megalinter-reports/**",
      "**/next-env.d.ts",
    ],
  },
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
      complexity: ["error", 32],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.object.name=/^(test|it|describe)$/][callee.property.name=/^(skip|only|fixme)$/]",
          message:
            "Avoid leaving skipped or focused tests (.skip, .only, .fixme) in the codebase.",
        },
        {
          selector:
            "ThrowStatement > NewExpression[callee.name='NotImplementedError']",
          message:
            "Replace NotImplementedError stubs with a complete implementation before merging.",
        },
        {
          selector:
            "ThrowStatement > NewExpression[callee.name='Error'][arguments.0.value=/not implemented|todo/i]",
          message:
            "Replace placeholder 'Not implemented' / 'TODO' errors with a complete implementation.",
        },
      ],
    },
  },
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
      complexity: ["error", 32],
      "no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.object.name=/^(test|it|describe)$/][callee.property.name=/^(skip|only|fixme)$/]",
          message:
            "Avoid leaving skipped or focused tests (.skip, .only, .fixme) in the codebase.",
        },
        {
          selector:
            "ThrowStatement > NewExpression[callee.name='NotImplementedError']",
          message:
            "Replace NotImplementedError stubs with a complete implementation before merging.",
        },
        {
          selector:
            "ThrowStatement > NewExpression[callee.name='Error'][arguments.0.value=/not implemented|todo/i]",
          message:
            "Replace placeholder 'Not implemented' / 'TODO' errors with a complete implementation.",
        },
      ],
    },
  },
];
