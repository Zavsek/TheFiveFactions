# AGENTS.md — The Five Factions

Navodila za kodirne agente (**Google Antigravity** in **Gemini CLI**) pri delu na projektu **The Five Factions** (Next.js 16 modularni monolit + Supabase).

## 1. Ukazi (namestitev, zagon, preverjanje)

Ukazi `npm` se izvajajo v mapi `frontend/`, ukazi `npx supabase` pa v korenski mapi repozitorija.

### Frontend & Next.js strežniška logika (`frontend/`)
- **Namestitev odvisnosti:** `npm ci`
- **Razvojni strežnik:** `npm run dev` (http://127.0.0.1:3000)
- **Lint (ESLint):** `npm run lint`
- **Preverjanje tipov (TypeScript):** `npm run typecheck`
- **Enotski testi (Vitest):** `npm test`
- **Testi s pokritostjo kode:** `npm run test:coverage`
- **Produkcijska gradnja:** `npm run build` (`next build --webpack`)

### Backend / podatkovna baza (`supabase/` iz korena repozitorija)
- **Lokalni zagon (Docker):** `npx supabase start`
- **Status lokalnih storitev:** `npx supabase status`
- **Zaustavitev:** `npx supabase stop`
- **Izvedba novih lokalnih migracij:** `npx supabase migration up`
- **MCP strežnik:** lokalni Supabase izpostavlja MCP na `http://127.0.0.1:54321/mcp` (konfigurirano v `.mcp.json` in `.gemini/settings.json` brez žetonov v kodi)

## 2. Struktura projekta

```text
.agents/skills/            Ponovljivi postopki (skills) za agente
.agents/hooks.json         Antigravity varnostni in lint hooki (.agents/hooks/)
.gemini/settings.json      Gemini CLI konfiguracija (Supabase MCP + hooki)
.geminiignore              Izključitev občutljivih datotek (.env*, ključi)
.mcp.json                  MCP strežnika (`supabase` in `the-five-factions` brez skrivnosti)
.github/workflows/         CI/CD cevovod (lint, test, build, deploy)
docs/                      Analiza, podatkovni model, zgodbe, ADR-ji, specifikacije
  adr/                     Arhitekturne odločitve (0001–0006 + predloga)
  specs/                   Specifikacijski tok (spec.md, plan.md, tasks.md)
  wireframes/              Žični modeli zaslonov
frontend/                  Next.js 16 App Router (UI + Server Actions + Route Handlers)
  src/app/                 Strani, postavitve, Server Actions in API rute (/api/*)
  src/components/          Skupne UI komponente (FactionIcon, FactionsLogo)
  src/features/            Čista domenska logika in validacije (npr. auth/)
  src/lib/                 Supabase odjemalci (client/server/admin), tasks, email
  tests/                   Vitest enotski testi in mocki (tests/mocks/)
mcp-server/                Lasten TypeScript MCP strežnik za uporabo aplikacije
supabase/                  PostgreSQL migracije, Auth e-poštne predloge, config.toml
```

## 3. Dokumentacija in kdaj jo prebrati

- `docs/05-uporabniske-zgodbe.md` — **obvezno preberi** pred načrtovanjem ali implementacijo nove funkcionalnosti (sprejemni kriteriji US-01 do US-15).
- `docs/03-podatkovni-model.md` — preberi pred kakršnokoli spremembo SQL poizvedb, tabel ali Supabase RPC klicev.
- `docs/04-arhitektura-in-tehnoloski-sklad.md` in `docs/adr/*.md` — preberi pred arhitekturnimi spremembami ali dodajanjem novih knjižnic/vzorcev.
- `docs/02-funkcionalnosti-in-obseg.md` — preberi za preverjanje vlog (`Member`, `Moderator`, `Administrator`) in omejitev.
- `docs/specs/<nnn>-<ime>/` — pri razvoju po specifikacijskem toku preberi `spec.md`, `plan.md` in `tasks.md` pred pisanjem kode.

## 4. Konvencije kodiranja in poimenovanja

- **Jezik:** koda, tipi, funkcije in komentarji v angleščini; uporabniški vmesnik (besedila, napake, oznake) in dokumentacija v slovenščini.
- **Imena datotek:** `kebab-case` (npr. `registration-validation.ts`, `faction-icon.tsx`, `tasks-logic.test.ts`).
- **Next.js App Router:** strani privzeto kot Server Components; interaktivne obrazce in stanje loči v manjše `"use client"` komponente.
- **Domenska logika:** čisto poslovno logiko in validacije loči v `frontend/src/features/<domena>/` ali `frontend/src/lib/`, da je enostavno testirljiva brez Supabase/DOM odvisnosti.
- **Strežniške akcije:** zaščitene mutacije (`"use server"`) naj validirajo vnos v `features/`, izrecno preverijo avtentikacijo in vlogo (poleg RLS) ter uporabljajo mehko deaktivacijo (`is_active: false`) za ohranitev zgodovine (glej `.agents/skills/add-server-action/SKILL.md`).
- **TypeScript:** strogi način (`strict: true`), brez `any`; uporabi `@/*` alias za uvoze iz `frontend/src/`.
- **Oblikovanje:** Tailwind CSS v4 in obstoječi retro razredi iz `frontend/src/app/globals.css` (`retro-site`, `retro-window`, `retro-titlebar`, `retro-panel`, `retro-paper`, `retro-button`, `retro-nav-link`, `retro-input`).
- **Testi:** Vitest datoteke v `frontend/tests/*.test.ts`; za strežniške module, ki uvažajo `server-only`, konfiguracija `frontend/vitest.config.mts` že uporablja `tests/mocks/server-only.ts`.

## 5. Obvezna preverjanja pred oddajo

Pred vsakim commitom ali oddajo spremembe **mora** agent v mapi `frontend/` zagnati in potrditi uspeh vseh treh ukazov (izhodna koda `0`):

1. `npm run lint`
2. `npm run typecheck`
3. `npm test` (pri večjih spremembah tudi `npm run build`)

Če katerikoli korak pade, mora agent napako odpraviti pred zaključkom naloge. Delaj vedno v ločeni veji in spremembe združuj v `main` prek Pull Requesta.

## 6. Zaščitene datoteke in varnostne omejitve

Agent **NE SME** spreminjati naslednjih datotek ali map brez izrecne potrditve uporabnika:
- `supabase/migrations/` (obstoječe že izvedene migracije se nikoli ne prepisujejo; nove se dodajo le po potrditvi),
- `.github/workflows/` (CI/CD cevovod),
- `supabase/config.toml` in produkcijske konfiguracije,
- datoteke z okoljskimi spremenljivkami in skrivnostmi (`.env`, `.env.local`, `frontend/.env*`, `supabase/.env*`, `frontend/.vercel/`).

### Varnostna pravila (senzorji in omejitve)
- **Prepovedan dostop do skrivnosti:** agent nikoli ne bere, ne izpisuje in ne commita datotek `.env*`, zasebnih ključev (`*.pem`, `*.key`) ali žetonov (`VERCEL_TOKEN`, `SUPABASE_SECRET_KEY`).
- **Prepovedani nevarni ukazi:** agent nikoli ne izvaja destruktivnih ukazov, kot so `rm -rf`, `Remove-Item -Recurse -Force` izven začasnih build map, `git push --force`, `git reset --hard`, `npx supabase db reset` ali `DROP TABLE` na oddaljeni bazi.
- **Varnostne nastavitve in hooki:** konfigurirani so v `.agents/hooks.json`, `.gemini/settings.json` in `.geminiignore`, ki samodejno preverijo spremenjeno kodo z ESLintom ter blokirajo dostop do skrivnosti in nevarne ukaze.
