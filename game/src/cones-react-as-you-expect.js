// Cones react as you expect: lamplight, posture, the cone's edge and the dark set how fast a guard
// notices the thief; cover and the roof stop him seeing her at all.
import { ALERT, GUARD, SLEEPER } from './tuning-numbers.js';
import { seesPointInCone } from './vision-cones.js';
import { hasLineOfSight } from './cover-blocks-sight.js';
import { darkSightRadius } from './guards-in-the-dark.js';
import { houndSmellsThief } from './hound-follows-scent.js';
import { isDarkAt } from './tunnel-darkness.js';
import { lanternSight } from './brakeman-lantern.js';

/** The cone this guard casts now: its reach grows with each alert step. */
export function coneReachOf(guard, alert) {
  return GUARD.coneLength * guard.traits.cone * (1 + ALERT.coneGrowth * alert);
}

export function coneHalfAngleOf(guard) {
  return guard.traits.torch ? GUARD.coneHalfAngle * 0.78 : GUARD.coneHalfAngle;
}

/** True when the guard's cone is burning: lit carriage, or his own torch, and he is awake. */
export function coneIsLit(guard) {
  return guard.traits.cone > 0 && !guard.inDark && guard.state !== 'asleep';
}

/** Whether a lit cone makes out a point: lamplit, the whole cone; in shadow, its near part; in a tunnel, a sliver. */
export function coneSightOf(guard, world, x, y, lamplit) {
  const seen = seesPointInCone(guard, x, y, coneReachOf(guard, world.alert), coneHalfAngleOf(guard), world.sightBlockers);
  if (seen === null) return null;
  const inTunnel = isDarkAt(x, world.line);
  const torchlit = guard.traits.torch && guard.tunnel;
  const lit = (lamplit && !inTunnel) || torchlit;
  const sightShare = inTunnel && !torchlit ? 0.22 : lit ? 1 : GUARD.shadowSightShare;
  if (seen.near > sightShare) return null;
  return { near: 1 - seen.near / sightShare, at: seen.near, edge: seen.edge, lit, torchlit };
}

function postureFactor(thief) {
  if (thief.crouching) return 0.42;
  if (thief.running) return 1.55;
  return thief.moving ? 1 : 0.72;
}

/** How fast this guard's awareness of the thief grows this step (per second), and why. */
export function measureSightGain(guard, world) {
  const thief = world.thief;
  guard.sees = false;
  if (guard.state === 'asleep' || (thief.onRoof && thief.climbing <= 0)) return 0;
  // A guard woken from a dart or the handkerchief is wary: he notices faster for a while.
  return measureRawGain(guard, world, thief) * (guard.waryFor > 0 ? SLEEPER.waryGain : 1);
}

function measureRawGain(guard, world, thief) {
  const blockers = world.sightBlockers;
  if (guard.traits.nose) {
    const smell = houndSmellsThief(guard, thief);
    if (smell > 0 && (hasLineOfSight(guard.x, guard.y, thief.x, thief.y, world.moveBlockers) || Math.hypot(thief.x - guard.x, thief.y - guard.y) < 40)) {
      guard.sees = true;
      guard.cause = { how: 'scent', lit: false, near: 1 };
      return smell;
    }
    return 0;
  }
  if (coneIsLit(guard)) {
    const seen = coneSightOf(guard, world, thief.x, thief.y, thief.lit);
    if (seen === null) return 0;
    guard.sees = true;
    guard.cause = { how: seen.torchlit ? 'torch' : 'cone', lit: seen.lit, near: seen.at, edge: seen.edge };
    return (0.4 + 1.5 * seen.near) * (seen.lit ? 1.25 : 0.8) * postureFactor(thief) * (1 - 0.45 * seen.edge);
  }
  const byLantern = lanternSight(guard, world);
  if (byLantern !== null) {
    guard.sees = true;
    guard.cause = { how: 'lantern', lit: true, near: byLantern };
    return (0.7 + 1.4 * (1 - byLantern)) * postureFactor(thief);
  }
  const radius = darkSightRadius(guard);
  if (radius <= 0) return 0;
  const distance = Math.hypot(thief.x - guard.x, thief.y - guard.y);
  if (distance > radius || !hasLineOfSight(guard.x, guard.y, thief.x, thief.y, blockers)) return 0;
  guard.sees = true;
  guard.cause = { how: guard.match ? 'match' : 'touch', lit: guard.match, near: distance / radius };
  return guard.match ? 1.7 * postureFactor(thief) : 4;
}
