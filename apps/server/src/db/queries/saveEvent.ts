import type { JsonValue } from "@league/shared";
import { pool, query, type Db } from "../pool.ts";
import type { SaveEvent } from "@league/shared";

type RawSaveEventRow = {
  saveeventid: string;
  saveid: string;
  actoruserid: string | null;
  type: string;
  payload: JsonValue;
  createdat: string;
};

function normalizeSaveEvent(raw: RawSaveEventRow): SaveEvent {
  return {
    saveEventId: raw.saveeventid,
    saveId: raw.saveid,
    actorUserId: raw.actoruserid,
    type: raw.type,
    payload: raw.payload,
    createdAt: raw.createdat,
  };
}

export async function addEvent(
  saveId: string,
  actorUserId: string | null,
  type: string,
  payload: JsonValue,
  db: Db = pool,
): Promise<SaveEvent> {
  const { rows } = await db.query(
    `INSERT INTO saveEvent(saveId,actorUserId,type,payload)
        VALUES($1,$2,$3,$4)
        RETURNING saveEventId,saveId,actorUserId,type,payload,createdAt
        `,
    [saveId, actorUserId, type, payload],
  );

  const raw = rows[0] as RawSaveEventRow | undefined;
  if (!raw) {
    throw new Error("addEvent:  INSERT returned no row");
  }

  return normalizeSaveEvent(raw);
}

export async function listEvents(saveId: string): Promise<SaveEvent[]> {
  const { rows } = await query(
    `SELECT saveEventId,saveId,actorUserId,type,payload,createdAt FROM saveEvent 
        WHERE saveId=$1
        ORDER BY createdAt DESC `,
    [saveId],
  );

  const rawRows = rows as RawSaveEventRow[];
  if (rawRows.length == 0) {
    return [];
  }

  return rawRows.map(normalizeSaveEvent);
}
