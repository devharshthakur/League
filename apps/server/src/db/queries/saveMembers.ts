import { pool, query, type Db } from "../pool.ts";
import type {
  member_status,
  SaveMember,
  SaveMemberWithUser,
} from "@league/shared";

type RawSaveMemberRow = {
  savememberid: string;
  saveid: string;
  userid: string;
  teamid: string | null;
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
export async function insertMember(
  saveId: string,
  userId: string,
): Promise<SaveMember> {
  const { rows } = await query(
    ` INSERT INTO saveMember(saveId, userId) SELECT $1, $2 FROM save WHERE saveId = $1 AND status = 'lobby'
       RETURNING saveMemberId, saveId, userId, teamId, autoSim, status, joinedAt`,
    [saveId, userId],
  );
  const raw = rows[0] as RawSaveMemberRow | undefined;
  if (!raw) {
    throw new Error("addMember: save not found or not in lobby");
  }
  return normalizeSaveMember(raw);
}

export async function listMembers(saveId: string): Promise<SaveMember[]> {
  const { rows } = await query(
    `SELECT saveMemberId,saveId,userId,teamId,autoSim,status,joinedAt 
        FROM savemember WHERE saveId=$1
        ORDER BY joinedAt ASC `,
    [saveId],
  );

  const rawRows = rows as RawSaveMemberRow[];
  return rawRows.map(normalizeSaveMember); //on every row of rawRows apply normalize function on it
}

//this function will list all the members/users in that save
export async function listMembersWithUsers(
  saveId: string,
  db: Db = pool,
): Promise<SaveMemberWithUser[]> {
  const { rows } = await db.query(
    `SELECT m.saveMemberId,m.saveId,m.userId,m.teamId,m.autoSim,m.status,m.joinedAt,
            u.name AS username
       FROM saveMember m
       JOIN users u ON u.userId = m.userId
      WHERE m.saveId = $1
      ORDER BY m.joinedAt ASC`,
    [saveId],
  );

  const rawRows = rows as (RawSaveMemberRow & { username: string })[];
  return rawRows.map((row) => ({
    ...normalizeSaveMember(row),
    userName: row.username,
  }));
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

  const raw = rows[0] as RawSaveMemberRow | undefined;
  return raw ? normalizeSaveMember(raw) : null;
}

// to set the team of the user
export async function setTeam(
  saveId: string,
  userId: string,
  teamId: string,
): Promise<SaveMember> {
  const { rows } = await query(
    `UPDATE saveMember AS m
        SET teamId=$1
        FROM save AS s
        WHERE m.saveId=$2 AND m.userId=$3 
        AND m.status='active' AND m.teamId is NULL
        AND s.status='lobby' AND s.saveId=$2
        RETURNING m.saveMemberId,m.saveId,m.userId,m.teamId,m.autoSim,m.status,m.joinedAt`,
    [teamId, saveId, userId],
  );

  const raw = rows[0] as RawSaveMemberRow | undefined;
  if (!raw) {
    throw new Error("setTeam:didnt return any rows");
  }

  return normalizeSaveMember(raw);
}

//removes member by setting there status as removed rather than just deleting the cloumn so the history stays intact
export async function deleteMember(
  saveId: string,
  userId: string,
): Promise<SaveMember> {
  const { rows } = await query(
    `UPDATE saveMember
  SET status='removed',teamId=NULL 
  WHERE saveId=$1 AND userId=$2
  RETURNING saveMemberId,saveId,userId,teamId,autoSim,status,joinedAt`,
    [saveId, userId],
  );

  const raw = rows[0] as RawSaveMemberRow | undefined;
  if (!raw) {
    throw new Error("removeMember : It didnt return any rows");
  }

  return normalizeSaveMember(raw);
}

export async function setAutoSim(
  saveId: string,
  userId: string,
  autoSim: boolean,
): Promise<SaveMember> {
  const { rows } = await query(
    `UPDATE saveMember
    SET autoSim=$1
    WHERE saveId=$2 AND userId=$3 AND status = 'active'
    RETURNING saveMemberId,saveId,userId,teamId,autoSim,status,joinedAt`,
    [autoSim, saveId, userId],
  );
  const raw = rows[0] as RawSaveMemberRow | undefined;

  if (!raw) {
    throw new Error("setAutoSim: it didnt return any rows");
  }

  return normalizeSaveMember(raw);
}
