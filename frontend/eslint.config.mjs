import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Potential bugs and maintainability
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
      complexity: ["error", 32],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Common AI-agent shortcuts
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
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
