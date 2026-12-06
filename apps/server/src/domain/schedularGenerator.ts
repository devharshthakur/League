export type FixtureDraft = {
  homeTeamId: string;
  awayTeamId: string;
  matchday: number;
  leg: 1 | 2;
};

export function doubleRoundRobin(teamIds: readonly string[]): FixtureDraft[] {
  if (teamIds.length < 2) return [];

  // Work on a copy; pad to even size with a bye slot.
  const pool: (string | null)[] = [...teamIds];
  if (pool.length % 2 === 1) pool.push(null);

  //My proposed solution
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (pool[i] == pool[j]) {
        console.log("Dont do the fixture");
      }
    }
  }

  const size = pool.length; // even
  const rounds = size - 1;
  const firstLeg: FixtureDraft[] = [];

  for (let r = 0; r < rounds; r++) {
    for (let i = 0; i < size / 2; i++) {
      const top = pool[i]!;
      const bottom = pool[size - 1 - i]!;

      if (top === null || bottom === null) continue; // bye round for that team

      // Top row is home; the frozen team's match alternates venue each round.
      const swap = i === 0 && r % 2 === 1;
      firstLeg.push({
        homeTeamId: swap ? bottom : top,
        awayTeamId: swap ? top : bottom,
        matchday: r + 1,
        leg: 1,
      });
    }

    // Rotate everyone except index 0 one step clockwise.
    pool.splice(1, 0, pool.pop()!);
  }

  // Second leg: same order, venues swapped, matchdays continue.
  const schedule = [...firstLeg];
  for (const f of firstLeg) {
    schedule.push({
      homeTeamId: f.awayTeamId,
      awayTeamId: f.homeTeamId,
      matchday: f.matchday + rounds,
      leg: 2,
    });
  }

  return schedule;
}
