import { query } from "../pool.ts";

export async function listTeamIdsByNames(names: string[]): Promise<string[]> {
  const { rows } = await query(
    `SELECT teamId FROM team WHERE name = ANY($1::text[])`,
    [names],
  );
  return rows.map((r) => (r as { teamid: string }).teamid); // unquoted col → lowercase key
}
