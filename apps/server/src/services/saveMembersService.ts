import { PRESET_TEAM, type SaveMember } from "@league/shared";
import {
  insertMember,
  listMembers,
  findMemberById,
  setTeam,
  deleteMember,
  setAutoSim,
} from "../db/queries/saveMembers.ts";
import { ApiError } from "../utils/ApiError.ts";
import { validateCanJoin, validateTeamClaim } from "../domain/validation.ts";
import {
  findSaveById,
  findCompetitionById,
  findByInviteCode,
} from "../db/queries/save.ts";
import { listTeamIdsByNames } from "../db/queries/team.ts";
import { addEvent } from "../db/queries/saveEvent.ts";

export async function listOfMembers(input: {
  saveId: string;
}): Promise<SaveMember[]> {
  const { saveId } = input;

  const List: SaveMember[] = await listMembers(saveId);

  return List;
}
export async function addMember(input: {
  saveId: string;
  userId: string;
}): Promise<SaveMember> {
  const { saveId, userId } = input;

  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save doesnt exist");
  }

  const comp = await findCompetitionById(save.competitionId);
  if (comp == null) {
    throw new ApiError(404, "Competition not found");
  }

  const members = await listMembers(saveId);
  const rosterNames: string[] = PRESET_TEAM.filter(
    (t) => t.league === comp.name,
  ).map((t) => t.name);
  const roster = await listTeamIdsByNames(rosterNames);

  validateCanJoin({ save_status: save.status, userId, members, roster });

  const member = await insertMember(saveId, userId);
  await addEvent(saveId, userId, "member_joined", {
    saveMemberId: member.saveMemberId,
  });

  return member;
}

//function which makes the member join the save via verifying through the save's invite code
export async function joinSave(input: {
  inviteCode: string;
  userId: string;
}): Promise<SaveMember> {
  const { inviteCode, userId } = input;

  const save = await findByInviteCode(inviteCode);
  if (save == null) {
    throw new ApiError(404, "Save not found or not accepting members");
  }

  return addMember({ saveId: save.saveId, userId });
}

export async function removeMember(input: {
  saveId: string;
  actorUserId: string;
  targetUserId: string;
}): Promise<SaveMember> {
  const { saveId, targetUserId, actorUserId } = input;

  //checking if the member is in the save or not
  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save doesnt exist");
  }

  if (save.hostUserId !== actorUserId) {
    throw new ApiError(403, "Only host can remove members");
  }

  if (save.hostUserId === targetUserId) {
    throw new ApiError(400, "Host cannot remove themselves");
  }

  const memberInSave = await findMemberById(saveId, targetUserId);

  if (memberInSave == null) {
    throw new ApiError(404, "Member is not in the save");
  }

  const removedMember = await deleteMember(saveId, targetUserId);
  await addEvent(saveId, actorUserId, "member_removed", {
    targetUserId,
    teamId: memberInSave.teamId,
  });

  return removedMember;
}

export async function enableAutoSim(input: {
  saveId: string;
  userId: string;
  actorUserId: string;
  autoSim: boolean;
}): Promise<SaveMember> {
  const { saveId, userId, actorUserId, autoSim } = input;

  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save doesnt exist");
  }

  if (save.hostUserId !== actorUserId) {
    throw new ApiError(403, "Only the host can automate members");
  }

  const memberInSave = await findMemberById(saveId, userId);
  if (memberInSave == null) {
    throw new ApiError(404, "Member doesnt exist in this save");
  }

  const simSet = await setAutoSim(saveId, userId, autoSim);
  await addEvent(saveId, actorUserId, "results_automated", {
    targetUserId: userId,
    autoSim,
  });

  return simSet;
}

export async function ChooseTeam(input: {
  saveId: string;
  userId: string;
  teamId: string;
}): Promise<SaveMember> {
  const { saveId, userId, teamId } = input;

  const save = await findSaveById(saveId);
  if (save == null) {
    throw new ApiError(404, "Save doesnt exist");
  }

  const comp = await findCompetitionById(save.competitionId);
  if (comp == null) {
    throw new ApiError(404, "Competition not found");
  }

  const members = await listMembers(saveId);
  const rosterNames: string[] = PRESET_TEAM.filter(
    (t) => t.league === comp.name,
  ).map((t) => t.name);
  const roster = await listTeamIdsByNames(rosterNames);

  validateTeamClaim({
    saveStatus: save.status,
    userId,
    teamId,
    members,
    roster,
  });

  const member = await setTeam(saveId, userId, teamId);
  await addEvent(saveId, userId, "team_picked", { teamId });

  return member;
}
