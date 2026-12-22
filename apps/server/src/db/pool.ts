import { Pool } from "pg";
import { config } from "../config.ts";

// config.ts already loads .env and validates DATABASE_URL, so a missing URL
// fails fast here instead of leaving a pool pointed at `undefined`.
export const pool = new Pool({ connectionString: config.databaseUrl }); //only one single pool not multiple pools
//function to fire queries
export function query(text: string, params?: unknown[]) {
  return pool.query(text, params);
}

//anything that can run queries: the pool (one connection per call) or a
//PoolClient held open for a transaction
export type Db = Pick<Pool, "query">;
