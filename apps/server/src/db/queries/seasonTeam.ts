import type { SeasonTeam } from "@league/shared";
import { pool, query, type Db } from "../pool.ts";

export type RawSeasonTeamRow = {
  seasonteamid: string;
  seasoncompetitionid: string;
  teamid: string;
  attackrating: number;
  midfieldrating: number;
  defenserating: number;
};

function normalizeSeasonTeamRow(row: RawSeasonTeamRow): SeasonTeam {
  return {
    seasonTeamId: row.seasonteamid,
    seasonCompetitionId: row.seasoncompetitionid,
    teamId: row.teamid,
    attackRating: row.attackrating,
    midfieldRating: row.midfieldrating,
    defenseRating: row.defenserating,
  };
}

export async function insertSeasonTeam(
  seasonCompetitionId: string,
  teamId: string,
  attackRating: number,
  midfieldRating: number,
  defenseRating: number,
): Promise<SeasonTeam> {
  const { rows } = await query(
    `INSERT INTO seasonTeam(seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating)
            VALUES($1,$2,$3,$4,$5)
            RETURNING seasonTeamId,seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating`,
    [seasonCompetitionId, teamId, attackRating, midfieldRating, defenseRating],
  );

  const raw = rows[0] as RawSeasonTeamRow | undefined;

  if (!raw) {
    throw new Error("insertSeasonTeam: Didnt return any rows");
  }
  return normalizeSeasonTeamRow(raw);
}

export async function insertSeasonTeams(
  seasonCompetitionId: string,
  teamIds: string[],
  db: Db = pool,
): Promise<SeasonTeam[]> {
  if (teamIds.length === 0) {
    return [];
  }

  const { rows } = await db.query(
    `INSERT INTO seasonTeam(seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating)
        SELECT $1::uuid,teamId,attackRating,midfieldRating,defenseRating
        FROM team
        WHERE teamId = ANY($2::uuid[])
        RETURNING seasonTeamId,seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating`,
    [seasonCompetitionId, teamIds],
  ); //change in the query as INSERT..SELECT will insert any rows that select returns

  const rawRows = rows as RawSeasonTeamRow[];
  return rawRows.map(normalizeSeasonTeamRow);
}

export async function findSeasonTeamById(
  seasonTeamId: string,
): Promise<SeasonTeam | null> {
  const { rows } = await query(
    `SELECT seasonTeamId,seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating
        FROM seasonTeam WHERE seasonTeamId=$1`,
    [seasonTeamId],
  );

  const raw = rows[0] as RawSeasonTeamRow | undefined;
  return raw ? normalizeSeasonTeamRow(raw) : null;
}

//use FK to list seasonTeams
export async function listSeasonTeams(
  seasonCompetitionId: string,
): Promise<SeasonTeam[]> {
  const { rows } = await query(
    `SELECT seasonTeamId,seasonCompetitionId,teamId,attackRating,midfieldRating,defenseRating
        FROM seasonTeam WHERE seasonCompetitionId=$1`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawSeasonTeamRow[];
  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeSeasonTeamRow);
}
