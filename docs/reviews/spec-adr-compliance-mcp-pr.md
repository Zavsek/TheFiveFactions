# Pregled skladnosti s specifikacijami in ADR-ji (veja `MCP` vs `main`)

Pregled je bil izveden kot preizkus skilla [`.agents/skills/check-spec-adr-compliance/SKILL.md`](../../.agents/skills/check-spec-adr-compliance/SKILL.md) na spremembah `git diff --stat main...HEAD` (18 spremenjenih datotek, veja `MCP`).

## 1. Kratek povzetek

- **Skupna ocena:** **Delno skladno**
- **Pregledane spremembe:** `frontend/src/app/api/mcp/factions/route.ts`, `frontend/src/app/api/mcp/tasks/route.ts`, `frontend/src/lib/mcp-auth.ts`, `frontend/tests/mcp-api.test.ts`, `mcp-server/*`, `.mcp.json`, `.gemini/settings.json`, `AGENTS.md`, `README.md`.
- **Glavne pozitivne ugotovitve:**
  - Uporaba Next.js Route Handlers za zunanjo HTTP integracijo (`/api/mcp/*`) je skladna z **ADR-0004**.
  - Ponovna uporaba `validateTaskInput` in `validateTaskToggleInput` iz `frontend/src/features/admin/catalog-validation.ts` ter mehka deaktivacija (`is_active`) sta skladni z **`docs/specs/002-upravljanje-locin-in-nalog/spec.md`**.
  - V `.mcp.json` in `.gemini/settings.json` ni zapisanih skrivnosti — ključ se bere iz okoljske spremenljivke `FACTION_MCP_API_KEY`.

---

## 2. Odstopanja

### Odstopanje 1: Dostop prek skupnega `MCP_API_KEY` in `createAdminClient()` mimo RLS ter brez sledljivosti uporabnika (`created_by`)
- **Mesto v kodi:** `frontend/src/lib/mcp-auth.ts:10-36`, `frontend/src/app/api/mcp/factions/route.ts:6-14`, `frontend/src/app/api/mcp/tasks/route.ts:24-57,97-166,178-220`
- **Ustrezna zahteva ali ADR:**
  - `docs/02-funkcionalnosti-in-obseg.md` (vloga `Administrator` in prepoved prikritega spreminjanja zgodovine)
  - `docs/specs/002-upravljanje-locin-in-nalog/spec.md` (`AC4`: spremembe kataloga samo za `Administrator`, uveljavljeno prek aplikacije in RLS)
  - `docs/adr/0001-use-modular-monolit-nextjs.md` (zaščitene API končne točke morajo preverjati pravice in vhodne podatke)
- **Opis neskladnosti:** Končne točke `/api/mcp/*` preverjajo samo en skupen ključ `MCP_API_KEY`, nato pa uporabljajo `createAdminClient()` (ki obide RLS) in pri vstavljanju nalog ne zapišejo polja `created_by` ali revizijske sledi. Če pride do razkritja `MCP_API_KEY`, napadalec pridobi poln dostop do kataloga brez ločevanja pravic po uporabnikih ali omejitve hitrosti (*rate limiting*).
- **Predlagani popravek:** Dokumentirajte ali omejite MCP ključ kot administratorsko integracijsko vlogo (npr. ločen zapis v ADR), po potrebi dodajte revizijsko beleženje sprememb (ali neobveznega tehničnega uporabnika za `created_by`) in omejite dostop / uvedite rotacijo ter `rate limit` na `/api/mcp/*`.

### Odstopanje 2: Preuranjena pretvorba tipov pred validacijo v `POST /api/mcp/tasks`
- **Mesto v kodi:** `frontend/src/app/api/mcp/tasks/route.ts:130-146`
- **Ustrezna zahteva ali ADR:** `docs/adr/0004-use-nextjs-server-actions-and-route-handlers.md` (vsak zaščiten Route Handler mora strogo validirati vhodne podatke)
- **Opis neskladnosti:** `isActive: body.isActive === undefined ? true : Boolean(body.isActive)` pretvori tudi niz `"false"` v `true` (namesto da bi vrnil `400 Bad Request`). Čeprav MCP strežnik vhod predhodno validira z Zod, neposreden HTTP klic na `/api/mcp/tasks` z napačnim tipom ne bo zavrnjen.
- **Predlagani popravek:** Pred klicem `validateTaskInput` izrecno preverite `typeof body.isActive === "boolean"` (enako kot je že urejeno v `PATCH` na vrstici `200`) ter preverite `typeof body.factionId === "number"` in `typeof body.difficultyLevel === "number"`.

---

## 3. Nejasna ali manjkajoča dokumentacija

1. **Ni specifikacije za MCP strežnik in integracijo agenta:** V `docs/specs/` obstajata samo `001-preizkus-priporocilo-locine` in `002-upravljanje-locin-in-nalog`. Manjka specifikacija (npr. `003-mcp-server/spec.md`), ki bi opredelila, katere operacije sme MCP agent izvajati (branje ločin/nalog, ustvarjanje in deaktivacija nalog) ter katere operacije so mu izrecno prepovedane.
2. **Manjka ADR za ločen paket `mcp-server/` in Bearer `MCP_API_KEY` model:** `docs/adr/0001-use-modular-monolit-nextjs.md` opredeljuje enoten Next.js projekt brez ločenega API strežnika. Čeprav je `mcp-server/` le tanek `stdio` posrednik nad obstoječimi Next.js Route Handlers (in ne samostojen backend), ta arhitekturna odločitev še ni zapisana v `docs/adr/0007-*.md`.
3. **Nejasno je, ali naj `list_tasks` in `list_factions` prek MCP vračata tudi neaktivne zapise (`includeInactive=true`):** V obstoječih specifikacijah (`002`) to velja za `Administrator` pogled, ni pa eksplicitno potrjeno za zunanje agente.

---

## 4. Predlog za GitHub Issue

- **Naslov:** `docs/security: Poostri validacijo /api/mcp/tasks in dodaj ADR + specifikacijo za MCP integracijo`
- **Vsebina:**
  - Poostri preverjanje tipov (`factionId`, `difficultyLevel`, `isActive`) v `frontend/src/app/api/mcp/tasks/route.ts` (`POST`), da se nepravilni tipi zavrnejo z `400 Bad Request` (npr. niz `"false"` se ne sme pretvoriti v `true`).
  - Dodaj `docs/adr/0007-use-mcp-server-proxy.md` (zapis odločitve o ločenem `stdio` MCP posredniku in varnostnem modelu `MCP_API_KEY` nad `createAdminClient()`).
  - Dodaj kratko specifikacijo za obseg MCP orodij in revizijsko sledenje sprememb (`created_by` / dnevniki).
