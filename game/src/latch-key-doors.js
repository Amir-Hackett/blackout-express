// The latch key: lock a gangway door. A locked door is solid and opaque: a guard whose round runs
// through it turns back, and searchers must go round, which on a train means they cannot.
import { THIEF } from './tuning-numbers.js';

/** The gangway door within reach, or null. */
export function doorWithinReach(world) {
  const thief = world.thief;
  for (const door of world.train.doors) {
    const cx = door.x + door.w / 2;
    const cy = door.y + door.h / 2;
    if (Math.abs(cx - thief.x) < THIEF.reach + 6 && Math.abs(cy - thief.y) < door.h / 2 + 8) return door;
  }
  return null;
}

/** Lock the door in reach with a latch key, stepping the thief clear of it. */
export function lockGangwayDoor(world) {
  const thief = world.thief;
  if (world.tools.keys <= 0 || thief.onRoof) return false;
  const door = doorWithinReach(world);
  if (door === null || door.locked) return false;
  for (const guard of world.guards) {
    if (Math.abs(guard.x - (door.x + door.w / 2)) < 16 && Math.abs(guard.y - (door.y + door.h / 2)) < 40) return false;
  }
  door.locked = true;
  world.tools.keys -= 1;
  world.blockersMoved = true;
  const side = thief.x < door.x + door.w / 2 ? -1 : 1;
  thief.x = door.x + door.w / 2 + side * (door.w / 2 + THIEF.radius + 1);
  world.events.push({ type: 'lock' });
  return true;
}
