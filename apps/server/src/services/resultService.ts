import type {
  EnterResultResponse,
  ForceSimResponse,
  Result,
  SeasonTeam,
} from "@league/shared";
import { pool, type Db } from "../db/pool.ts";
import { findFixtureById, listFixtures } from "../db/queries/fixture.ts";
import {
  findSeasonCompetition,
  findSeasonCompetitionById,
} from "../db/queries/seasonCompetition.ts";
import { findSeasonById } from "../db/queries/season.ts";
import { findSaveById } from "../db/queries/save.ts";
import { listMembers } from "../db/queries/saveMembers.ts";
import {
  findResultByFixtureId,
  insertResult,
  listResultsBySeasonCompetition,
} from "../db/queries/result.ts";
import { listSeasonTeams } from "../db/queries/seasonTeam.ts";
import { addEvent } from "../db/queries/saveEvent.ts";
import {
  fixturesReadyToSimulate,
  humanTeamIds,
  isHumanFixture,
  type AdvanceFixture,
} from "../domain/saveAdvance.ts";
import { generateScoreline } from "../domain/simEngine.ts";
import {
  assertOperationAllowed,
  validateResultEntry,
  ValidationError,
} from "../domain/validation.ts";
import { ApiError } from "../utils/ApiError.ts";

async function simulateFixtures(input: {
  fixtures: readonly AdvanceFixture[];
  seasonTeams: readonly SeasonTeam[];
  rngSeed: string;
  db: Db;
}): Promise<Result[]> {
  const { fixtures, seasonTeams, rngSeed, db } = input;
  if (fixtures.length === 0) {
    return [];
  }

  const ratingsByTeamId = new Map(
    seasonTeams.map((team) => [team.teamId, team]),
  );
  const simulated: Result[] = [];

  for (const fixture of fixtures) {
    const home = ratingsByTeamId.get(fixture.homeTeamId);
    const away = ratingsByTeamId.get(fixture.awayTeamId);
    if (home == null || away == null) {
      throw new Error(
        `simulateFixtures: missing seasonTeam ratings for fixture ${fixture.fixtureId}`,
      );
    }

    const { homeGoals, awayGoals } = generateScoreline({
      rngSeed,
      fixtureId: fixture.fixtureId,
      home,
      away,
    });

    const result = await insertResult(
      fixture.fixtureId,
      homeGoals,
      awayGoals,
      "simulated",
      null,
      db,
    );
    if (result != null) {
      simulated.push(result);
    }
  }

  return simulated;
}

async function simulateReadyFixtures(input: {
  seasonCompetitionId: string;
  rngSeed: string;
  humanIds: ReadonlySet<string>;
  db: Db;
}): Promise<Result[]> {
  const { seasonCompetitionId, rngSeed, humanIds, db } = input;

  const fixtures = await listFixtures(seasonCompetitionId, db);
  const results = await listResultsBySeasonCompetition(
    seasonCompetitionId,
    db,
  );
  const resolvedFixtureIds = new Set(results.map((r) => r.fixtureId));
  const ready = fixturesReadyToSimulate(
    fixtures,
    humanIds,
    resolvedFixtureIds,
  );
  if (ready.length === 0) {
    return [];
  }

  const seasonTeams = await listSeasonTeams(seasonCompetitionId, db);
  return simulateFixtures({
    fixtures: ready,
    seasonTeams,
    rngSeed,
    db,
  });
}

export async function enterResult(input: {
  fixtureId: string;
  actorUserId: string;
  homeGoals: number;
  awayGoals: number;
}): Promise<EnterResultResponse> {
  const { fixtureId, actorUserId, homeGoals, awayGoals } = input;

  const fixture = await findFixtureById(fixtureId);
  if (fixture == null) {
    throw new ApiError(404, "Fixture not found");
  }

  const sc = await findSeasonCompetitionById(fixture.seasonCompetitionId);
  if (sc == null) {
    throw new ApiError(404, "Season competition not found");
  }

  const season = await findSeasonById(sc.seasonId);
  if (season == null) {
    throw new ApiError(404, "Season not found");
  }

  const save = await findSaveById(season.saveId);
  if (save == null) {
    throw new ApiError(404, "Save not found");
  }

  const members = await listMembers(save.saveId);
  const enterer = members.find((m) => m.userId === actorUserId) ?? null;

  const currentSc =
    save.currentSeasonId == null
      ? null
      : await findSeasonCompetition(
          save.currentSeasonId,
          save.competitionId,
        );
  const currentCompetitionIds =
    currentSc == null ? [] : [currentSc.seasonCompetitionId];

  const existingResult = await findResultByFixtureId(fixtureId);

  validateResultEntry({
    saveStatus: save.status,
    fixture,
    currentCompetitionIds,
    existingResult,
    result: {
      source: "user",
      homeGoals,
      awayGoals,
      enteredByUserId: actorUserId,
    },
    enterer,
  });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await insertResult(
      fixtureId,
      homeGoals,
      awayGoals,
      "user",
      actorUserId,
      client,
    );
    if (result == null) {
      throw new ValidationError(
        "RESULT_ALREADY_EXISTS",
        "Result of this fixture already exists",
      );
    }

    await addEvent(
      save.saveId,
      actorUserId,
      "result_entered",
      {
        fixtureId,
        homeGoals,
        awayGoals,
      },
      client,
    );

    const simulated = await simulateReadyFixtures({
      seasonCompetitionId: sc.seasonCompetitionId,
      rngSeed: save.rngSeed,
      humanIds: humanTeamIds(members),
      db: client,
    });

    await client.query("COMMIT");

    return { result, simulated };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function forceSimMatchday(input: {
  saveId: string;
  matchday: number;
  actorUserId: string;
}): Promise<ForceSimResponse> {
  const { saveId, matchday, actorUserId } = input;

  if (!Number.isInteger(matchday) || matchday < 1) {
    throw new ApiError(400, "Invalid matchday");
  }

  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save not found");
  }

  if (save.hostUserId !== actorUserId) {
    throw new ApiError(403, "Only the host can force advance a matchday");
  }

  assertOperationAllowed(save.status, "forceSim");

  if (save.currentSeasonId == null) {
    throw new ApiError(404, "Current season not found");
  }

  const sc = await findSeasonCompetition(
    save.currentSeasonId,
    save.competitionId,
  );
  if (sc == null) {
    throw new ApiError(404, "Season competition not found");
  }

  const members = await listMembers(saveId);
  const humanIds = humanTeamIds(members);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const fixtures = await listFixtures(sc.seasonCompetitionId, client);
    const matchdayFixtures = fixtures.filter((f) => f.matchDay === matchday);
    if (matchdayFixtures.length === 0) {
      throw new ApiError(404, "Matchday not found");
    }

    const results = await listResultsBySeasonCompetition(
      sc.seasonCompetitionId,
      client,
    );
    const resolvedFixtureIds = new Set(results.map((r) => r.fixtureId));
    const forcedFixtures = matchdayFixtures.filter(
      (fixture) =>
        !resolvedFixtureIds.has(fixture.fixtureId) &&
        isHumanFixture(fixture, humanIds),
    );

    if (forcedFixtures.length === 0) {
      await client.query("COMMIT");
      return { matchday, simulated: [] };
    }

    const seasonTeams = await listSeasonTeams(
      sc.seasonCompetitionId,
      client,
    );
    const forcedResults = await simulateFixtures({
      fixtures: forcedFixtures,
      seasonTeams,
      rngSeed: save.rngSeed,
      db: client,
    });

    const readyResults = await simulateReadyFixtures({
      seasonCompetitionId: sc.seasonCompetitionId,
      rngSeed: save.rngSeed,
      humanIds,
      db: client,
    });

    const simulated = [...forcedResults, ...readyResults];

    await addEvent(
      save.saveId,
      actorUserId,
      "matchday_forced",
      {
        matchday,
        fixtureIds: simulated.map((result) => result.fixtureId),
      },
      client,
    );

    await client.query("COMMIT");

    return { matchday, simulated };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
