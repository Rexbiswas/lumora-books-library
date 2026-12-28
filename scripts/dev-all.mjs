import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const rootDir = process.cwd();
const backendEnvPath = path.join(rootDir, "backend", ".env");

function loadBackendEnvPreview() {
  const keys = new Set();
  if (!fs.existsSync(backendEnvPath)) return keys;

  const content = fs.readFileSync(backendEnvPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex > 0) {
      keys.add(line.slice(0, eqIndex).trim());
    }
  }
  return keys;
}

const envKeys = loadBackendEnvPreview();
const hasMongo = Boolean(process.env.MONGODB_URI) || envKeys.has("MONGODB_URI");
const hasAuth = Boolean(process.env.AUTH_SECRET) || envKeys.has("AUTH_SECRET");

console.log("\n==========================================");
console.log("  LUMORA — Full-Stack Development Server");
console.log("==========================================");
console.log("  Frontend : Next.js App Router (src/app)");
console.log("  Server   : Next.js Dev Server (http://localhost:3000)");
console.log("  Backend  : API Routes (src/app/api/*) + backend/*");
console.log(`  Env      : backend/.env (${envKeys.size} keys)`);
console.log(`  MongoDB  : ${hasMongo ? "configured" : "not configured"}`);
console.log(`  Auth     : ${hasAuth ? "configured" : "not configured"}`);
console.log("==========================================\n");

const nextBin = path.join(rootDir, "node_modules", "next", "dist", "bin", "next");

const child = spawn(process.execPath, [nextBin, "dev", "--webpack"], {
  cwd: rootDir,
  stdio: "inherit",
  env: process.env,
});

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on("SIGINT", () => forwardSignal("SIGINT"));
process.on("SIGTERM", () => forwardSignal("SIGTERM"));

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
