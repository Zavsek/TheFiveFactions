import { afterEach, describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { verifyMcpApiKey } from "@/lib/mcp-auth";
import { GET as factionsGet } from "@/app/api/mcp/factions/route";
import {
  POST as tasksPost,
  PATCH as tasksPatch,
} from "@/app/api/mcp/tasks/route";

const originalKey = process.env.MCP_API_KEY;

afterEach(() => {
  if (originalKey === undefined) {
    delete process.env.MCP_API_KEY;
  } else {
    process.env.MCP_API_KEY = originalKey;
  }
});

describe("MCP API avtentikacija in zaščita končnih točk", () => {
  it("1. verifyMcpApiKey vrne 503, če MCP_API_KEY ni nastavljen", () => {
    delete process.env.MCP_API_KEY;
    const res = verifyMcpApiKey("Bearer nek-kljuc");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(503);
  });

  it("2. verifyMcpApiKey zavrne manjkajočo ali napačno glavo Authorization (401)", () => {
    process.env.MCP_API_KEY = "skrivni-mcp-kljuc";
    expect(verifyMcpApiKey(null)).toEqual({
      ok: false,
      status: 401,
      error: "Unauthorized",
    });
    expect(verifyMcpApiKey("Basic abc")).toEqual({
      ok: false,
      status: 401,
      error: "Unauthorized",
    });
    expect(verifyMcpApiKey("Bearer napacen-kljuc")).toEqual({
      ok: false,
      status: 401,
      error: "Unauthorized",
    });
  });

  it("3. verifyMcpApiKey potrdi ujemajoč Bearer žeton", () => {
    process.env.MCP_API_KEY = "skrivni-mcp-kljuc";
    expect(verifyMcpApiKey("Bearer skrivni-mcp-kljuc")).toEqual({ ok: true });
  });

  it("4. GET /api/mcp/factions zavrne neavtorizirano zahtevo s kodo 401", async () => {
    process.env.MCP_API_KEY = "skrivni-mcp-kljuc";
    const req = new NextRequest("http://127.0.0.1:3000/api/mcp/factions");
    const res = await factionsGet(req);
    expect(res.status).toBe(401);
  });

  it("5. POST /api/mcp/tasks zavrne zahtevo z napačnim ključem s kodo 401", async () => {
    process.env.MCP_API_KEY = "skrivni-mcp-kljuc";
    const req = new NextRequest("http://127.0.0.1:3000/api/mcp/tasks", {
      method: "POST",
      headers: { authorization: "Bearer napacen" },
      body: JSON.stringify({}),
    });
    const res = await tasksPost(req);
    expect(res.status).toBe(401);
  });

  it("6. PATCH /api/mcp/tasks zavrne neavtorizirano zahtevo s kodo 401", async () => {
    process.env.MCP_API_KEY = "skrivni-mcp-kljuc";
    const req = new NextRequest("http://127.0.0.1:3000/api/mcp/tasks", {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    const res = await tasksPatch(req);
    expect(res.status).toBe(401);
  });
});
