import type { Fixture } from "@league/shared";
import { pool, query, type Db } from "../pool.ts";
import { type FixtureDraft } from "../../domain/schedularGenerator.ts";

type RawFixtureRow = {
  fixtureid: string;
  seasoncompetitionid: string;
  hometeamid: string;
  awayteamid: string;
  leg: 1 | 2 | null;
  matchday: number;
  createdat: string;
};

function normalizeFixtureRow(row: RawFixtureRow): Fixture {
  return {
    fixtureId: row.fixtureid,
    seasonCompetitionId: row.seasoncompetitionid,
    homeTeamId: row.hometeamid,
    awayTeamId: row.awayteamid,
    leg: row.leg,
    matchDay: row.matchday,
    createdAt: row.createdat,
  };
}

export async function insertFixtures(
  seasonCompetitionId: string,
  drafts: readonly FixtureDraft[],
  db: Db = pool,
): Promise<Fixture[]> {
  //if there are no fixtures return an empty array
  if (drafts.length == 0) {
    return [];
  }

  const { rows } = await db.query(
    `INSERT INTO fixtures(seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay)
        SELECT $1::uuid, h, a, l, m
        FROM UNNEST($2::uuid[], $3::uuid[], $4::smallint[], $5::int[]) AS t(h, a, l, m)
        RETURNING fixtureId,seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay,createdAt`,
    [
      seasonCompetitionId,
      drafts.map((d) => d.homeTeamId),
      drafts.map((d) => d.awayTeamId),
      drafts.map((d) => d.leg),
      drafts.map((d) => d.matchday),
    ],
  );

  const rawRows = rows as RawFixtureRow[];

  return rawRows.map(normalizeFixtureRow);
}

export async function findFixtureById(
  fixtureId: string,
): Promise<Fixture | null> {
  const { rows } = await query(
    `SELECT fixtureId,seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay,createdAt
        FROM fixtures WHERE fixtureId=$1`,
    [fixtureId],
  );

  const raw = rows[0] as RawFixtureRow | undefined;

  return raw ? normalizeFixtureRow(raw) : null;
}

export async function listFixtures(
  seasonCompetitionId: string,
): Promise<Fixture[]> {
  const { rows } = await query(
    `SELECT fixtureId,seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay,createdAt
        FROM fixtures WHERE seasonCompetitionId=$1`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawFixtureRow[];

  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeFixtureRow);
}

