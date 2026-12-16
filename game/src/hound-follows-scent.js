// The thief leaves a scent trail on the carriage floor (never on the roof), fading after a while.
// The hound crosses it on his round, follows it toward its freshest end, light or dark, and smells
// a thief who is close by even behind cover. Climbing to the roof breaks the trail.
import { SCENT } from './tuning-numbers.js';
import { walkGuardToward } from './guard-patrols.js';

/** Drop a scent mark under the thief every so often while walking on the floor; let old ones fade. */
export function leaveScentTrail(world, dt) {
  const thief = world.thief;
  const trail = world.scent;
  while (trail.length > 0 && world.time - trail[0].t > SCENT.lifetime) trail.shift();
  if (thief.onRoof || !thief.moving) return;
  thief.scentTimer -= dt;
  if (thief.scentTimer > 0) return;
  thief.scentTimer = SCENT.dropEvery;
  trail.push({ x: thief.x, y: thief.y, t: world.time });
}

/** The freshest scent mark within `radius` of the hound that is newer than `after`, or null. */
export function freshestScentNear(world, x, y, radius, after) {
  let best = null;
  for (const mark of world.scent) {
    if (mark.t <= after) continue;
    if (Math.hypot(mark.x - x, mark.y - y) > radius) continue;
    if (best === null || mark.t > best.t) best = mark;
  }
  return best;
}

/** On his round, does the hound cross the trail? Returns the mark to follow, or null. */
export function houndPicksUpTrail(guard, world) {
  return freshestScentNear(world, guard.x, guard.y, SCENT.followRadius, world.time - SCENT.lifetime);
}

/**
 * Follow the trail mark by mark toward its freshest end. Returns false once the trail goes cold
 * (no newer mark within reach), when the hound casts about instead.
 */
export function followScentTrail(guard, world, speed, dt) {
  const mark = guard.target;
  if (mark === null) return false;
  if (walkGuardToward(guard, world, mark.x, mark.y, speed, dt)) {
    const next = freshestScentNear(world, guard.x, guard.y, SCENT.followRadius * 1.6, mark.t);
    if (next === null) return false;
    guard.target = next;
  }
  return true;
}

/** How strongly the hound smells the thief right now (per second), or 0. */
export function houndSmellsThief(guard, thief) {
  if (thief.onRoof) return 0;
  const distance = Math.hypot(thief.x - guard.x, thief.y - guard.y);
  if (distance > SCENT.sniffRadius) return 0;
  const near = 1 - distance / SCENT.sniffRadius;
  return (0.5 + 1.6 * near) * (thief.crouching ? 0.6 : 1);
}
