// The second layer: ladders at every gangway lead to the carriage roofs, where no guard inside can
// see the thief. But a tunnel sweeps anyone on the roof clean off the train. Inside is safe in
// tunnels; the roof is safe between them.
import { LAYOUT, THIEF } from './tuning-numbers.js';
import { isDarkAt, tunnelForecastAt } from './tunnel-darkness.js';
import { circleHitsRects } from './cover-blocks-sight.js';

/** The ladder the thief stands at, or null. */
export function ladderWithinReach(world) {
  const thief = world.thief;
  for (const ladder of world.train.ladders) {
    if (Math.hypot(ladder.x - thief.x, ladder.y - thief.y) < THIEF.reach) return ladder;
  }
  return null;
}

/** Climb up or down at a ladder. Down is only possible onto an open floor at a ladder. */
export function climbAtLadder(world) {
  const thief = world.thief;
  if (thief.climbing > 0) return false;
  const ladder = ladderWithinReach(world);
  if (ladder === null) return false;
  if (thief.onRoof && circleHitsRects(ladder.x, ladder.y, THIEF.radius, world.moveBlockers)) return false;
  if (!thief.onRoof && roofIsDeadlySoon(world, ladder.x)) {
    world.say('NOT UP THERE · THE TUNNEL WOULD SWEEP YOU OFF', 1.6);
    world.events.push({ type: 'refused' });
    return false;
  }
  thief.onRoof = !thief.onRoof;
  thief.x = ladder.x;
  thief.y = ladder.y;
  thief.climbing = THIEF.climbSeconds;
  thief.crouching = false;
  world.events.push({ type: thief.onRoof ? 'climb-up' : 'climb-down' });
  return true;
}

/** The carriage whose floor lies under x, or null over a gap, a platform or the open line. */
function carriageAt(world, x) {
  return world.train.cars.find((car) => x > car.x + 14 && x < car.x + car.length - 14) ?? null;
}

/**
 * The rope: up through a roof vent or down over the side anywhere along a carriage, not only at
 * the gangway ladders. Each rope is used up once tied. The tunnel rule holds as it does at a ladder.
 */
export function climbWithRope(world) {
  const thief = world.thief;
  if (thief.climbing > 0) return false;
  // A rope already tied here stays: going back up or down it costs nothing.
  const tied = world.ropes.find((rope) => Math.abs(rope.x - thief.x) < THIEF.reach && (thief.onRoof || Math.abs(rope.y - thief.y) < THIEF.reach * 2));
  if (!tied && (world.tools.ropes ?? 0) <= 0) {
    world.say('NO ROPE LEFT', 1.2);
    return false;
  }
  if (carriageAt(world, thief.x) === null) return false;
  if (thief.onRoof) {
    const y = Math.max(LAYOUT.trainTop + 30, Math.min(LAYOUT.trainBottom - 30, thief.y));
    if (circleHitsRects(thief.x, y, THIEF.radius, world.moveBlockers)) {
      world.say('NO CLEAR FLOOR BELOW · MOVE ALONG', 1.2);
      return false;
    }
    thief.y = y;
  } else if (roofIsDeadlySoon(world, thief.x)) {
    world.say('NOT UP THERE · THE TUNNEL WOULD SWEEP YOU OFF', 1.6);
    return false;
  }
  thief.onRoof = !thief.onRoof;
  thief.climbing = THIEF.climbSeconds * 1.3;
  thief.crouching = false;
  if (!tied) {
    world.tools.ropes -= 1;
    world.ropes.push({ x: thief.x, y: thief.y });
  }
  world.events.push({ type: thief.onRoof ? 'climb-up' : 'climb-down' });
  return true;
}

/** Seconds of roof the thief would have at x: none inside a tunnel. Under this margin, going up is refused. */
export const ROOF_MARGIN_SECONDS = 2.5;

export function roofIsDeadlySoon(world, x) {
  const forecast = tunnelForecastAt(x, world.line);
  return forecast.inside || forecast.seconds < ROOF_MARGIN_SECONDS;
}

/** Seconds until the next tunnel reaches a thief on the roof (Infinity when not on the roof). */
export function roofDangerSeconds(world) {
  const thief = world.thief;
  if (!thief.onRoof) return Infinity;
  const forecast = tunnelForecastAt(thief.x, world.line);
  return forecast.inside ? 0 : forecast.seconds;
}

/** A tunnel reaching the roof where the thief stands sweeps her off: the run ends. */
export function sweepOffRoofInTunnel(world) {
  const thief = world.thief;
  if (!thief.onRoof || thief.climbing > 0.25) return false;
  if (!isDarkAt(thief.x, world.line)) return false;
  world.endRun('caught', 'Swept off the roof by the tunnel');
  return true;
}
