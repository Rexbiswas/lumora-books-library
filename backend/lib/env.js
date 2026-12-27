import fs from "node:fs";
import path from "node:path";

// Server-only environment configuration helper

let backendEnvLoaded = false;

export function ensureBackendEnvLoaded() {
  if (typeof window !== "undefined" || backendEnvLoaded) return;
  backendEnvLoaded = true;

  try {
    const envPath = path.join(process.cwd(), "backend", ".env");
    if (!fs.existsSync(envPath)) return;

    const content = fs.readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex <= 0) continue;
      const key = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Ignore if filesystem read is unavailable in a restricted runtime
  }
}

export function getEnv(key, fallback = undefined) {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed on the client.");
  }
  ensureBackendEnvLoaded();
  const value = process.env[key];
  if (value === undefined || value === "") {
    return fallback;
  }
  return value;
}

export function requireEnv(key) {
  const value = getEnv(key);
  if (!value) {
    throw new Error(`Missing required server environment variable: ${key}`);
  }
  return value;
}

export function isDatabaseConfigured() {
  return Boolean(getEnv("MONGODB_URI"));
}

export function getAppUrl() {
  return getEnv("APP_URL", "http://localhost:3000");
}

export function getGoogleApiKey() {
  return getEnv("GOOGLE_API_KEY") || getEnv("GOOGLE_BOOKS_API_KEY");
}

export function getJwtSecret() {
  return getEnv("JWT_SECRET") || getEnv("AUTH_SECRET");
}
