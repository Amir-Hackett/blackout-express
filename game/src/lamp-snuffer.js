// Ceiling lamps light the floor with cast shadows; a thief in lamplight is seen the full length of a
// cone. Tunnels put lamps out; the snuffer puts one out until the lamplighter relights it.
import { LAMP, THIEF } from './tuning-numbers.js';
import { isDarkAt } from './tunnel-darkness.js';
import { hasLineOfSight } from './cover-blocks-sight.js';

export function lampIsLit(lamp) {
  return !lamp.snuffed && !lamp.dark;
}

/** Mark the lamps the tunnel has put out this step. */
export function darkenLampsInTunnel(world) {
  // A brakeman's lantern burns on in a tunnel: that is what it is for.
  for (const lamp of world.train.lamps) lamp.dark = !lamp.lantern && isDarkAt(lamp.x, world.line);
}

/** True when a burning lamp shines on the point, nothing in between. */
export function pointIsLamplit(world, x, y) {
  for (const lamp of world.train.lamps) {
    if (!lampIsLit(lamp)) continue;
    if (Math.hypot(lamp.x - x, lamp.y - y) > (lamp.radius ?? LAMP.radius)) continue;
    if (hasLineOfSight(lamp.x, lamp.y, x, y, world.sightBlockers)) return true;
  }
  return false;
}

/** The lamp within reach of the thief, or null. */
export function lampWithinReach(world) {
  const thief = world.thief;
  let best = null;
  let bestDistance = THIEF.reach + 18;
  for (const lamp of world.train.lamps) {
    const d = Math.hypot(lamp.x - thief.x, lamp.y - thief.y);
    if (d < bestDistance && !lamp.snuffed) {
      best = lamp;
      bestDistance = d;
    }
  }
  return best;
}

/** Put out the nearest lamp. Returns true if one went out. */
export function snuffNearestLamp(world) {
  if (!world.tools.snuffer || world.thief.onRoof) return false;
  const lamp = lampWithinReach(world);
  if (lamp === null) return false;
  lamp.snuffed = true;
  lamp.relight = 0;
  world.lampsSnuffed += 1;
  return true;
}

/** A snuffed lamp the lamplighter can see to on his side of the train, or null. */
export function findLampToRelight(guard, world) {
  let best = null;
  let bestDistance = 420;
  for (const lamp of world.train.lamps) {
    if (!lamp.snuffed || lamp.dark) continue;
    const d = Math.hypot(lamp.x - guard.x, lamp.y - guard.y);
    if (d < bestDistance) {
      best = lamp;
      bestDistance = d;
    }
  }
  return best;
}

/** The lamplighter at work: returns true once the lamp burns again. */
export function relightLamp(lamp, guard, dt) {
  lamp.relight = (lamp.relight ?? 0) + dt;
  guard.facing = Math.atan2(lamp.y - guard.y, lamp.x - guard.x);
  if (lamp.relight < LAMP.relightSeconds) return false;
  lamp.snuffed = false;
  lamp.relight = 0;
  return true;
}
