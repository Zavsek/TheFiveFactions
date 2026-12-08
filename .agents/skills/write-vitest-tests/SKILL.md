---
name: write-vitest-tests
description: >-
  Use this skill when adding or updating unit tests for frontend validation,
  business logic, or Next.js Route Handlers in The Five Factions using Vitest.
---

# Writing Vitest Unit Tests

Follow this procedure whenever adding new tests or expanding test coverage in `frontend/`.

## Conventions

- Place test files in `frontend/tests/<feature-name>.test.ts` (kebab-case).
- Import test helpers explicitly from `"vitest"` (`describe`, `it`, `expect`, `vi`).
- Use the `@/*` path alias to import from `frontend/src/*` (configured in `frontend/vitest.config.mts`).
- Keep test descriptions clear and concise in Slovenian to match existing suites (`auth-validation.test.ts`, `tasks-logic.test.ts`, `api-and-notifications.test.ts`).
- Do not rely on a running Supabase instance or external network; test pure functions directly and mock environment variables or dependencies when testing Route Handlers.
- Modules importing Next.js `"server-only"` are automatically aliased to `frontend/tests/mocks/server-only.ts`.

## Steps

1. Identify the pure domain functions (`frontend/src/features/**`, `frontend/src/lib/**`) or API handlers (`frontend/src/app/api/**/route.ts`) to test.
2. Cover happy paths, boundary conditions, and invalid inputs / error states.
3. If mutating `process.env` in a test, save the original values and restore them after assertions (e.g., in `afterEach` or at the end of the test).
4. Ensure test files contain no ESLint or TypeScript issues (no `any`, no unused variables).

## Verification

Run all verification commands from `frontend/`:

```powershell
npm run test:coverage
npm run lint
npm run typecheck
```

Confirm all test suites pass with exit code `0` and check that the new module appears in the v8 coverage summary table.
