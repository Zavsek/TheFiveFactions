# Tehnični načrt 001: Preizkus za priporočilo ločine (`US-08`)

- **Specifikacija:** [spec.md](./spec.md)
- **Uporabljena skilla:** `.agents/skills/add-nextjs-feature-page/SKILL.md`, `.agents/skills/write-vitest-tests/SKILL.md`

## Preverjanje baze prek Supabase MCP

Pred zasnovo rešitve je bilo prek konfiguriranega lokalnega **Supabase MCP** strežnika (`http://127.0.0.1:54321/mcp`) izvedeno preverjanje trenutnega stanja sheme in podatkov:

1. **`list_tables` (`schemas: ["public"]`):** Potrdil je obstoj vseh 10 tabel (`profiles`, `roles`, `user_roles`, `factions`, `user_factions`, `tasks`, `task_assignments`, `evidence`, `evidence_reviews`, `notification_outbox`) z vključenim RLS.
2. **`execute_sql` (`select id, name, description, is_active from public.factions order by id;`):** Potrdil je vseh 5 aktivnih ločin v bazi (`1: Altruism`, `2: Intellect`, `3: Grit`, `4: Harmony`, `5: Verity`).

**Sklep iz MCP preverjanja:** Ker se vseh pet ločin ujema z obstoječo shemo in je priporočilo informativne narave brez trajnega zaklepanja uporabnika na eno ločino, nova SQL migracija ni potrebna.

## Arhitektura rešitve

1. **Čista domenska logika (`frontend/src/features/quiz/faction-quiz.ts`):**
   - Definira tipe (`FactionName`, `QuizOption`, `QuizQuestion`, `FactionMatchResult`, `QuizEvaluation`), konstanto `FACTIONS` ter `FACTION_QUIZ_QUESTIONS` (10 vprašanj, po 5 možnosti na vprašanje — vsaka ločina ima enako največjo možno vsoto točk `20`, zato so odstotki `0 %–100 %` primerljivi).
   - Funkcije `getUnansweredQuestionIds`, `validateQuizAnswers` in `evaluateFactionQuiz` delujejo brez zunanjih odvisnosti in omogočajo neposredno enotsko testiranje.
2. **Interaktivna klientska komponenta (`frontend/src/app/factions/quiz/faction-quiz-form.tsx`):**
   - `"use client"` komponenta z lokalnim stanjem odgovorov, sprotno oznako `Odgovorjeno: X / 10`, validacijo pred oddajo (`role="alert"`), prikazom rezultatov vseh 5 ločin z ikonami `FactionIcon` ter povezavami do proste izbire ločin (`/account/profile`, `/register`, `/factions`).
3. **Strežniška stran (`frontend/src/app/factions/quiz/page.tsx`):**
   - Next.js App Router Server Component z metapodatki in retro ogrodjem (`retro-site`, `retro-window`, `retro-titlebar`, `FactionsLogo`).
4. **Povezave v navigaciji:**
   - Dodana povezava `Preizkus` (`/factions/quiz`) v [frontend/src/app/page.tsx](../../../frontend/src/app/page.tsx), [frontend/src/app/factions/page.tsx](../../../frontend/src/app/factions/page.tsx) in [frontend/src/app/account/account-navigation.tsx](../../../frontend/src/app/account/account-navigation.tsx).
5. **Enotski testi (`frontend/tests/faction-quiz.test.ts`):**
   - Pokrijejo strukturo 10 vprašanj, validacijo praznih/nepopolnih/neveljavnih odgovorov, izračun odstotkov za vseh 5 ločin, padajoče razvrščanje ter *Divergent* priporočilo ob izenačenju.

## Načrt preverjanja

Iz mape `frontend/` se po končani implementaciji izvedejo vsi obvezni ukazi iz `AGENTS.md`:
- `npm run lint`
- `npm run typecheck`
- `npm run test:coverage`
- `npm run build`
