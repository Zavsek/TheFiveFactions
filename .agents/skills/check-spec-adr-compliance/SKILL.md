---
name: check-spec-adr-compliance
description: >-
  Use this skill to review a pull request or branch diff against The Five
  Factions specifications (docs/specs/, docs/02–05) and Architectural Decision
  Records (docs/adr/) and produce a structured compliance report or draft a
  GitHub issue when discrepancies are found.
---

# Spec and ADR Compliance Review

Follow this procedure after a pull request is merged into `main` or when
reviewing a pull request diff before/after merge.

## Steps

1. **Collect the PR / branch diff**:
   - For a pull request number: `gh pr view <PR> --json title,files,body` and `gh pr diff <PR>`.
   - For a local branch against `main`: `git diff --stat main...HEAD` and `git diff main...HEAD`.
   - For a merged commit: `git show --stat <MERGE_SHA>` and `git show <MERGE_SHA>`.
2. **Identify and read relevant documentation**:
   - Specifications: `docs/02-funkcionalnosti-in-obseg.md`, `docs/03-podatkovni-model.md`, `docs/04-arhitektura-in-tehnoloski-sklad.md`, `docs/05-uporabniske-zgodbe.md`, and matching folders in `docs/specs/*/spec.md`, `plan.md`, `tasks.md`.
   - Architecture decisions: all relevant files in `docs/adr/0001-*.md` through the highest numbered ADR.
3. **Compare changed code against requirements and ADRs**:
   - Check module boundaries, chosen stack, database schema, authentication/authorization rules, Server Actions vs Route Handlers, UI conventions, and acceptance criteria.
   - Do not assume compliance where documentation is silent or ambiguous.
4. **Produce a structured report in Slovenian**:
   - **Kratek povzetek**: overall status (`Skladno`, `Delno skladno`, or `Neskladno`) and scope of reviewed changes.
   - **Odstopanja**: for every deviation list:
     - **Mesto v kodi** (exact file path and line range),
     - **Ustrezna zahteva ali ADR** (e.g., `ADR-0001`, `US-04`, `spec.md`),
     - **Opis neskladnosti**,
     - **Predlagani popravek**.
   - **Nejasna ali manjkajoča dokumentacija**: explicitly mark every change where compliance cannot be judged because a specification or ADR is missing, outdated, or unclear.
   - **Predlog za GitHub Issue**: if any deviation is found, draft a concise GitHub Issue title and body (ready to open with `gh issue create`).

## Verification

- Confirm every cited file path, line number, requirement ID, and ADR number exists in the repository.
- Confirm missing or ambiguous documentation is explicitly labeled instead of silently skipped.
- Confirm no secrets or `.env` values are included in the report or issue body.
