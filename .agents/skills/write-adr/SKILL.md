---
name: write-adr
description: >-
  Use this skill when recording a significant architectural or technical decision
  for The Five Factions as a new ADR file in docs/adr/.
---

# Writing an Architectural Decision Record (ADR)

Follow this procedure whenever introducing a significant architectural, tooling, or structural decision.

## Steps

1. List existing files in `docs/adr/` to find the highest 4-digit sequence number (currently `0001`–`0006`).
2. Read `docs/adr/adr-template.md` and use its exact section structure:
   - `# <short title>`
   - `## Context and Problem Statement`
   - `## Considered Options`
   - `## Decision Outcome` (with `### Consequences`: Good / Bad)
3. Create `docs/adr/<NNNN>-<kebab-case-title>.md` using the next sequential 4-digit number (e.g., `0007-...md`).
4. Keep the decision concrete, naming affected files, directories, or tools in this repository.
5. Do not edit or renumber existing ADR files unless explicitly asked.

## Verification

- Confirm the new file follows `NNNN-<slug>.md` naming and matches all required sections from `docs/adr/adr-template.md`.
- Confirm markdown links and formatting are clean.
