import type { SeasonTeam } from "@league/shared";
import { query } from "../pool.ts";

export type RawSeasonTeamRow = {
  seasonteamid: string;
  seasoncompetitionid: string;
  teamid: string;
  attackrating: number;
  midfieldrating: number;
  defenserating: number;
};

function normalizeSeasomTeamRow(row: RawSeasonTeamRow) {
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
            RETURNING seasonTeamId,seasonCompetitionId,teamId,attakcRating,midfieldRating,defenseRating`,
    [seasonCompetitionId, teamId, attackRating, midfieldRating, defenseRating],
  );

  const raw = rows[0] as RawSeasonTeamRow | undefined;

  if (!raw) {
    throw new Error("insertSeasonTeam: Didnt return any rows");
  }
  return normalizeSeasomTeamRow(raw);
}

export async function findSeasonTeamById(
  seasonTeamId: string,
): Promise<SeasonTeam | null> {
  const { rows } = await query(
    `SELECT seasonTeamId,seasonCompetitionId,teamId,attakcRating,midfieldRating,defenseRating
        FROM seasonTeam WHERE seasonTeamId=$1`,
    [seasonTeamId],
  );

  const raw = rows[0] as RawSeasonTeamRow | null;
  return raw ? normalizeSeasomTeamRow(raw) : null;
}

//use FK to list seasonTeams
export async function listSeasonTeamById(
  seasonCompetitionId: string,
): Promise<SeasonTeam[]> {
  const { rows } = await query(
    `SELECT seasonTeamId,seasonCompetitionId,teamId,attakcRating,midfieldRating,defenseRating
        FROM seasonTeam WHERE seasonCompetitionId=$1`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawSeasonTeamRow[];
  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeSeasomTeamRow);
}
