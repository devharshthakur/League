import type { Season } from "@league/shared";
import {
  insertSeason,
  findSeasonById,
  listSeasonsBySave,
} from "../db/queries/season";
import { ApiError } from "../utils/ApiError";

export async function createSeason(input: {
  saveId: string;
  number: number;
  label: string;
}): Promise<Season> {
  const { saveId, number, label } = input;

  return await insertSeason(saveId, number, label);
}

export async function listSeasons(input: {
  saveId: string;
}): Promise<Season[]> {
  const { saveId } = input;

  return await listSeasonsBySave(saveId);
}

export async function getSeasonById(input: {
  seasonId: string;
}): Promise<Season | null> {
  const { seasonId } = input;

  const season = await findSeasonById(seasonId);
  if (season == null) {
    throw new ApiError(404, "This season does not exist");
  }

  return season;
}
