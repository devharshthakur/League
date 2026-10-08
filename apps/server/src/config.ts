import "dotenv/config";

/**
 * Reads a required environment variable.
 * Throws at startup if it is missing or empty so misconfiguration
 * fails fast instead of surfacing as a vague runtime error later.
 */
function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** Reads an optional environment variable, falling back when unset or empty. */
function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value.trim() === "" ? fallback : value;
}

/** Parses and validates a TCP port number. */
function toPort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: "${value}" (expected an integer 1-65535)`);
  }
  return port;
}

export const config = {
  env: optional("NODE_ENV", "development"),
  port: toPort(optional("PORT", "3000")),
  databaseUrl: required("DATABASE_URL"),
} as const;

export type Config = typeof config;
