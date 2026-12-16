// The brakeman's answer to the dark. When a tunnel reaches him he sets his lantern down at his feet
// and stands guard by it, turning slowly: a lit island in the black that he sees across, though
// only the way he faces. When the light returns he picks it up and goes on. A snuffer puts the
// lantern out, and then he is as blind as anyone; a lamplighter will light it again.
import { LANTERN } from './tuning-numbers.js';
import { lampIsLit } from './lamp-snuffer.js';
import { hasLineOfSight } from './cover-blocks-sight.js';
import { angleBetween } from './vision-cones.js';

/** One step for a guard with a lantern: set it down once the dark has him, pick it up after. */
export function tendLantern(guard, world, dt) {
  if (!guard.traits.lantern) return;
  if (guard.tunnel) {
    if (guard.lantern) return;
    guard.lanternTimer = (guard.lanternTimer ?? 0) + dt;
    if (guard.lanternTimer < LANTERN.setDownSeconds) return;
    const lamp = { x: guard.x + Math.cos(guard.facing) * 12, y: guard.y + Math.sin(guard.facing) * 12, lantern: true, radius: LANTERN.radius };
    world.train.lamps.push(lamp);
    guard.lantern = lamp;
    world.events.push({ type: 'lantern' });
    return;
  }
  guard.lanternTimer = 0;
  if (!guard.lantern) return;
  world.train.lamps.splice(world.train.lamps.indexOf(guard.lantern), 1);
  guard.lantern = null;
}

/** True while his lantern stands lit beside him. */
export function lanternBurns(guard) {
  return Boolean(guard.lantern && lampIsLit(guard.lantern));
}

/** How near the thief is within his lantern's pool and his view (0 at the lantern), or null when unseen. */
export function lanternSight(guard, world) {
  if (!lanternBurns(guard)) return null;
  const thief = world.thief;
  const lamp = guard.lantern;
  const reach = Math.hypot(thief.x - lamp.x, thief.y - lamp.y);
  if (reach > lamp.radius) return null;
  const bearing = Math.atan2(thief.y - guard.y, thief.x - guard.x);
  if (Math.abs(angleBetween(guard.facing, bearing)) > LANTERN.fieldOfView / 2 && Math.hypot(thief.x - guard.x, thief.y - guard.y) > 30) return null;
  if (!hasLineOfSight(lamp.x, lamp.y, thief.x, thief.y, world.sightBlockers)) return null;
  if (!hasLineOfSight(guard.x, guard.y, thief.x, thief.y, world.sightBlockers)) return null;
  return reach / lamp.radius;
}
