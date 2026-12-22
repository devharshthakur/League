import type { Season } from "@league/shared";
import { pool, query, type Db } from "../pool.ts";

export type RawSeasonRow = {
  seasonid: string;
  saveid: string;
  number: number;
  label: string;
};

function normalizeSeasonRow(row: RawSeasonRow): Season {
  return {
    seasonId: row.seasonid,
    saveId: row.saveid,
    number: row.number,
    label: row.label,
  };
}

export async function insertSeason(
  saveId: string,
  number: number,
  label: string,
  db: Db = pool,
): Promise<Season> {
  const { rows } = await db.query(
    `INSERT INTO season(saveId,number,label)
        VALUES($1,$2,$3)
        RETURNING seasonId,saveId,number,label`,
    [saveId, number, label],
  );

  const raw = rows[0] as RawSeasonRow | undefined;
  if (!raw) {
    throw new Error("insertSeason: INSERT returned no row");
  }

  return normalizeSeasonRow(raw);
}

export async function findSeasonById(seasonId: string): Promise<Season | null> {
  const { rows } = await query(
    `SELECT seasonId,saveId,number,label
        FROM season WHERE seasonId=$1`,
    [seasonId],
  );
  const raw = rows[0] as RawSeasonRow | undefined;

  return raw ? normalizeSeasonRow(raw) : null;
}

export async function listSeasonsBySave(saveId: string): Promise<Season[]> {
  const { rows } = await query(
    `SELECT seasonId,saveId,number,label
        FROM season WHERE saveId=$1
        ORDER BY number ASC `,
    [saveId],
  );
  const rawRows = rows as RawSeasonRow[];
  return rawRows.map(normalizeSeasonRow);
}
