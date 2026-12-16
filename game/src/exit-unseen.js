// The way off the train: the rear coupling to uncouple, or the siding to jump to ahead of the
// engine. Reached with the prize, it ends the level; reached with no guard ever having spotted the
// thief, the run counts as unseen.
import { THIEF } from './tuning-numbers.js';

export function thiefIsAtExit(world) {
  const zone = world.train.exitZone;
  const thief = world.thief;
  return !thief.onRoof && thief.x > zone.x - 2 && thief.x < zone.x + zone.w + 2 && thief.y > zone.y && thief.y < zone.y + zone.h;
}

/** Leave the train if the thief stands at the exit holding the prize. */
export function reachExitUnseen(world) {
  if (!thiefIsAtExit(world)) {
    world.exitNagged = false;
    return false;
  }
  if (!world.thief.hasPrize) {
    if (!world.exitNagged) world.say('NOT WITHOUT THE PRIZE', 2);
    world.exitNagged = true;
    return false;
  }
  const chased = world.guards.some((guard) => guard.state === 'chasing' && Math.hypot(guard.x - world.thief.x, guard.y - world.thief.y) < THIEF.radius * 12);
  world.endRun('escaped', world.timesSpotted === 0 && !chased ? 'Off the train unseen' : 'Off the train');
  return true;
}
