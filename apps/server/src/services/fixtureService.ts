import type { SaveFixturesResponse } from "@league/shared";
import { findSaveById } from "../db/queries/save.ts";
import { findMemberById } from "../db/queries/saveMembers.ts";
import { findSeasonCompetition } from "../db/queries/seasonCompetition.ts";
import { listFixturesWithDetails } from "../db/queries/fixture.ts";
import { ApiError } from "../utils/ApiError.ts";

export async function listSaveFixtures(input: {
  saveId: string;
  userId: string;
}): Promise<SaveFixturesResponse> {
  const { saveId, userId } = input;

  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save not found");
  }

  const actor = await findMemberById(saveId, userId);
  if (actor == null || actor.status !== "active") {
    throw new ApiError(403, "You are not a member of this save");
  }

  if (save.currentSeasonId == null) {
    return {
      saveId,
      seasonId: null,
      seasonCompetitionId: null,
      fixtures: [],
    };
  }

  const sc = await findSeasonCompetition(
    save.currentSeasonId,
    save.competitionId,
  );
  if (sc == null) {
    throw new ApiError(404, "Season competition not found");
  }

  const fixtures = await listFixturesWithDetails(sc.seasonCompetitionId);

  return {
    saveId,
    seasonId: save.currentSeasonId,
    seasonCompetitionId: sc.seasonCompetitionId,
    fixtures,
  };
}
