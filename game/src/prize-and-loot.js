// The prize each train carries (the level cannot be left without it) and the smaller loot lying
// about for a better grade. Both are lifted by walking over them on the carriage floor.
import { THIEF } from './tuning-numbers.js';
import { carPoint } from './train-geometry.js';

export function placePrizeAndLoot(level, cars) {
  const prize = { ...carPoint(cars, level.prize.car, level.prize.rx, level.prize.y), name: level.prize.name, taken: false };
  const loot = level.loot.map(([car, rx, y]) => ({ ...carPoint(cars, car, rx, y), taken: false }));
  return { prize, loot };
}

/** Lift whatever the thief is standing on. */
export function liftPrizeAndLoot(world) {
  const thief = world.thief;
  if (thief.onRoof) return;
  const reach = THIEF.radius + 10;
  if (!world.prize.taken && Math.hypot(world.prize.x - thief.x, world.prize.y - thief.y) < reach) {
    world.prize.taken = true;
    thief.hasPrize = true;
    world.say(`${world.prize.name.toUpperCase()} LIFTED · NOW REACH THE EXIT`, 1.8);
    world.events.push({ type: 'prize' });
  }
  for (const item of world.loot) {
    if (item.taken || Math.hypot(item.x - thief.x, item.y - thief.y) > reach) continue;
    item.taken = true;
    world.lootTaken += 1;
    world.events.push({ type: 'loot' });
  }
}
