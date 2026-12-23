2# MCP strežnik za The Five Factions (`mcp-server/`)

Lastni strežnik po protokolu **Model Context Protocol (MCP)**, zgrajen z uradnim paketom [`@modelcontextprotocol/sdk`](https://github.com/modelcontextprotocol/typescript-sdk) (TypeScript). Kodirnemu agentu omogoča, da poleg pisanja kode tudi neposredno uporablja aplikacijo prek njenega obstoječega REST API-ja (`/api/health`, `/api/mcp/factions`, `/api/mcp/tasks`).

---

## 1. Avtentikacija in okoljske spremenljivke

MCP strežnik dostopa do zaščitenih backend končnih točk `/api/mcp/*` s pomočjo API ključa v glavi `Authorization: Bearer <MCP_API_KEY>`, ki ga strežnik in zaledje prebereta iz okoljskih spremenljivk (**nikoli iz repozitorija**):

1. **Backend (`frontend/.env.local` oziroma okoljske spremenljivke na Vercelu):**
   ```dotenv
   MCP_API_KEY=izberi-mocen-nakljucen-zeton
   ```
2. **MCP strežnik (okoljske spremenljivke lupine ali lokalna `.env`):**
   ```powershell
   $env:FACTION_API_BASE_URL = "http://127.0.0.1:3000"   # ali https://the-five-factions.vercel.app
   $env:FACTION_MCP_API_KEY  = "izberi-mocen-nakljucen-zeton"
   ```
   *(Primer nastavitev je v [`mcp-server/.env.example`](.env.example).)*

---

## 2. Namestitev, gradnja in zagon

V mapi `mcp-server/`:

```powershell
npm ci
npm run build
```

Za lokalno testiranje in ročni zagon (prek `stdio`):

```powershell
npm start
```

Zagon avtomatiziranih testov MCP strežnika:

```powershell
npm test
```

> [!NOTE]
> Strežnik je že dodan v korensko konfiguracijo [`.mcp.json`](../.mcp.json) in [`.gemini/settings.json`](../.gemini/settings.json) kot strežnik **`the-five-factions`** (`node mcp-server/dist/index.js`), zato ga **Google Antigravity** in **Gemini CLI** samodejno zaznata in zaženeta ob odprtju projekta.

---

## 3. Orodja (*Tools*) in viri (*Resources*)

### Orodja (5 orodij: 3 za branje, 2 za pisanje)

| Orodje | Vrsta | Opis | Argumenti in Zod validacija |
| --- | --- | --- | --- |
| `check_app_health` | Branje | Preveri odzivnost aplikacije (`GET /api/health`). | Brez obveznih argumentov. |
| `list_factions` | Branje | Pridobi seznam ločin, opisov in njihovih ID-jev (`GET /api/mcp/factions`). | `includeInactive?: boolean` (privzeto `false`). |
| `list_tasks` | Branje | Prebere naloge iz kataloga z opcijskimi filtri (`GET /api/mcp/tasks`). | `factionId?` (`1..32767`), `difficulty?` (`1..10`), `includeInactive?`, `limit?` (`1..100`, privzeto `20`). |
| `create_task` | Pisanje | Ustvari novo tedensko nalogo v katalogu (`POST /api/mcp/tasks`). | `factionId` (`int 1..32767`), `title` (`1..160`), `description` (`1..2000`), `difficultyLevel` (`int 1..10`), `estimatedMinutes?` (`int 1..1440 \| null`), `isActive?`. |
| `set_task_active` | Pisanje | Aktivira ali mehko deaktivira obstoječo nalogo brez brisanja zgodovine (`PATCH /api/mcp/tasks`). | `taskId` (veljaven UUID), `isActive` (`boolean`). |

### Viri (*Resources* – 2 vira)

| URI | MIME tip | Vsebina |
| --- | --- | --- |
| `factions://docs/data-model` | `text/markdown` | Celoten opis podatkovnega modela iz [`docs/03-podatkovni-model.md`](../docs/03-podatkovni-model.md). |
| `factions://docs/api-overview` | `text/markdown` | Pregled backend končnih točk, avtentikacije in priporočenega zaporedja klicev za agenta. |

---

## 4. Primer uporabe z agentom (več klicev orodij)

**Naloga za agenta:**  
> *"Preveri podatkovni model, poglej obstoječe naloge za ločino `Intellect`, nato dodaj novo nalogo za branje ADR zapisov težavnosti 4 (30 min) in jo po testu varno deaktiviraj."*

**Zaporedje klicev agenta prek MCP strežnika `the-five-factions`:**

1. `readResource("factions://docs/data-model")` — agent prebere strukturo tabel `factions` in `tasks`.
2. `callTool("list_factions", {})` — pridobi seznam ločin in ugotovi, da ima `Intellect` ID **`2`**.
3. `callTool("list_tasks", { factionId: 2, limit: 5 })` — preveri obstoječe naloge za `Intellect`, da ne ustvari podvojene naloge.
4. `callTool("create_task", { factionId: 2, title: "Preučevanje ADR zapisov", description: "Preberi vse ADR datoteke v docs/adr/ in zapiši povzetek ključnih odločitev.", difficultyLevel: 4, estimatedMinutes: 30 })` — ustvari nalogo in prejme njen UUID.
5. `callTool("set_task_active", { taskId: "<nov-uuid>", isActive: false })` — mehko deaktivira testno nalogo brez posega v zgodovino.
