// The tea trolley: a cart in the dining car aisle that the thief can push, cover that moves with
// her. It blocks sight and feet like any seat, and stops against anything solid.
import { THIEF } from './tuning-numbers.js';
import { circleHitsRects } from './cover-blocks-sight.js';

export function createTeaTrolley(x, y) {
  return { x: x - 22, y: y - 15, w: 44, h: 30, kind: 'trolley' };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function trolleyIsClear(world, trolley) {
  for (const r of world.moveBlockers) {
    if (r === trolley) continue;
    if (rectsOverlap(r, trolley)) return false;
  }
  return true;
}

/** If the thief walked into the trolley, shove it along by the same step, axis by axis. */
export function pushTeaTrolley(world, thief, dx, dy) {
  const trolley = world.trolley;
  if (!circleHitsRects(thief.x, thief.y, THIEF.radius, [trolley])) return false;
  let moved = false;
  for (const [ax, ay] of [[dx, 0], [0, dy]]) {
    if (ax === 0 && ay === 0) continue;
    trolley.x += ax;
    trolley.y += ay;
    if (trolleyIsClear(world, trolley)) moved = true;
    else {
      trolley.x -= ax;
      trolley.y -= ay;
    }
  }
  if (moved) world.blockersMoved = true;
  return moved;
}
