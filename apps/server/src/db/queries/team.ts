import type { Team } from "@league/shared";
import { pool, query, type Db } from "../pool.ts";

export type RawTeamRow = {
  teamid: string;
  name: string;
  attackrating: number;
  midfieldrating: number;
  defenserating: number;
};

export function normalizeTeamRow(row: RawTeamRow): Team {
  return {
    teamId: row.teamid,
    name: row.name,
    attackRating: row.attackrating,
    midfieldRating: row.midfieldrating,
    defenseRating: row.defenserating,
  };
}

export async function listTeamIdsByNames(names: string[]): Promise<string[]> {
  const { rows } = await query(
    `SELECT teamId FROM team WHERE name = ANY($1::text[])`,
    [names],
  );
  return rows.map((r) => (r as { teamid: string }).teamid); // unquoted col → lowercase key
}

export async function listTeamsByNames(
  names: readonly string[],
  db: Db = pool,
): Promise<Team[]> {
  if (names.length === 0) {
    return [];
  }

  const { rows } = await db.query(
    `SELECT teamId,name,attackRating,midfieldRating,defenseRating
        FROM team
        WHERE name = ANY($1::text[])
        ORDER BY name ASC`,
    [names],
  );

  const rawRows = rows as RawTeamRow[];
  return rawRows.map(normalizeTeamRow);
}
