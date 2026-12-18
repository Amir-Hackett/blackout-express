// Sleeping darts from the cane blowpipe, fired at the pointer and stopped by walls and cover. A guard
// hit unawares slumps asleep at once; one already alert, or who saw the shot, fights the drug for a
// few seconds and comes for the place it came from. A miss clatters down and guards go to look.
import { AWARENESS, DART, GUARD } from './tuning-numbers.js';
import { castSightRay } from './cover-blocks-sight.js';
import { seesPointInCone } from './vision-cones.js';
import { coneHalfAngleOf, coneIsLit, coneReachOf } from './cones-react-as-you-expect.js';
import { makeNoise, sendGuardToInvestigate } from './guard-investigates-noise.js';
import { putGuardToSleep } from './sleepers-raise-the-alarm.js';

const ROUSED = ['noticed', 'investigating', 'searching', 'chasing', 'tracking'];

/** A guard sees the shot when the thief stands inside his burning cone with nothing between them. */
function seesTheShot(world, guard) {
  if (guard.sees) return true;
  if (!coneIsLit(guard)) return false;
  const thief = world.thief;
  return seesPointInCone(guard, thief.x, thief.y, coneReachOf(guard, world.alert), coneHalfAngleOf(guard), world.sightBlockers) !== null;
}

/** Fire a dart toward (tx, ty); the first waking guard on its line takes it. False when none is fired. */
export function fireDart(world, tx, ty) {
  const thief = world.thief;
  if (world.tools.darts <= 0 || thief.climbing > 0 || thief.onRoof || thief.busy > 0 || thief.dragging) return false;
  const length = Math.hypot(tx - thief.x, ty - thief.y);
  if (length < 4) return false;
  const ux = (tx - thief.x) / length;
  const uy = (ty - thief.y) / length;
  // Aimed at the pointer, it flies on to its full reach unless a wall or cover stops it first.
  const travel = Math.max(0, castSightRay(thief.x, thief.y, ux, uy, DART.range, world.sightBlockers) - 4);
  let target = null;
  let nearest = travel + DART.hitRadius;
  for (const guard of world.guards) {
    if (guard.state === 'asleep') continue;
    const along = (guard.x - thief.x) * ux + (guard.y - thief.y) * uy;
    const across = Math.abs((guard.x - thief.x) * uy - (guard.y - thief.y) * ux);
    if (along < 0 || along > nearest || across > DART.hitRadius) continue;
    target = guard;
    nearest = along;
  }
  const at = target ? Math.min(nearest, travel) : travel;
  world.tools.darts -= 1;
  world.dartsFired += 1;
  thief.facing = Math.atan2(uy, ux);
  const saw = target !== null && seesTheShot(world, target);
  world.darts.push({ fromX: thief.x, fromY: thief.y, x: thief.x, y: thief.y, toX: thief.x + ux * at, toY: thief.y + uy * at, angle: thief.facing, age: 0, flight: Math.max(0.05, at / DART.speed), target, saw, landed: false });
  world.events.push({ type: 'dart', x: thief.x });
  return true;
}

function strikeGuard(world, guard, dart) {
  world.events.push({ type: 'dart-hit', x: guard.x });
  const alert = dart.saw || ROUSED.includes(guard.state) || guard.awareness >= AWARENESS.noticed;
  if (!alert) {
    putGuardToSleep(world, guard, DART.sleepSeconds, 'dart');
    return;
  }
  guard.drowsy = DART.drowsySeconds;
  if (guard.state === 'chasing') return;
  sendGuardToInvestigate(world, guard, dart.fromX, dart.fromY, 'dart');
  guard.awareness = Math.max(guard.awareness, AWARENESS.investigating);
}

/** Fly the darts and count down the guards fighting one off. */
export function flyDarts(world, dt) {
  for (const dart of world.darts) {
    if (dart.landed) continue;
    dart.age += dt;
    const t = Math.min(1, dart.age / dart.flight);
    dart.x = dart.fromX + (dart.toX - dart.fromX) * t;
    dart.y = dart.fromY + (dart.toY - dart.fromY) * t;
    if (t < 1) continue;
    dart.landed = true;
    const guard = dart.target;
    if (guard && guard.state !== 'asleep' && Math.hypot(guard.x - dart.x, guard.y - dart.y) < DART.hitRadius + GUARD.radius) {
      dart.hit = true;
      strikeGuard(world, guard, dart);
    } else {
      makeNoise(world, dart.x, dart.y, DART.missNoise, 'dart');
      world.events.push({ type: 'dart-miss', x: dart.x });
    }
  }
  for (const guard of world.guards) {
    if (!(guard.drowsy > 0) || guard.state === 'asleep') continue;
    guard.drowsy -= dt;
    if (guard.drowsy <= 0) putGuardToSleep(world, guard, DART.sleepSeconds, 'dart');
  }
}
