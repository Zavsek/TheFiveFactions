import { describe, it, expect } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { FactionsApiClient, type FetchLike } from "../src/client.js";
import { createFactionsMcpServer } from "../src/server.js";

const SAMPLE_TASK_ID = "11111111-2222-4333-8444-555555555555";

function createMockSetup() {
  const calls: Array<{ url: string; method: string; auth?: string; body?: unknown }> = [];
  let createdActive = true;

  const mockFetch: FetchLike = async (input, init) => {
    const url = typeof input === "string" ? input : input.toString();
    const method = init?.method ?? "GET";
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body =
      typeof init?.body === "string" ? JSON.parse(init.body) : undefined;

    calls.push({ url, method, auth: headers.Authorization, body });

    if (url.endsWith("/api/health")) {
      return new Response(
        JSON.stringify({ status: "ok", app: "the-five-factions" }),
        { status: 200 },
      );
    }

    if (url.includes("/api/mcp/factions")) {
      return new Response(
        JSON.stringify({
          factions: [
            { id: 1, name: "Altruism", description: "Help others", is_active: true },
            { id: 2, name: "Intellect", description: "Pursue knowledge", is_active: true },
          ],
        }),
        { status: 200 },
      );
    }

    if (url.includes("/api/mcp/tasks") && method === "GET") {
      return new Response(
        JSON.stringify({
          count: 1,
          tasks: [
            {
              id: SAMPLE_TASK_ID,
              faction_id: 2,
              faction_name: "Intellect",
              title: "Preberi članek",
              description: "Povzemi ključne ugotovitve.",
              difficulty_level: 3,
              estimated_minutes: 25,
              is_active: createdActive,
            },
          ],
        }),
        { status: 200 },
      );
    }

    if (url.includes("/api/mcp/tasks") && method === "POST") {
      createdActive = Boolean((body as { isActive?: boolean })?.isActive ?? true);
      return new Response(
        JSON.stringify({
          task: {
            id: SAMPLE_TASK_ID,
            faction_id: (body as { factionId: number }).factionId,
            title: (body as { title: string }).title,
            description: (body as { description: string }).description,
            difficulty_level: (body as { difficultyLevel: number }).difficultyLevel,
            estimated_minutes: (body as { estimatedMinutes?: number | null }).estimatedMinutes ?? null,
            is_active: createdActive,
          },
        }),
        { status: 201 },
      );
    }

    if (url.includes("/api/mcp/tasks") && method === "PATCH") {
      createdActive = Boolean((body as { isActive: boolean }).isActive);
      return new Response(
        JSON.stringify({
          task: {
            id: (body as { taskId: string }).taskId,
            faction_id: 2,
            title: "Nova naloga",
            description: "Opis nove naloge",
            difficulty_level: 4,
            estimated_minutes: 30,
            is_active: createdActive,
          },
        }),
        { status: 200 },
      );
    }

    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  };

  return { mockFetch, calls };
}

async function connectTestClient(mockFetch: FetchLike) {
  const apiClient = new FactionsApiClient(
    { baseUrl: "http://127.0.0.1:3000", apiKey: "test-mcp-secret" },
    mockFetch,
  );
  const server = createFactionsMcpServer(apiClient);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { server, client };
}

describe("The Five Factions MCP strežnik", () => {
  it("1. registrira vseh 5 orodij za branje in pisanje", async () => {
    const { mockFetch } = createMockSetup();
    const { client, server } = await connectTestClient(mockFetch);

    const { tools } = await client.listTools();
    const names = tools.map((tool) => tool.name).sort();
    expect(names).toEqual([
      "check_app_health",
      "create_task",
      "list_factions",
      "list_tasks",
      "set_task_active",
    ]);

    await client.close();
    await server.close();
  });

  it("2. izpostavi vira factions://docs/data-model in factions://docs/api-overview", async () => {
    const { mockFetch } = createMockSetup();
    const { client, server } = await connectTestClient(mockFetch);

    const { resources } = await client.listResources();
    const uris = resources.map((resource) => resource.uri).sort();
    expect(uris).toEqual([
      "factions://docs/api-overview",
      "factions://docs/data-model",
    ]);

    const dataModel = await client.readResource({
      uri: "factions://docs/data-model",
    });
    expect(dataModel.contents[0]).toMatchObject({
      mimeType: "text/markdown",
    });
    expect((dataModel.contents[0] as { text: string }).text).toContain("factions");

    await client.close();
    await server.close();
  });

  it("3. izvede večstopenjsko nalogo z več klici orodij in Bearer avtentikacijo", async () => {
    const { mockFetch, calls } = createMockSetup();
    const { client, server } = await connectTestClient(mockFetch);

    const factionsRes = await client.callTool({
      name: "list_factions",
      arguments: { includeInactive: false },
    });
    const factionsJson = JSON.parse(
      (factionsRes.content as Array<{ text: string }>)[0].text,
    );
    expect(factionsJson.factions).toHaveLength(2);

    const tasksRes = await client.callTool({
      name: "list_tasks",
      arguments: { factionId: 2, limit: 10 },
    });
    const tasksJson = JSON.parse(
      (tasksRes.content as Array<{ text: string }>)[0].text,
    );
    expect(tasksJson.count).toBe(1);

    const createRes = await client.callTool({
      name: "create_task",
      arguments: {
        factionId: 2,
        title: "Preučevanje ADR zapisov",
        description: "Preberi vse ADR datoteke v mapi docs/adr/ in napiši povzetek.",
        difficultyLevel: 4,
        estimatedMinutes: 30,
      },
    });
    const createdJson = JSON.parse(
      (createRes.content as Array<{ text: string }>)[0].text,
    );
    expect(createdJson.task.id).toBe(SAMPLE_TASK_ID);
    expect(createdJson.task.is_active).toBe(true);

    const toggleRes = await client.callTool({
      name: "set_task_active",
      arguments: { taskId: SAMPLE_TASK_ID, isActive: false },
    });
    const toggledJson = JSON.parse(
      (toggleRes.content as Array<{ text: string }>)[0].text,
    );
    expect(toggledJson.task.is_active).toBe(false);

    expect(calls).toHaveLength(4);
    expect(calls.every((call) => call.auth === "Bearer test-mcp-secret")).toBe(true);

    await client.close();
    await server.close();
  });

  it("4. zavrne neveljavne argumente prek Zod validacije pred klicem backenda", async () => {
    const { mockFetch, calls } = createMockSetup();
    const { client, server } = await connectTestClient(mockFetch);

    const badCreate = await client.callTool({
      name: "create_task",
      arguments: {
        factionId: 1,
        title: "Test",
        description: "Opis",
        difficultyLevel: 99,
      },
    });
    expect(badCreate.isError).toBe(true);

    const badToggle = await client.callTool({
      name: "set_task_active",
      arguments: { taskId: "ni-veljaven-uuid", isActive: false },
    });
    expect(badToggle.isError).toBe(true);
    expect(calls).toHaveLength(0);

    await client.close();
    await server.close();
  });
});
