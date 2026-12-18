// Guards on their rounds: a fixed loop of waypoints with pauses, turned back by a locked door or a
// blocked way. The same walking code carries a guard along a found path off his round.
import { GUARD, GUARD_KINDS } from './tuning-numbers.js';
import { turnConeToward } from './vision-cones.js';
import { pushCircleOutOfRects, rayHitsRect } from './cover-blocks-sight.js';
import { carPoint } from './train-geometry.js';

export function createGuard(spec, cars) {
  const route = spec.route.map(([car, rx, y, wait]) => ({ ...carPoint(cars, car, rx, y), wait: wait ?? 0 }));
  const kind = GUARD_KINDS[spec.kind];
  return {
    kind: spec.kind,
    traits: kind,
    armed: Boolean(spec.armed),
    x: route[0].x,
    y: route[0].y,
    facing: Math.atan2(route[1 % route.length].y - route[0].y, route[1 % route.length].x - route[0].x),
    route,
    routeIndex: 1 % route.length,
    routeStep: 1,
    wait: 0,
    waitLook: 0,
    state: 'patrol',
    awareness: 0,
    target: null,
    path: [],
    pathTimer: 0,
    lastSeen: null,
    unseenFor: 0,
    stateTime: 0,
    darkTime: 0,
    inDark: false,
    match: false,
    cone: [],
    stepTimer: 0,
    moving: false,
    cause: null,
    sees: false,
    heard: null,
    relightLamp: null,
  };
}

/** How long one whole round takes at the guard's own pace, stops included: what a patient player learns. */
export function patrolRoundSeconds(guard) {
  let seconds = 0;
  guard.route.forEach((point, index) => {
    const next = guard.route[(index + 1) % guard.route.length];
    seconds += Math.hypot(next.x - point.x, next.y - point.y) / guard.traits.speed + point.wait;
  });
  return seconds;
}

/** True when the straight walk from (ax, ay) to (bx, by) runs into a locked door. */
function lockedDoorBetween(world, ax, ay, bx, by) {
  const length = Math.hypot(bx - ax, by - ay);
  if (length < 1) return false;
  for (const door of world.train.doors) {
    if (!door.locked) continue;
    if (rayHitsRect(ax, ay, (bx - ax) / length, (by - ay) / length, door, length) < length) return true;
  }
  return false;
}

/** Step toward a point at `speed`, sliding around anything solid. Returns true on arrival. */
export function walkGuardToward(guard, world, tx, ty, speed, dt) {
  const dx = tx - guard.x;
  const dy = ty - guard.y;
  const distance = Math.hypot(dx, dy);
  const stride = speed * dt;
  if (distance <= stride || distance < 0.5) {
    guard.x = tx;
    guard.y = ty;
    pushCircleOutOfRects(guard, GUARD.radius, world.moveBlockers);
    return true;
  }
  guard.x += (dx / distance) * stride;
  guard.y += (dy / distance) * stride;
  pushCircleOutOfRects(guard, GUARD.radius, world.moveBlockers);
  guard.moving = true;
  turnConeToward(guard, Math.atan2(dy, dx), dt);
  return false;
}

/** Walk the found path, point by point. Returns true when the path is used up. */
export function walkGuardAlongPath(guard, world, speed, dt) {
  if (guard.path.length === 0) return true;
  const next = guard.path[0];
  const before = Math.hypot(next.x - guard.x, next.y - guard.y);
  if (walkGuardToward(guard, world, next.x, next.y, speed, dt)) {
    guard.path.shift();
    guard.pathStuck = 0;
    return guard.path.length === 0;
  }
  // A point he cannot reach (a coin beside a chair): give it up after a moment and go on.
  const gained = before - Math.hypot(next.x - guard.x, next.y - guard.y);
  guard.pathStuck = speed > 0 && gained < speed * dt * 0.3 ? (guard.pathStuck ?? 0) + dt : 0;
  if (guard.pathStuck > 0.8) {
    guard.pathStuck = 0;
    guard.path.shift();
  }
  return guard.path.length === 0;
}

/** One step of the guard's round at `speed` (already scaled for alert and darkness). */
export function followPatrolRoute(guard, world, speed, dt) {
  if (guard.wait > 0) {
    guard.wait -= dt;
    guard.waitLook += dt;
    // While waiting a guard looks left and right of the way he is going.
    const next = guard.route[guard.routeIndex];
    const ahead = Math.atan2(next.y - guard.y, next.x - guard.x);
    turnConeToward(guard, ahead + Math.sin(guard.waitLook * 1.7) * 0.9, dt, 2.2);
    return;
  }
  const point = guard.route[guard.routeIndex];
  if (lockedDoorBetween(world, guard.x, guard.y, point.x, point.y)) {
    guard.routeStep = -guard.routeStep;
    guard.routeIndex = (guard.routeIndex + guard.routeStep + guard.route.length) % guard.route.length;
    guard.wait = 1.2;
    guard.heard = 'door';
    return;
  }
  const before = Math.hypot(point.x - guard.x, point.y - guard.y);
  if (walkGuardToward(guard, world, point.x, point.y, speed, dt)) {
    guard.wait = point.wait;
    guard.waitTotal = point.wait;
    guard.waitLook = 0;
    guard.stuckTime = 0;
    guard.routeIndex = (guard.routeIndex + guard.routeStep + guard.route.length) % guard.route.length;
    return;
  }
  // Something in the way (the tea trolley pushed into the aisle): after a moment he turns back.
  const gained = before - Math.hypot(point.x - guard.x, point.y - guard.y);
  guard.stuckTime = gained < speed * dt * 0.3 ? (guard.stuckTime ?? 0) + dt : 0;
  if (guard.stuckTime > 1.2) {
    guard.stuckTime = 0;
    guard.routeStep = -guard.routeStep;
    guard.routeIndex = (guard.routeIndex + guard.routeStep + guard.route.length) % guard.route.length;
    guard.wait = 0.8;
  }
}

/** The route point nearest the guard, where he picks his round up again. */
export function nearestRoutePoint(guard) {
  let best = 0;
  let bestDistance = Infinity;
  guard.route.forEach((point, index) => {
    const d = Math.hypot(point.x - guard.x, point.y - guard.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = index;
    }
  });
  return best;
}
