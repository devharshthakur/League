import type { Result, ResultSource } from "@league/shared";
import { pool, type Db } from "../pool.ts";

export type RawResultRow = {
  fixtureid: string;
  homegoals: number;
  awaygoals: number;
  source: ResultSource;
  enteredbyuserid: string | null;
  createdat: string;
};

function normalizeResultRow(row: RawResultRow): Result {
  return {
    fixtureId: row.fixtureid,
    homeGoals: row.homegoals,
    awayGoals: row.awaygoals,
    source: row.source,
    enteredByUserId: row.enteredbyuserid,
    createdAt: row.createdat,
  };
}

//insert only if this fixture has no result yet; null means a result already exists
export async function insertResult(
  fixtureId: string,
  homeGoals: number,
  awayGoals: number,
  source: ResultSource,
  enteredByUserId: string | null,
  db: Db = pool,
): Promise<Result | null> {
  const { rows } = await db.query(
    `INSERT INTO result(fixtureId,homeGoals,awayGoals,source,enteredByUserId)
        VALUES($1,$2,$3,$4::result_source,$5)
        ON CONFLICT (fixtureId) DO NOTHING
        RETURNING fixtureId,homeGoals,awayGoals,source,enteredByUserId,createdAt`,
    [fixtureId, homeGoals, awayGoals, source, enteredByUserId],
  );

  const raw = rows[0] as RawResultRow | undefined;
  return raw ? normalizeResultRow(raw) : null;
}

export async function findResultByFixtureId(
  fixtureId: string,
  db: Db = pool,
): Promise<Result | null> {
  const { rows } = await db.query(
    `SELECT fixtureId,homeGoals,awayGoals,source,enteredByUserId,createdAt
        FROM result WHERE fixtureId=$1`,
    [fixtureId],
  );

  const raw = rows[0] as RawResultRow | undefined;
  return raw ? normalizeResultRow(raw) : null;
}

export async function listResultsBySeasonCompetition(
  seasonCompetitionId: string,
  db: Db = pool,
): Promise<Result[]> {
  const { rows } = await db.query(
    `SELECT r.fixtureId,r.homeGoals,r.awayGoals,r.source,r.enteredByUserId,r.createdAt
        FROM result r
        JOIN fixtures f ON f.fixtureId=r.fixtureId
        WHERE f.seasonCompetitionId=$1
        ORDER BY f.matchDay ASC, r.fixtureId ASC`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawResultRow[];
  return rawRows.map(normalizeResultRow);
}
