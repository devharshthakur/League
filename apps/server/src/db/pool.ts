import "dotenv/config";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.log("Failed to connect to Database");
}

export const pool = new Pool({ connectionString }); //only one single connection to the database no need to write multiple pools

//function to fire queries
export function query(text: string, params?: unknown[]) {
  return pool.query(text, params);
}
