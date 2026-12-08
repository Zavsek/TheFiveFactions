---
name: add-server-action
description: >-
  Use this skill when adding role-protected Next.js Server Actions ("use server")
  with pure domain input validation and PostgreSQL RLS defense-in-depth in
  The Five Factions.
---

# Adding a Role-Protected Next.js Server Action

Follow this procedure when adding server-side mutations for members, moderators, or administrators.

## Architecture & Conventions

- Keep pure input validation, parsing helpers, and TypeScript types in `frontend/src/features/<domain>/` with zero React or Supabase imports so they are cleanly unit-testable.
- Place `"use server"` functions in `frontend/src/app/<route>/actions.ts` (or sibling `*-actions.ts`).
- Enforce authentication (`supabase.auth.getUser()`) and role authorization (e.g., `isUserAdministrator` from `@/lib/admin`) explicitly in the Server Action before mutating database tables, using PostgreSQL RLS policies as defense-in-depth.
- Prefer soft deactivation (`is_active: false`) over `DELETE` when historical records (`task_assignments`, `evidence`) reference the entity (`tasks`, `factions`).
- Call `revalidatePath(...)` for all affected routes and return a structured `{ status: "success" | "error", message: string }` payload with user-facing Slovenian messages.

## Steps

1. Inspect the relevant user story in `docs/05-uporabniske-zgodbe.md`, table columns in `docs/03-podatkovni-model.md`, and RLS policies in `supabase/migrations/` (or via Supabase MCP).
2. Implement pure validation functions and types in `frontend/src/features/<domain>/`.
3. Implement Server Actions in `frontend/src/app/<route>/actions.ts` checking `getUser()` and role membership before running queries.
4. Connect the actions to a `"use client"` form component using `useActionState`.
5. Add Vitest unit tests for all validation functions using `.agents/skills/write-vitest-tests/SKILL.md`.

## Verification

Run from `frontend/`:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

All four commands must succeed with exit code `0`.
