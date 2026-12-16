// Guards' vision cones, cast ray by ray against the same rectangles that block movement, so a cone
// is cut off by every seat, sack and partition in its way. The polygon is what is drawn; the test
// below is what detects, and both use the same rays and blockers.
import { GUARD } from './tuning-numbers.js';
import { castSightRay, hasLineOfSight } from './cover-blocks-sight.js';

/** Fill `guard.cone` with the cone's outline: the eye, then one point per ray across the arc. */
export function castVisionCone(guard, length, halfAngle, blockers) {
  const points = guard.cone;
  points.length = 0;
  points.push(guard.x, guard.y);
  const rays = GUARD.coneRays;
  for (let index = 0; index <= rays; index += 1) {
    const angle = guard.facing - halfAngle + (2 * halfAngle * index) / rays;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const reach = castSightRay(guard.x, guard.y, dx, dy, length, blockers);
    points.push(guard.x + dx * reach, guard.y + dy * reach);
  }
  return points;
}

/** The smallest signed difference between two angles, in (-PI, PI]. */
export function angleBetween(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/** Turn `guard.facing` toward `target` at the guard's turn rate: cones swing, they never snap. */
export function turnConeToward(guard, target, dt, rate = GUARD.turnRate) {
  const d = angleBetween(guard.facing, target);
  const most = rate * dt;
  guard.facing += Math.max(-most, Math.min(most, d));
}

/**
 * Is the point inside the cone and in plain sight? Returns null when not, else how far it is
 * (0 at the eye, 1 at the cone's tip) and how near the cone's edge (0 centre, 1 edge).
 */
export function seesPointInCone(guard, x, y, length, halfAngle, blockers) {
  const dx = x - guard.x;
  const dy = y - guard.y;
  const distance = Math.hypot(dx, dy);
  if (distance > length) return null;
  const off = Math.abs(angleBetween(guard.facing, Math.atan2(dy, dx)));
  if (distance > GUARD.radius + 4 && off > halfAngle) return null;
  if (!hasLineOfSight(guard.x, guard.y, x, y, blockers)) return null;
  return { near: distance / length, edge: off / halfAngle, distance };
}
