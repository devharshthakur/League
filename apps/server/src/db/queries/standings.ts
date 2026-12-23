import type { StandingRow, Tiebreaker } from "@league/shared";
import { pool, type Db } from "../pool.ts";
import { findSeasonCompetitionById } from "./seasonCompetition.ts";
import {
  buildMiniTable,
  headToHeadGoalDifference,
  headToHeadPointsDifference,
  totalGoalDifference,
  totalGoalScored,
  type MatchPlayed,
  type PointsConfig,
  type SeasonWideStats,
} from "../../domain/tiebreakers.ts";

type StandingTeam = {
  teamId: string;
  teamName: string;
};

type TeamStats = StandingTeam & {
  goalsScored: number;
  goalsConceded: number;
  pointsScored: number;
  gamesPlayed: number;
  won: number;
  loss: number;
  draw: number;
};

function toSeasonWideStats(team: TeamStats): SeasonWideStats {
  return {
    teamGoalsScored: team.goalsScored,
    teamGoalsConceded: team.goalsConceded,
  };
}

//applies tiebreakers to the input teams
function getTiebreakerComparator(
  rule: Tiebreaker,
  matches: readonly MatchPlayed[],
  tiedTeamIds: readonly string[],
  pointsConfig: PointsConfig,
): (a: TeamStats, b: TeamStats) => number {
  switch (rule) {
    case "total_goal_difference":
      return (a, b) =>
        totalGoalDifference(toSeasonWideStats(a), toSeasonWideStats(b));

    case "goals_scored":
      return (a, b) =>
        totalGoalScored(toSeasonWideStats(a), toSeasonWideStats(b));

    case "head_to_head_points": {
      const miniTable = buildMiniTable(
        [...matches],
        [...tiedTeamIds],
        pointsConfig,
      );
      return (a, b) => {
        const aStats = miniTable.get(a.teamId);
        const bStats = miniTable.get(b.teamId);
        if (aStats == null || bStats == null) return 0;
        return headToHeadPointsDifference(aStats, bStats);
      };
    }

    case "head_to_head_goal_diff": {
      const miniTable = buildMiniTable(
        [...matches],
        [...tiedTeamIds],
        pointsConfig,
      );
      return (a, b) => {
        const aStats = miniTable.get(a.teamId);
        const bStats = miniTable.get(b.teamId);
        if (aStats == null || bStats == null) return 0;
        return headToHeadGoalDifference(aStats, bStats);
      };
    }
  }
}

function sortTiedGroup(
  group: readonly TeamStats[],
  ruleIndex: number,
  matches: readonly MatchPlayed[],
  pointsConfig: PointsConfig,
  tiebreakers: readonly Tiebreaker[],
): TeamStats[] {
  if (group.length <= 1) {
    return [...group];
  }

  if (ruleIndex >= tiebreakers.length) {
    return [...group].sort(
      (a, b) =>
        a.teamName.localeCompare(b.teamName) ||
        a.teamId.localeCompare(b.teamId),
    );
  }

  const compare = getTiebreakerComparator(
    tiebreakers[ruleIndex]!,
    matches,
    group.map((team) => team.teamId),
    pointsConfig,
  );

  const sorted = [...group].sort(compare);
  const ordered: TeamStats[] = [];

  let start = 0;
  while (start < sorted.length) {
    let end = start + 1;
    while (end < sorted.length && compare(sorted[start]!, sorted[end]!) === 0) {
      end++;
    }

    const bucket = sorted.slice(start, end);
    if (bucket.length > 1) {
      ordered.push(
        ...sortTiedGroup(
          bucket,
          ruleIndex + 1,
          matches,
          pointsConfig,
          tiebreakers,
        ),
      );
    } else {
      ordered.push(bucket[0]!);
    }

    start = end;
  }

  return ordered;
}

//computes standings according to the pointsConfig and the tiebreakers rule
export function computeStandings(input: {
  competitionId: string;
  teams: readonly StandingTeam[];
  matches: readonly MatchPlayed[];
  config: PointsConfig;
  tiebreakers: readonly Tiebreaker[];
}): StandingRow[] {
  const { competitionId, teams, matches, config, tiebreakers } = input;

  const statsById = new Map<string, TeamStats>();
  for (const team of teams) {
    statsById.set(team.teamId, {
      teamId: team.teamId,
      teamName: team.teamName,
      goalsScored: 0,
      goalsConceded: 0,
      pointsScored: 0,
      gamesPlayed: 0,
      won: 0,
      loss: 0,
      draw: 0,
    });
  }

  for (const match of matches) {
    const home = statsById.get(match.homeTeamId);
    const away = statsById.get(match.awayTeamId);
    if (home == null || away == null) continue;

    home.gamesPlayed++;
    away.gamesPlayed++;

    home.goalsScored += match.homeGoals;
    home.goalsConceded += match.awayGoals;
    away.goalsScored += match.awayGoals;
    away.goalsConceded += match.homeGoals;

    if (match.homeGoals > match.awayGoals) {
      home.won++;
      home.pointsScored += config.pointsWin;
      away.loss++;
      away.pointsScored += config.pointsLoss;
    } else if (match.homeGoals < match.awayGoals) {
      away.won++;
      away.pointsScored += config.pointsWin;
      home.loss++;
      home.pointsScored += config.pointsLoss;
    } else {
      home.draw++;
      home.pointsScored += config.pointsDraw;
      away.draw++;
      away.pointsScored += config.pointsDraw;
    }
  }

  const byPoints = new Map<number, TeamStats[]>();
  for (const team of statsById.values()) {
    const group = byPoints.get(team.pointsScored);
    if (group) {
      group.push(team);
    } else {
      byPoints.set(team.pointsScored, [team]);
    }
  }

  const ordered: TeamStats[] = [];
  const totals = [...byPoints.keys()].sort((a, b) => b - a);
  for (const total of totals) {
    const group = byPoints.get(total)!;
    ordered.push(...sortTiedGroup(group, 0, matches, config, tiebreakers));
  }

  return ordered.map((team, index) => ({
    competitionId,
    position: index + 1,
    teamId: team.teamId,
    teamName: team.teamName,
    goalsScored: team.goalsScored,
    goalsConceded: team.goalsConceded,
    goalDifference: team.goalsScored - team.goalsConceded,
    pointsScored: team.pointsScored,
    gamesPlayed: team.gamesPlayed,
    won: team.won,
    loss: team.loss,
    draw: team.draw,
  }));
}

export async function listStandings(
  seasonCompetitionId: string,
  db: Db = pool,
): Promise<StandingRow[]> {
  const sc = await findSeasonCompetitionById(seasonCompetitionId, db);
  if (sc == null) {
    return [];
  }

  const teamRows = await db.query(
    `SELECT st.teamId, t.name AS teamName
       FROM seasonTeam st
       JOIN team t ON t.teamId=st.teamId
      WHERE st.seasonCompetitionId=$1
      ORDER BY t.name ASC`,
    [seasonCompetitionId],
  );

  const teams = (teamRows.rows as { teamid: string; teamname: string }[]).map(
    (row) => ({
      teamId: row.teamid,
      teamName: row.teamname,
    }),
  );

  const matchRows = await db.query(
    `SELECT f.homeTeamId, f.awayTeamId, r.homeGoals, r.awayGoals
       FROM fixtures f
       JOIN result r ON r.fixtureId=f.fixtureId
      WHERE f.seasonCompetitionId=$1`,
    [seasonCompetitionId],
  );

  const matches: MatchPlayed[] = (
    matchRows.rows as {
      hometeamid: string;
      awayteamid: string;
      homegoals: number;
      awaygoals: number;
    }[]
  ).map((row) => ({
    homeTeamId: row.hometeamid,
    awayTeamId: row.awayteamid,
    homeGoals: row.homegoals,
    awayGoals: row.awaygoals,
  }));

  return computeStandings({
    competitionId: sc.competitionId,
    teams,
    matches,
    config: {
      pointsWin: sc.pointsWin,
      pointsLoss: sc.pointsLoss,
      pointsDraw: sc.pointsDraw,
    },
    tiebreakers: sc.tiebreakers,
  });
}
