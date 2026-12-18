// In a near miss, the nearest spot the thief can walk to straight where cover breaks the seeing
// guard's line of sight: what the meter's "break his line of sight" means, marked on the floor.
import { LAYOUT, THIEF } from './tuning-numbers.js';
import { circleHitsRects, hasLineOfSight } from './cover-blocks-sight.js';

const REACHES = [36, 60, 84, 108, 132];
const DIRECTIONS = 20;

/** Whether (x, y) lies inside a cone given as a flat list of world points. */
function insideCone(cone, x, y) {
  if (!cone || cone.length < 6) return false;
  let inside = false;
  for (let i = 0, j = cone.length - 2; i < cone.length; j = i, i += 2) {
    const [ax, ay, bx, by] = [cone[i], cone[i + 1], cone[j], cone[j + 1]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

/** The guard watching the thief hardest, or null when none sees her. */
export function watchingGuard(world) {
  let best = null;
  for (const guard of world.guards) if (guard.sees && guard.awareness > 0.02 && (!best || guard.awareness > best.awareness)) best = guard;
  return best;
}

/** The nearest spot out of his sight, or null when there is none within reach. */
export function findBreakSightSpot(world, guard) {
  const thief = world.thief;
  const { trainTop, trainBottom, wall } = LAYOUT;
  for (const reach of REACHES) {
    let best = null;
    for (let i = 0; i < DIRECTIONS; i += 1) {
      const angle = (i / DIRECTIONS) * Math.PI * 2;
      const x = thief.x + Math.cos(angle) * reach;
      const y = thief.y + Math.sin(angle) * reach;
      if (y < trainTop + wall + THIEF.radius || y > trainBottom - wall - THIEF.radius) continue;
      if (circleHitsRects(x, y, THIEF.radius, world.moveBlockers)) continue;
      if (!hasLineOfSight(thief.x, thief.y, x, y, world.moveBlockers)) continue;
      if (hasLineOfSight(guard.x, guard.y, x, y, world.sightBlockers)) continue;
      if (world.guards.some((other) => insideCone(other.cone, x, y))) continue;
      // Of the hidden spots at this reach, the one farthest from the guard.
      const away = Math.hypot(x - guard.x, y - guard.y);
      if (!best || away > best.away) best = { x, y, away };
    }
    if (best) return best;
  }
  return null;
}
