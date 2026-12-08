# Tehnični načrt 002: Upravljanje ločin in nalog (`US-13`)

- **Specifikacija:** [spec.md](./spec.md)
- **Uporabljeni skilli:** `.agents/skills/add-nextjs-feature-page/SKILL.md`, `.agents/skills/add-server-action/SKILL.md`, `.agents/skills/write-vitest-tests/SKILL.md`

## Preverjanje baze prek Supabase MCP

Pred zasnovo je bilo prek lokalnega **Supabase MCP** strežnika (`http://127.0.0.1:54321/mcp`) z orodjem `execute_sql` preverjeno obstoječe stanje vlog in kataloga:

- `select r.id, r.name, (select count(*) from public.tasks) as task_count, (select count(*) from public.factions) as faction_count from public.roles r order by r.id;`
  - Potrjene vloge: `Member`, `Moderator`, `Administrator`.
  - Potrjenih `5` ločin in `100` nalog v katalogu.
- V `supabase/migrations/20261109160000_initial_schema.sql` že obstajajo RLS politike `"Administrators manage factions"` in `"Administrators manage tasks"` ter `grant select, insert, update, delete` za vlogo `Administrator`.

**Sklep:** Nova SQL migracija ni potrebna.

## Arhitektura rešitve

1. **Čista domenska validacija (`frontend/src/features/admin/catalog-validation.ts`):**
   - Tip `AdminActionState` ter validacijske funkcije `parseOptionalMinutes`, `validateFactionUpdate`, `validateTaskInput` in `validateTaskToggleInput`.
2. **Preverjanje administratorske vloge (`frontend/src/lib/admin.ts`):**
   - Funkcija `isUserAdministrator(supabase, userId)` preveri, ali ima uporabnik v `public.user_roles` dodeljeno vlogo `Administrator`.
3. **Strežniške akcije (`frontend/src/app/account/admin/actions.ts`):**
   - `"use server"` akcije `updateFactionAction`, `createTaskAction`, `updateTaskAction` in `toggleTaskActiveAction` s strežniško avtentikacijo in avtorizacijo (`requireAdmin()`), obravnavo podvojenih imen ločin (`23505`) ter osveževanjem poti z `revalidatePath`.
4. **Uporabniški vmesnik (`/account/admin`):**
   - `frontend/src/app/account/admin/page.tsx`: strežniška stran z zaščito dostopa.
   - `frontend/src/app/account/admin/admin-catalog-manager.tsx`: interaktivni pregled in urejanje ločin, obrazec za dodajanje nove naloge ter filtriran seznam nalog z urejanjem in aktivacijo/deaktivacijo.
5. **Navigacija:**
   - V `frontend/src/app/account/account-navigation.tsx` in `frontend/src/app/account/page.tsx` dodana povezava `Upravljanje` (`/account/admin`), vidna izključno administratorjem.
6. **Enotski testi (`frontend/tests/admin-catalog.test.ts`):**
   - 11 enotskih testov za validacijo ločin, nalog, meja težavnosti/časa ter preklopa aktivnosti.

## Načrt preverjanja

Iz mape `frontend/`:
- `npm run lint`
- `npm run typecheck`
- `npm run test:coverage`
- `npm run build`
