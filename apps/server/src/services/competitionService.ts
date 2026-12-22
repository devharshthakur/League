import type { Competition } from "@league/shared";
import { listCompetitions as listCompetitionRows } from "../db/queries/save.ts";

export async function listCompetitions(): Promise<Competition[]> {
  return listCompetitionRows();
}
