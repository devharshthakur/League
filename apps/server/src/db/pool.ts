import { Pool } from "pg";
import { config } from "../config.ts";

// config.ts already loads .env and validates DATABASE_URL, so a missing URL
// fails fast here instead of leaving a pool pointed at `undefined`.
export const pool = new Pool({ connectionString: config.databaseUrl }); //only one single connection to the database no need to write multiple pools

//function to fire queries
export function query(text: string, params?: unknown[]) {
  return pool.query(text, params);
}
