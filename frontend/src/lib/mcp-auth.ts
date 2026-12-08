import { timingSafeEqual } from "node:crypto";

export type McpAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

/**
 * Verifies the Bearer API key used by the project's MCP server.
 */
export function verifyMcpApiKey(authHeader: string | null): McpAuthResult {
  const expected = process.env.MCP_API_KEY?.trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "MCP API ključ ni konfiguriran na strežniku.",
    };
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const provided = authHeader.slice("Bearer ".length).trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  return { ok: true };
}
