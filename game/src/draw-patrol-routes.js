// The guards' rounds drawn on the floor so they can be learnt by watching: faint dotted loops while
// the camera follows the thief, bright loops with each round's time when the whole train is in view.
import { patrolRoundSeconds } from './patrols-you-can-learn.js';
import { disc } from './paint-helpers.js';
import { worldToScreen } from './camera-follow.js';
import { VIEW } from './tuning-numbers.js';

const ROUTE_GOLD = [255, 214, 120];
const ROUTE_NOSE = [200, 160, 120];

/** Each guard's loop on the floor, with a dot where he stops to look about. */
export function drawPatrolRoutes(context, world) {
  const plan = world.camera.plan;
  context.save();
  context.setLineDash(plan > 0.5 ? [10, 8] : [3, 7]);
  context.lineWidth = 2 + plan * 2;
  for (const guard of world.guards) {
    const [r, g, b] = guard.traits.nose ? ROUTE_NOSE : ROUTE_GOLD;
    context.strokeStyle = `rgba(${r},${g},${b},${0.32 + plan * 0.5})`;
    context.beginPath();
    guard.route.forEach((point, index) => (index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)));
    context.closePath();
    context.stroke();
    for (const point of guard.route) {
      if (point.wait > 0) disc(context, `rgba(${r},${g},${b},${0.4 + plan * 0.5})`, point.x, point.y, 3.5 + plan * 2.5);
    }
  }
  context.restore();
}

/** Where on screen a guard's round time goes: beside the route's stop farthest from the aisle. */
export function roundBadgeAnchor(world, guard) {
  let best = guard.route[0];
  for (const point of guard.route) if (Math.abs(point.y - 388) > Math.abs(best.y - 388)) best = point;
  return worldToScreen(world.camera, best.x, best.y);
}

/** Each guard's round time, in seconds, as a badge on his route (plan view only). */
export function drawRoundTimes(context, world, isClear) {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold 18px "Helvetica Neue", Arial, sans-serif';
  for (const guard of world.guards) {
    // A sleeper walks no round: the plan view tags him with his sleep instead.
    if (guard.state === 'asleep') continue;
    const at = roundBadgeAnchor(world, guard);
    const text = `${Math.round(patrolRoundSeconds(guard))}s ROUND`;
    const w = context.measureText(text).width + 14;
    const spot = [[at.x - w / 2, at.y - 34], [at.x - w / 2, at.y + 10], [at.x + 10, at.y - 12], [at.x - w - 10, at.y - 12],
      [at.x - w / 2, at.y - 66], [at.x - w / 2, at.y + 42], [at.x + 30, at.y - 46], [at.x - w - 30, at.y - 46], [at.x + 30, at.y + 22], [at.x - w - 30, at.y + 22]]
      .find(([x, y]) => x >= 6 && x + w <= VIEW.width - 6 && isClear(world, x, y, w, 24, 8));
    if (!spot) continue;
    const [x, y] = spot;
    world.screenLabels?.push({ x, y, w, h: 24 });
    context.fillStyle = 'rgba(12,10,4,0.85)';
    context.fillRect(x, y, w, 24);
    context.strokeStyle = guard.traits.nose ? '#c8a078' : '#ffd678';
    context.lineWidth = 1.5;
    context.strokeRect(x, y, w, 24);
    context.fillStyle = '#ffe6a8';
    context.fillText(text, x + w / 2, y + 13);
  }
  context.restore();
}
