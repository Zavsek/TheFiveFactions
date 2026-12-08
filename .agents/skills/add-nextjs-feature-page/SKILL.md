---
name: add-nextjs-feature-page
description: >-
  Use this skill when creating a new Next.js App Router page, interactive client
  component, and accompanying pure domain logic module in The Five Factions.
---

# Adding a Next.js Feature Page

Follow this procedure when implementing a new user-facing page or feature in `frontend/`.

## Architecture & Conventions

- Keep pure business logic, types, and calculations in `frontend/src/features/<feature>/<module>.ts` with zero React or Supabase imports so it is cleanly unit-testable.
- Create the route in `frontend/src/app/<route>/page.tsx` as a Server Component exporting `metadata: Metadata` (with Slovenian title/description).
- Place interactive state and forms in a sibling Client Component (`"use client"`) named `<feature>-<role>.tsx` in `kebab-case`.
- Reuse the project's retro visual classes from `frontend/src/app/globals.css`:
  `retro-site`, `retro-window`, `retro-titlebar`, `retro-panel`, `retro-paper`, `retro-button`, `retro-nav-link`, `retro-input`, `retro-label`.
- Reuse shared branding components from `frontend/src/components/` (`FactionsLogo`, `FactionIcon`).
- Write all UI labels, headings, validation errors, and buttons in Slovenian.
- Do not use Next.js generated `LayoutProps` or `export const dynamic = "force-static"` on pages that read runtime `searchParams` or cookies.

## Steps

1. Read the relevant user story in `docs/05-uporabniske-zgodbe.md` and any spec in `docs/specs/`.
2. Implement pure domain logic and TypeScript types in `frontend/src/features/<feature>/`.
3. Build the interactive `"use client"` component (if needed) with accessible labels (`htmlFor`, `aria-live`, `role="alert"`/`role="status"`).
4. Create `frontend/src/app/<route>/page.tsx` and wire navigation links from existing pages (e.g., `/`, `/factions`, or `/account`) so users can reach the new page.
5. Add unit tests for the domain logic using the `write-vitest-tests` skill.

## Verification

Run from `frontend/`:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

All four commands must succeed with exit code `0`.
