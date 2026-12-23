//tiebreaker for two teams

export type HeadToHeadStats = {
  //ID goal points
  teamId: string;
  teamGoal: number;
  teamGoalAgainst: number; //goal conceded in the mini league
  teamPoints: number;
};

export type MatchPlayed = {
  homeTeamId: string;
  homeGoals: number;
  awayTeamId: string;
  awayGoals: number;
};

export type PointsConfig = {
  pointsWin: number;
  pointsLoss: number;
  pointsDraw: number;
};

//building mini table for teams who are still tied after totalGoalDifference and totalPointsDifference
//and returns a key value map
export function buildMiniTable(
  matchesplayed: MatchPlayed[],
  tiedTeamIds: string[],
  pointsConfig: PointsConfig,
): Map<string, HeadToHeadStats> {
  const tied = new Set(tiedTeamIds);
  const table = new Map<string, HeadToHeadStats>();

  for (const teamId of tiedTeamIds) {
    table.set(teamId, {
      teamId,
      teamGoal: 0,
      teamGoalAgainst: 0,
      teamPoints: 0,
    });
  }

  for (const m of matchesplayed) {
    if (!tied.has(m.homeTeamId) || !tied.has(m.awayTeamId)) continue;

    const home = table.get(m.homeTeamId);
    const away = table.get(m.awayTeamId);

    if (!home || !away) continue; //if home and away are undefined
    //goals
    home.teamGoal += m.homeGoals;
    away.teamGoal += m.awayGoals;

    home.teamGoalAgainst += m.awayGoals;
    away.teamGoalAgainst += m.homeGoals;

    //points
    if (m.homeGoals > m.awayGoals) {
      home.teamPoints += pointsConfig.pointsWin;
      away.teamPoints += pointsConfig.pointsLoss;
    } else if (m.homeGoals < m.awayGoals) {
      away.teamPoints += pointsConfig.pointsWin;
      home.teamPoints += pointsConfig.pointsLoss;
    } else {
      home.teamPoints += pointsConfig.pointsDraw;
      away.teamPoints += pointsConfig.pointsDraw;
    }
  }

  return table;
}
//goals scored and conceded by both teams across season
export type SeasonWideStats = {
  //GoalScored GoalsConceded
  teamGoalsScored: number;
  teamGoalsConceded: number;
};

export type Ordering = -1 | 0 | 1;
/*for deciding which team will win after the tibreaker function evaluates we will use -1,0,1 for this 
-1 ->team A is top
1 ->team B is top 
0 ->they are tied in the tiebreaker too move to the next tiebreaker

we are using these as sort(A,B)=>tiebreaker1(a,b)|| tiebreaker2(a,b) will read -1 returning from tiebreaker function and will it put A above B 
if it reads 1 then it will put B above A 
and if it reads 0 it will move towards the next tiebreaker
*/

export function headToHeadGoalDifference(
  a: HeadToHeadStats,
  b: HeadToHeadStats,
): Ordering {
  const teamAdiff = a.teamGoal - a.teamGoalAgainst;
  const teamBdiff = b.teamGoal - b.teamGoalAgainst;

  if (teamAdiff > teamBdiff) return -1;
  if (teamAdiff < teamBdiff) return 1;

  return 0;
}

export function headToHeadPointsDifference(
  a: HeadToHeadStats,
  b: HeadToHeadStats,
): Ordering {
  if (a.teamPoints > b.teamPoints) {
    return -1;
  }
  if (a.teamPoints < b.teamPoints) {
    return 1;
  }
  return 0;
}

export function totalGoalDifference(
  a: SeasonWideStats,
  b: SeasonWideStats,
): Ordering {
  const teamAGoalDiff: number = a.teamGoalsScored - a.teamGoalsConceded;
  const teamBGoalDiff: number = b.teamGoalsScored - b.teamGoalsConceded;

  if (teamAGoalDiff > teamBGoalDiff) {
    return -1;
  }

  if (teamAGoalDiff < teamBGoalDiff) {
    return 1;
  }

  return 0;
}

export function totalGoalScored(
  a: SeasonWideStats,
  b: SeasonWideStats,
): Ordering {
  if (a.teamGoalsScored > b.teamGoalsScored) {
    return -1;
  }

  if (a.teamGoalsScored < b.teamGoalsScored) {
    return 1;
  }

  return 0;
}

export function sortTiedTeams(
  matchesplayed: MatchPlayed[],
  tiedTeamIds: string[],
  pointsConfig: PointsConfig,
): HeadToHeadStats[] {
  const miniTable = buildMiniTable(matchesplayed, tiedTeamIds, pointsConfig);

  const tiedRows = tiedTeamIds
    .map((teamId) => miniTable.get(teamId))
    .filter((row): row is HeadToHeadStats => row !== undefined);

  tiedRows.sort(
    (a, b) =>
      headToHeadPointsDifference(a, b) || headToHeadGoalDifference(a, b),
  );

  return tiedRows;
}
