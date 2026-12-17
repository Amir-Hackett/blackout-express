// Grades for each train and the night's totals. Unseen, with every piece of loot, inside the par
// time is an S; unseen alone is an A; spotted once a B; more a C.

export function gradeLevel(world) {
  const unseen = world.timesSpotted === 0;
  const allLoot = world.lootTaken === world.loot.length;
  const inPar = world.time <= world.level.par;
  let grade = 'C';
  if (unseen && allLoot && inPar) grade = 'S';
  else if (unseen) grade = 'A';
  else if (world.timesSpotted === 1) grade = 'B';
  return {
    id: world.level.id,
    name: world.level.name,
    station: world.level.station,
    prize: world.prize.name,
    seconds: world.time,
    par: world.level.par,
    spotted: world.timesSpotted,
    loot: world.lootTaken,
    lootTotal: world.loot.length,
    unseen,
    nearMisses: world.nearMissesSurvived ?? 0,
    grade,
    tries: 1,
  };
}

const POINTS = { S: 4, A: 3, B: 2, C: 1 };

/** The night's totals over every finished level. */
export function totalTheNight(results) {
  const totals = { seconds: 0, spotted: 0, loot: 0, lootTotal: 0, unseen: 0, nearMisses: 0, prizes: results.length, tries: 0, grade: 'C' };
  let points = 0;
  for (const result of results) {
    totals.seconds += result.seconds;
    totals.nearMisses += result.nearMisses ?? 0;
    totals.spotted += result.spotted;
    totals.loot += result.loot;
    totals.lootTotal += result.lootTotal;
    totals.unseen += result.unseen ? 1 : 0;
    totals.tries += result.tries;
    points += POINTS[result.grade];
  }
  const mean = results.length > 0 ? points / results.length : 0;
  totals.grade = mean >= 3.75 ? 'S' : mean >= 2.75 ? 'A' : mean >= 1.75 ? 'B' : 'C';
  return totals;
}

export function formatClock(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
