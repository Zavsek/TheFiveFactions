import fs from "node:fs";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { FactionsApiClient } from "./client.js";

const FALLBACK_DATA_MODEL = `# Podatkovni model The Five Factions

Glavne tabele v shemi \`public\`:
- \`public.factions\` (id, name, description, is_active, created_at)
- \`public.tasks\` (id, faction_id -> factions.id, title, description, difficulty_level 1..10, estimated_minutes, is_active, created_by, created_at)
- \`public.user_factions\` (user_id, faction_id, rank_level 0..10, experience_points, current_streak_weeks, membership_status)
- \`public.task_assignments\` (id, user_id, task_id, week_start_date, due_date, status, completed_at)
- \`public.evidence\` in \`public.evidence_reviews\`
`;

function formatJsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function formatToolError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Nepričakovana napaka orodja.";
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: message,
      },
    ],
  };
}

export function createFactionsMcpServer(
  apiClient: FactionsApiClient,
  repoRoot: string = path.resolve(import.meta.dirname, "../.."),
): McpServer {
  const server = new McpServer({
    name: "the-five-factions-mcp-server",
    version: "1.0.0",
  });

  // 1. Tool (Read): Check backend health
  server.registerTool(
    "check_app_health",
    {
      title: "Preveri delovanje aplikacije",
      description:
        "Preveri, ali se zaledje aplikacije The Five Factions odziva (GET /api/health).",
      annotations: { readOnlyHint: true },
    },
    async () => {
      try {
        const health = await apiClient.checkHealth();
        return formatJsonResult(health);
      } catch (error) {
        return formatToolError(error);
      }
    },
  );

  // 2. Tool (Read): List factions
  server.registerTool(
    "list_factions",
    {
      title: "Seznam ločin",
      description:
        "Pridobi seznam vseh ločin (factions) in njihovih ID-jev ter opisov iz aplikacijskega API-ja.",
      inputSchema: {
        includeInactive: z
          .boolean()
          .optional()
          .default(false)
          .describe("Če je true, vključi tudi neaktivne ločine."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ includeInactive }) => {
      try {
        const data = await apiClient.listFactions(includeInactive);
        return formatJsonResult(data);
      } catch (error) {
        return formatToolError(error);
      }
    },
  );

  // 3. Tool (Read): List tasks with optional filters
  server.registerTool(
    "list_tasks",
    {
      title: "Seznam nalog",
      description:
        "Prebere naloge iz kataloga z možnostjo filtriranja po ID-ju ločine, težavnosti (1–10) in aktivnosti.",
      inputSchema: {
        factionId: z
          .number()
          .int()
          .min(1)
          .max(32767)
          .optional()
          .describe("ID ločine za filtriranje (npr. 1 za Altruism)."),
        difficulty: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Težavnostna stopnja naloge med 1 in 10."),
        includeInactive: z
          .boolean()
          .optional()
          .default(false)
          .describe("Če je true, prikaže tudi deaktivirane naloge."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .default(20)
          .describe("Največje število vrnjenih nalog (1–100)."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ factionId, difficulty, includeInactive, limit }) => {
      try {
        const data = await apiClient.listTasks({
          factionId,
          difficulty,
          includeInactive,
          limit,
        });
        return formatJsonResult(data);
      } catch (error) {
        return formatToolError(error);
      }
    },
  );

  // 4. Tool (Write): Create a new task
  server.registerTool(
    "create_task",
    {
      title: "Ustvari novo nalogo",
      description:
        "Ustvari novo tedensko nalogo v katalogu za izbrano ločino prek POST /api/mcp/tasks.",
      inputSchema: {
        factionId: z
          .number()
          .int()
          .min(1)
          .max(32767)
          .describe("ID obstoječe ločine (najprej preveri z list_factions)."),
        title: z
          .string()
          .trim()
          .min(1)
          .max(160)
          .describe("Kratek naslov naloge (1–160 znakov)."),
        description: z
          .string()
          .trim()
          .min(1)
          .max(2000)
          .describe("Natančen opis naloge za člana (1–2000 znakov)."),
        difficultyLevel: z
          .number()
          .int()
          .min(1)
          .max(10)
          .describe("Težavnostna stopnja naloge (1–10)."),
        estimatedMinutes: z
          .number()
          .int()
          .min(1)
          .max(1440)
          .nullable()
          .optional()
          .describe("Neobvezen predvideni čas trajanja v minutah (1–1440)."),
        isActive: z
          .boolean()
          .optional()
          .default(true)
          .describe("Ali je naloga takoj aktivna za prihodnje dodeljevanje."),
      },
      annotations: { readOnlyHint: false },
    },
    async ({
      factionId,
      title,
      description,
      difficultyLevel,
      estimatedMinutes,
      isActive,
    }) => {
      try {
        const data = await apiClient.createTask({
          factionId,
          title,
          description,
          difficultyLevel,
          estimatedMinutes: estimatedMinutes ?? null,
          isActive,
        });
        return formatJsonResult(data);
      } catch (error) {
        return formatToolError(error);
      }
    },
  );

  // 5. Tool (Write): Activate or deactivate an existing task (soft toggle)
  server.registerTool(
    "set_task_active",
    {
      title: "Aktiviraj ali deaktiviraj nalogo",
      description:
        "Preklopi status is_active obstoječe naloge (mehka deaktivacija brez brisanja zgodovine) prek PATCH /api/mcp/tasks.",
      inputSchema: {
        taskId: z
          .string()
          .uuid()
          .describe("UUID naloge, katere status želite spremeniti."),
        isActive: z
          .boolean()
          .describe("true za aktivacijo ali false za deaktivacijo naloge."),
      },
      annotations: { readOnlyHint: false },
    },
    async ({ taskId, isActive }) => {
      try {
        const data = await apiClient.setTaskActive({ taskId, isActive });
        return formatJsonResult(data);
      } catch (error) {
        return formatToolError(error);
      }
    },
  );

  // Resource 1: Data model markdown from docs/03-podatkovni-model.md
  server.registerResource(
    "data-model",
    "factions://docs/data-model",
    {
      title: "Podatkovni model The Five Factions",
      description:
        "Opis tabel, relacij in omejitev podatkovne baze iz docs/03-podatkovni-model.md.",
      mimeType: "text/markdown",
    },
    async (uri) => {
      const docPath = path.join(repoRoot, "docs", "03-podatkovni-model.md");
      let text = FALLBACK_DATA_MODEL;
      try {
        if (fs.existsSync(docPath)) {
          text = fs.readFileSync(docPath, "utf8");
        }
      } catch {
        text = FALLBACK_DATA_MODEL;
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/markdown",
            text,
          },
        ],
      };
    },
  );

  // Resource 2: API & MCP usage overview
  server.registerResource(
    "api-overview",
    "factions://docs/api-overview",
    {
      title: "Pregled API končnih točk in pravil za agenta",
      description:
        "Pregled končnih točk zaledja, avtentikacije (MCP_API_KEY) in priporočenega zaporedja orodij.",
      mimeType: "text/markdown",
    },
    async (uri) => {
      const text = `# The Five Factions — Pregled API-ja za MCP

## Avtentikacija
- Vse zaščitene končne točke (\`/api/mcp/*\`) zahtevajo glavo \`Authorization: Bearer <MCP_API_KEY>\`.
- MCP strežnik prebere ključ iz okoljske spremenljivke \`FACTION_MCP_API_KEY\`, osnovni URL pa iz \`FACTION_API_BASE_URL\`.

## Končne točke zaledja
- \`GET /api/health\` — javno preverjanje delovanja aplikacije.
- \`GET /api/mcp/factions\` — branje ločin (opcijsko \`?includeInactive=true\`).
- \`GET /api/mcp/tasks\` — branje kataloga nalog (\`factionId\`, \`difficulty\`, \`includeInactive\`, \`limit\`).
- \`POST /api/mcp/tasks\` — dodajanje nove naloge z validacijo (\`validateTaskInput\`).
- \`PATCH /api/mcp/tasks\` — aktivacija ali mehka deaktivacija naloge (\`is_active\`), ki ohranja zgodovino.

## Priporočeni delovni tok za agenta
1. Najprej preberi \`list_factions\`, da pridobiš veljavne ID-je ločin.
2. Preveri obstoječe naloge z \`list_tasks\`, da preprečiš podvajanje.
3. Ustvari novo nalogo z \`create_task\` in po potrebi upravljaj status z \`set_task_active\`.
`;

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/markdown",
            text,
          },
        ],
      };
    },
  );

  return server;
}
