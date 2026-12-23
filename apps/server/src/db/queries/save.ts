import { pool, query, type Db } from "../pool.ts";
import type { save_status, modes } from "@league/shared";
import type { Save, Competition } from "@league/shared";

type RawSaveRow = {
  saveid: string;
  competitionid: string; //FK
  hostuserid: string; //FK
  invitecode: string;
  status: save_status;
  mode: modes;
  number: number;
  name: string;
  rngseed: string;
  createdat: string;
  currentseasonid: string | null;
};

type RawCompetitionRow = {
  competitionid: string;
  name: string;
  avatar: string;
  createdat: string;
  ownerid: string | null;
};

//I have used normalization here so that the there is no leaks in the app and there is consistency of camel casing throughout the code
//and also because of shared type of save
function normalizeSaveRow(row: RawSaveRow) {
  return {
    saveId: row.saveid,
    competitionId: row.competitionid,
    hostUserId: row.hostuserid,
    number: row.number,
    name: row.name,
    mode: row.mode,
    inviteCode: row.invitecode,
    status: row.status,
    rngSeed: row.rngseed,
    createdAt: row.createdat,
    currentSeasonId: row.currentseasonid,
  };
}

function normalizeCompetitionId(row: RawCompetitionRow) {
  return {
    competitionId: row.competitionid,
    name: row.name,
    avatar: row.avatar,
    createdAt: row.createdat,
    ownerId: row.ownerid,
  };
}
export async function insertSave(
  hostUserId: string,
  competitionId: string,
  name: string,
  inviteCode: string,
  rngSeed: string,
): Promise<Save> {
  const client = await pool.connect();
  try {
    //making one connection to database
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO save(hostUserId,competitionId,number,name,mode,inviteCode,rngSeed)
        VALUES($1,$2,(SELECT COALESCE(MAX(number),0) + 1 FROM save WHERE hostUserId=$1),$3,'career',$4,$5)
        RETURNING saveId,hostUserId,competitionId,number,name,mode,inviteCode,status,rngSeed,createdAt,currentSeasonId`,
      [hostUserId, competitionId, name, inviteCode, rngSeed],
    );
    const raw = rows[0] as RawSaveRow | undefined;
    if (!raw) {
      throw new Error("createSave:INSERT returned no row");
    }

    //adding the member into the save(the host)
    await client.query("INSERT INTO saveMember(saveId,userId) VALUES($1,$2)", [
      raw.saveid,
      raw.hostuserid,
    ]);

    await client.query("COMMIT");

    return normalizeSaveRow(raw);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findByInviteCode(
  inviteCode: string,
): Promise<Save | null> {
  const { rows } = await query(
    `SELECT saveId, competitionId, hostUserId, number, name, mode, inviteCode, status, rngSeed, createdAt, currentSeasonId
     FROM save WHERE inviteCode=$1 AND status='lobby'`,
    [inviteCode],
  );

  const raw = rows[0] as RawSaveRow | undefined;

  return raw ? normalizeSaveRow(raw) : null;
}

export async function listInviteCodes(): Promise<Set<string>> {
  const { rows } = await query(`SELECT inviteCode FROM save`);
  return new Set(rows.map((row) => (row as { invitecode: string }).invitecode));
}

export async function findSaveById(
  saveId: string,
  db: Db = pool,
): Promise<Save | null> {
  const { rows } = await db.query(
    `SELECT saveId, competitionId, hostUserId, number, name, mode,
     inviteCode, status, rngSeed, createdAt, currentSeasonId
     FROM save WHERE saveId=$1`,
    [saveId],
  );

  const raw = rows[0] as RawSaveRow | null;

  return raw ? normalizeSaveRow(raw) : null;
}

//activate save and set the save status active
export async function activateSave(
  saveId: string,
  currentSeasonId: string,
  db: Db = pool,
): Promise<Save> {
  const { rows } = await db.query(
    `UPDATE save SET status='active', currentSeasonId=$2
     WHERE saveId=$1
     RETURNING saveId,competitionId,hostUserId,number,name,mode,inviteCode,status,rngSeed,createdAt,currentSeasonId`,
    [saveId, currentSeasonId],
  );

  const raw = rows[0] as RawSaveRow | undefined;
  if (!raw) {
    throw new Error("activateSave: UPDATE returned no row");
  }

  return normalizeSaveRow(raw);
}

export async function listCompetitions(db: Db = pool): Promise<Competition[]> {
  const { rows } = await db.query(
    `SELECT competitionId,name,avatar,createdAt,ownerId
        FROM competition
        ORDER BY name ASC`,
  );

  const rawRows = rows as RawCompetitionRow[];
  return rawRows.map(normalizeCompetitionId);
}

export async function findCompetitionById(
  competitionId: string,
): Promise<Competition | null> {
  const { rows } = await query(
    `SELECT competitionId,name,avatar,createdAt,ownerId
    FROM competition
    WHERE competitionId=$1`,
    [competitionId],
  );

  const raw = rows[0] as RawCompetitionRow | undefined;

  return raw ? normalizeCompetitionId(raw) : null;
}

export async function listSavesForUser(
  userId: string,
  db: Db = pool,
): Promise<Save[]> {
  const { rows } = await db.query(
    `SELECT s.saveId, s.competitionId, s.hostUserId, s.number, s.name,
            s.mode, s.inviteCode, s.status, s.rngSeed, s.createdAt, s.currentSeasonId
       FROM save s
       JOIN saveMember m ON m.saveId = s.saveId
      WHERE m.userId = $1 AND m.status = 'active'
      ORDER BY s.createdAt DESC`,
    [userId],
  );

  const rawRows = rows as RawSaveRow[];
  return rawRows.map(normalizeSaveRow);
}
