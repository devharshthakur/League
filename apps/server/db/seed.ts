import { Client, type QueryResult } from "pg";
import {
  PRESET_TEAM,
  PRESET_COMPETITION,
} from "../../../packages/shared/src/constants.ts";
import type {
  TeamSeed,
  CompetitionSeed,
} from "../../../packages/shared/src/constants.ts";
import { config } from "../src/config.ts";

// config.ts validates DATABASE_URL and throws a clear error if it's missing,
// instead of failing later with a vaguer connection error.
const connectionString = config.databaseUrl;

// Each seeder returns the QueryResult. That is the real outcome signal: the
// value is only meaningful because the function actually returns one.
async function seedTeams(
  client: Client,
  teams: TeamSeed[],
): Promise<QueryResult> {
  return client.query(
    `INSERT INTO team(name,attackRating,midfieldRating,defenseRating)
     SELECT * FROM unnest($1::text[],$2::int[],$3::int[],$4::int[])
     ON CONFLICT(name) DO NOTHING`,
    [
      teams.map((t) => t.name),
      teams.map((t) => t.attackRat),
      teams.map((t) => t.midfieldRat),
      teams.map((t) => t.defenseRat),
    ],
  );
}

async function seedCompetition(
  client: Client,
  competitions: CompetitionSeed[],
): Promise<QueryResult> {
  return client.query(
    `INSERT INTO competition(name,avatar,isSystem)
     SELECT * FROM unnest($1::text[],$2::text[],$3::boolean[])`,
    [
      competitions.map((c) => c.name),
      competitions.map((c) => c.avatar),
      competitions.map((c) => c.isSystem),
    ],
  );
}

async function main(): Promise<void> {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    // No truthiness test: a failed query throws, so there is nothing to poll.
    // rowCount can legitimately be 0 (e.g. ON CONFLICT DO NOTHING on a re-run),
    // so it is a count to log - not a success/failure signal.
    const teams = await seedTeams(client, PRESET_TEAM);
    const competitions = await seedCompetition(client, PRESET_COMPETITION);

    console.log(
      `Seeded ${teams.rowCount} team(s) and ${competitions.rowCount} competition(s).`,
    );
  } finally {
    await client.end(); // closing the client
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exitCode = 1; // exiting the code
});
