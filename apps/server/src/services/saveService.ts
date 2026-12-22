import {
  insertSave,
  listInviteCodes,
  findSaveById,
  activateSave,
  findCompetitionById,
  listSavesForUser,
} from "../db/queries/save";

import { addEvent } from "../db/queries/saveEvent";
import { randomBytes, randomInt } from "node:crypto";
import type { Save } from "@league/shared";
import { DEFAULT_POINTS_DRAW, DEFAULT_POINTS_LOSS, DEFAULT_POINTS_WIN, INVITE_CODE_ALPHABET, INVITE_CODE_LENGTH, PRESET_TEAM, TIEBREAKERS } from "@league/shared";
import { doubleRoundRobin } from "../domain/schedularGenerator";
import { pool } from "../db/pool.ts";
import { insertSeason } from "../db/queries/season";
import { insertSeasonCompetition } from "../db/queries/seasonCompetition.ts";
import { ApiError } from "../utils/ApiError.ts";
import { insertSeasonTeams } from "../db/queries/seasonTeam.ts";
import { insertFixtures } from "../db/queries/fixture.ts";
import { assertStatusTransition, validateCanStart, validateRosterSize } from "../domain/validation.ts";
import { listMembers } from "../db/queries/saveMembers.ts";
import { listTeamIdsByNames } from "../db/queries/team.ts";





//generating Invite code using
export function generateInviteCode(
  activeCodes: Set<string>,
  length: number = INVITE_CODE_LENGTH,
): string {
  let code = "";
  do {
    code = Array.from(
      { length },
      () => INVITE_CODE_ALPHABET[randomInt(INVITE_CODE_ALPHABET.length)],
    ).join("");
  } while (activeCodes.has(code)); //so that no code is getting repeated
  return code;
}

export async function createSave(input: {
  hostUserId: string;
  competitionId: string;
  name: string;
}): Promise<Save> {
  const { hostUserId, competitionId, name } = input;

  const competition = await findCompetitionById(competitionId);
  if (competition == null) {
    throw new ApiError(404, "Competition not found");
  }

  const ExistingInviteCode = await listInviteCodes();
  const inviteCode = generateInviteCode(ExistingInviteCode);
  const rngSeed = randomBytes(16).toString("hex");

  const save = await insertSave(
    hostUserId,
    competitionId,
    name,
    inviteCode,
    rngSeed,
  );

  await addEvent(save.saveId, hostUserId, "save_created", {
    name: save.name,
    competitionId: save.competitionId,
  });

  return save;
}


//this will start the save 
export async function startSave(input: {
  saveId: string;
  actorUserId: string;
}) {
  const { saveId, actorUserId } = input;

  const save = await findSaveById(saveId);
  if (save == null) throw new ApiError(404, "Save is not found");
  if (save.hostUserId !== actorUserId) {
    throw new ApiError(403, "Only host can start the save");
  }

  const comp = await findCompetitionById(save.competitionId);
  if (comp == null) throw new ApiError(404, "Competition not found");


  //teams within that competitionlike premier league,la liga are handled here 
  //this makes sure that the teams in that competitionare form the league chosen by the user
  const rosterNames = PRESET_TEAM
    .filter((t) => t.league === comp.name)
    .map((t) => t.name);
  const roster = await listTeamIdsByNames(rosterNames);
  const members = await listMembers(saveId);

validateRosterSize(roster);
  validateCanStart({
    saveStatus: save.status,
    hostUserId: actorUserId,
    members,
    roster,
  });
  assertStatusTransition(save.status, "active");

  const drafts = doubleRoundRobin(roster);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const season = await insertSeason(saveId, client);
    const sc = await insertSeasonCompetition(
      season.seasonId,
      save.competitionId,
      DEFAULT_POINTS_WIN,
      DEFAULT_POINTS_LOSS,
      DEFAULT_POINTS_DRAW,
      [...TIEBREAKERS],
      client,
    );
    const seasonTeams = await insertSeasonTeams(sc.seasonCompetitionId, roster, client);
    const fixtures = await insertFixtures(sc.seasonCompetitionId, drafts, client);
    const updatedSave = await activateSave(saveId, season.seasonId, client);

    await addEvent(saveId, actorUserId, "career_started", {
      seasonId: season.seasonId,
      seasonCompetitionId: sc.seasonCompetitionId,
      seasonNumber: season.number,
    }, client);

    await client.query("COMMIT");

    return { save: updatedSave, season, seasonCompetition: sc, seasonTeams, fixtures };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function listSaves(input:{
  hostUserId:string
}){
   const {hostUserId}=input;

   const saves=await listSavesForUser(hostUserId)

   if(saves.length==0){
    throw new ApiError(404,"No saves found for the userId")
   }
}


