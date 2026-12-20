import {
  insertSave,
  findByInviteCode,
  listInviteCodes,
} from "../db/queries/save";

import { addEvent } from "../db/queries/saveEvent";
import { randomBytes, randomInt } from "node:crypto";
import type { Save } from "@league/shared";
import { INVITE_CODE_ALPHABET, INVITE_CODE_LENGTH } from "@league/shared";
import { humanTeamIds } from "../domain/saveAdvance";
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
