import { Pool, type PoolClient } from "pg";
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

//runs fn on one connection; all queries using that client commit or roll back together
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
