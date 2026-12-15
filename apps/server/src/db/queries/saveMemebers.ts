import { query } from "../pool";
import type { member_status, save_status, SaveMember } from "@league/shared";

type RawSaveMemberRow = {
  savememberid: string;
  saveid: string;
  userid: string;
  teamid: string;
  autosim: boolean;
  status: member_status;
  joinedat: string;
};

function normalizeSaveMember(row: RawSaveMemberRow): SaveMember {
  return {
    saveMemberId: row.savememberid,
    saveId: row.saveid,
    userId: row.userid,
    teamId: row.teamid,
    autoSim: row.autosim,
    status: row.status,
    joinedAt: row.joinedat,
  };
}

//to add member into the save
export async function addMember(
  saveId: string,
  userId: string,
): Promise<SaveMember> {
  const { rows } = await query(
    `INSERT INTO saveMember(saveId,userId)
        VALUES($1,$2) RETURNING saveMemberId, saveId, userId, teamId, autoSim, status, joinedAt`,
    [saveId, userId],
  );
  const raw = rows[0] as RawSaveMemberRow | undefined;
  if (!raw) {
    throw new Error("addMemeber: save not found or not in lobby");
  }
  return normalizeSaveMember(raw);
}

export async function listMembers(saveId: string): Promise<SaveMember[]> {
  const { rows } = await query(
    `SELECT saveMemberId,saveId,userId,teamId,autoSim,status,joinedAt 
        FROM savemember WHERE saveId=$1 `,
    [saveId],
  );

  const rawRows = rows as RawSaveMemberRow[];
  return rawRows.map(normalizeSaveMember); //on every row of rawRows apply normalize function on it
}

export async function findMemberById(
  saveId: string,
  userId: string,
): Promise<SaveMember | null> {
  const { rows } = await query(
    `SELECT saveMemberId,saveId,userId,teamId,autoSim,status,joinedAt
        FROM saveMember WHERE saveId=$1 AND userId=$2`,
    [saveId, userId],
  );

  const raw = rows[0] as RawSaveMemberRow;
  if (!raw) {
    throw new Error(
      "findMemberById: cant find the member linked to the saveId",
    );
  }
  return raw ? normalizeSaveMember(raw) : null;
}

// to set the team of the user
export async function setTeam(saveId:string,userId:string,teamId:string):Promise<SaveMember>{
    const {rows}=await query(`UPDATE saveMember AS m
        SET teamId=$1
        FROM save AS s
        WHERE m.saveId=$2 AND m.userId=$3 
        AND m.status='active' AND m.teamId is NULL
        AND s.status='lobby' AND s.saveId=$2
        RETURNING m.saveMemberId,m.saveId,m.userId,m.teamId,m.autoSim,m.status,m.joinedAt`,
    [teamId,saveId,userId]);

    const raw =rows[0] as RawSaveMemberRow | undefined;
    if(!raw){
        throw new Error("setTeam:didnt return any rows")
    }

    return normalizeSaveMember(raw)
}



