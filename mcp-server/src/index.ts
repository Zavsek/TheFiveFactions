import path from "node:path";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FactionsApiClient, loadConfigFromEnv } from "./client.js";
import { createFactionsMcpServer } from "./server.js";

async function main() {
  const config = loadConfigFromEnv();
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  const apiClient = new FactionsApiClient(config);
  const server = createFactionsMcpServer(apiClient, repoRoot);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[the-five-factions-mcp] Povezan prek stdio (backend: ${config.baseUrl})`,
  );
}

main().catch((error) => {
  console.error("[the-five-factions-mcp] Napaka pri zagonu:", error);
  process.exit(1);
});
