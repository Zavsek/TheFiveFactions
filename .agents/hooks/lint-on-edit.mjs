import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * PostToolUse / AfterTool hook for Antigravity and Gemini CLI.
 * Automatically runs ESLint on edited TypeScript/JavaScript files in frontend/.
 */
function readPayload() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const payload = readPayload();
const args = payload.toolCall?.args ?? payload.tool_input ?? {};
const rawPath = args.Path ?? args.file_path ?? args.path ?? "";

if (!rawPath || typeof rawPath !== "string") {
  console.log(JSON.stringify({}));
  process.exit(0);
}

const repoRoot = path.resolve(import.meta.dirname, "../..");
const frontendDir = path.join(repoRoot, "frontend");
const resolvedFile = path.isAbsolute(rawPath)
  ? path.resolve(rawPath)
  : path.resolve(repoRoot, rawPath);

const relToFrontend = path.relative(frontendDir, resolvedFile).replace(/\\/g, "/");
const isInsideFrontend =
  relToFrontend &&
  !relToFrontend.startsWith("..") &&
  !path.isAbsolute(relToFrontend);
const isIgnoredDir = /(^|\/)(node_modules|\.next|coverage)\//i.test(relToFrontend);
const isLintableExt = /\.(ts|tsx|js|jsx|mjs|mts)$/i.test(relToFrontend);

if (!isInsideFrontend || isIgnoredDir || !isLintableExt || !fs.existsSync(resolvedFile)) {
  console.log(JSON.stringify({}));
  process.exit(0);
}

try {
  execFileSync("npx", ["eslint", "--no-warn-ignored", relToFrontend], {
    cwd: frontendDir,
    shell: process.platform === "win32",
    encoding: "utf8",
    timeout: 20000,
    stdio: ["ignore", "pipe", "pipe"],
  });
} catch (error) {
  const output = [error?.stdout, error?.stderr].filter(Boolean).join("\n").trim();
  if (output) {
    console.error(`[lint-on-edit] ESLint opozorilo za ${relToFrontend}:\n${output.slice(0, 1200)}`);
  }
}

console.log(JSON.stringify({}));
