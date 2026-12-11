import type { Fixture, SaveMember } from "@league/shared";

export type AdvanceFixture = {
  fixtureId: string;
  homeTeamId: string;
  awayTeamId: string;
  matchDay: number;
};

type AdvanceMember = Pick<SaveMember, "teamId" | "status" | "autoSim">;

//adding team ids of human players in the lobby
export function humanTeamIds(members: readonly AdvanceMember[]): Set<string> {
  const ids = new Set<string>();
  for (let i = 0; i < members.length; i++) {
    if (members[i]?.status == "active" && members[i]?.teamId != null) {
      const memberTeamId = members[i]?.teamId;
      if (memberTeamId == null) continue;
      ids.add(memberTeamId);
    }
  }
  return ids;
}

export function isHumanFixture(
  fixture: Pick<AdvanceFixture, "homeTeamId" | "awayTeamId">,
  humanTeamIds: ReadonlySet<string>,
): boolean {
  //as fictuer is a pick parameter it accepts a object of {homeTeamId,awayteamId}
  return (
    humanTeamIds.has(fixture.homeTeamId) || humanTeamIds.has(fixture.awayTeamId)
  );
}

export function earliestPendingMatchDay(
  fixtures: readonly AdvanceFixture[],
  humanTeamIds: ReadonlySet<string>,
  resolvedFixtureIds: ReadonlySet<string>,
): number | null {
  let MinMatchDay: number | null = null;
  for (const fixture of fixtures) {
    if (resolvedFixtureIds.has(fixture.fixtureId)) continue;
    const homeTeamId = fixture.homeTeamId;
    const awayTeamId = fixture.awayTeamId;
    if (!isHumanFixture({ homeTeamId, awayTeamId }, humanTeamIds)) continue;
    if (MinMatchDay == null || fixture.matchDay < MinMatchDay) {
      MinMatchDay = fixture.matchDay;
    }
  }
  return MinMatchDay;
}

export function waitingOn(
  fixtures: readonly AdvanceFixture[],
  humanTeamIds: ReadonlySet<string>,
  resolvedFixtureIds: ReadonlySet<string>,
): AdvanceFixture[] {
  let waiting_on: AdvanceFixture;
  const minMatchDay = earliestPendingMatchDay(
    fixtures,
    humanTeamIds,
    resolvedFixtureIds,
  );

  if (minMatchDay == null) {
    return [];
  }

  const waiting:AdvanceFixture[]=[];

  for(const fixture of fixtures){
    if(fixture.matchDay!==minMatchDay) continue
    if(resolvedFixtureIds.has(fixture.fixtureId))continue
    let homeTeamId=fixture.homeTeamId;
    let awayTeamId=fixture.awayTeamId;
    if(!isHumanFixture({homeTeamId,awayTeamId},humanTeamIds))continue

    waiting.push(fixture);
  }

  return waiting
}

