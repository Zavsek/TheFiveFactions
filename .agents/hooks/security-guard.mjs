import fs from "node:fs";

/**
 * PreToolUse / BeforeTool security guard for Antigravity and Gemini CLI.
 * Blocks access to sensitive files (.env*, private keys) and destructive commands.
 */
function readPayload() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function isSensitiveFile(filePath) {
  if (!filePath || typeof filePath !== "string") return false;
  const normalized = filePath.replace(/\\/g, "/");
  if (/\.env\.example$/i.test(normalized)) return false;

  return (
    /(^|\/)\.env(\.|$)/i.test(normalized) ||
    /\.(pem|key|p12|pfx)$/i.test(normalized) ||
    /(^|\/)(id_rsa|signing_keys\.json)$/i.test(normalized) ||
    /(^|\/)\.vercel\/\.env/i.test(normalized)
  );
}

function isDangerousCommand(command) {
  if (!command || typeof command !== "string") return false;

  const patterns = [
    /\brm\s+-[a-z]*r[a-z]*f\b|\brm\s+-[a-z]*f[a-z]*r\b/i,
    /\bgit\s+push\b[^\n]*(--force\b|-f\b)/i,
    /\bgit\s+reset\s+--hard\b/i,
    /\bsupabase\s+db\s+reset\b/i,
    /\bdrop\s+(table|database|schema)\b/i,
    /(cat|type|get-content|gc|more|less)\s+[^\n]*\.env(?!\.example)\b/i,
  ];

  return patterns.some((pattern) => pattern.test(command));
}

const payload = readPayload();
const args = payload.toolCall?.args ?? payload.tool_input ?? {};
const targetPath = args.Path ?? args.file_path ?? args.path ?? "";
const commandLine = args.CommandLine ?? args.command ?? "";

if (isSensitiveFile(targetPath)) {
  console.log(
    JSON.stringify({
      decision: "deny",
      reason:
        "Dostop do občutljive datoteke je blokiran s projektno varnostno politiko (.env / zasebni ključi).",
    }),
  );
  process.exit(0);
}

if (isDangerousCommand(commandLine)) {
  console.log(
    JSON.stringify({
      decision: "deny",
      reason:
        "Izvajanje nevarnega ukaza je blokirano s projektno varnostno politiko.",
    }),
  );
  process.exit(0);
}

console.log(JSON.stringify({}));
