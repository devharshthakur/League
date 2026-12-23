import type { Fixture, FixtureWithResult, ResultSource } from "@league/shared";
import { pool, type Db } from "../pool.ts";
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

type RawFixtureWithResultRow = RawFixtureRow & {
  hometeamname: string;
  awayteamname: string;
  resulthomegoals: number | null;
  resultawaygoals: number | null;
  resultsource: ResultSource | null;
  resultenteredbyuserid: string | null;
  resultcreatedat: string | null;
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

function normalizeFixtureWithResult(
  row: RawFixtureWithResultRow,
): FixtureWithResult {
  return {
    ...normalizeFixtureRow(row),
    homeTeamName: row.hometeamname,
    awayTeamName: row.awayteamname,
    result:
      row.resulthomegoals == null
        ? null
        : {
            fixtureId: row.fixtureid,
            homeGoals: row.resulthomegoals,
            awayGoals: row.resultawaygoals!,
            source: row.resultsource!,
            enteredByUserId: row.resultenteredbyuserid,
            createdAt: row.resultcreatedat!,
          },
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
  db: Db = pool,
): Promise<Fixture | null> {
  const { rows } = await db.query(
    `SELECT fixtureId,seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay,createdAt
        FROM fixtures WHERE fixtureId=$1`,
    [fixtureId],
  );

  const raw = rows[0] as RawFixtureRow | undefined;

  return raw ? normalizeFixtureRow(raw) : null;
}

export async function listFixtures(
  seasonCompetitionId: string,
  db: Db = pool,
): Promise<Fixture[]> {
  const { rows } = await db.query(
    `SELECT fixtureId,seasonCompetitionId,homeTeamId,awayTeamId,leg,matchDay,createdAt
        FROM fixtures WHERE seasonCompetitionId=$1
        ORDER BY matchDay ASC, fixtureId ASC`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawFixtureRow[];

  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeFixtureRow);
}

export async function listFixturesWithDetails(
  seasonCompetitionId: string,
  db: Db = pool,
): Promise<FixtureWithResult[]> {
  const { rows } = await db.query(
    `SELECT f.fixtureId,f.seasonCompetitionId,f.homeTeamId,f.awayTeamId,f.leg,f.matchDay,f.createdAt,
            ht.name AS hometeamname,
            at.name AS awayteamname,
            r.homeGoals AS resulthomegoals,
            r.awayGoals AS resultawaygoals,
            r.source AS resultsource,
            r.enteredByUserId AS resultenteredbyuserid,
            r.createdAt AS resultcreatedat
       FROM fixtures f
       JOIN team ht ON ht.teamId=f.homeTeamId
       JOIN team at ON at.teamId=f.awayTeamId
       LEFT JOIN result r ON r.fixtureId=f.fixtureId
      WHERE f.seasonCompetitionId=$1
      ORDER BY f.matchDay ASC, f.fixtureId ASC`,
    [seasonCompetitionId],
  );

  const rawRows = rows as RawFixtureWithResultRow[];
  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeFixtureWithResult);
}
