// The second layer: ladders at every gangway lead to the carriage roofs, where no guard inside can
// see the thief. But a tunnel sweeps anyone on the roof clean off the train. Inside is safe in
// tunnels; the roof is safe between them.
import { THIEF } from './tuning-numbers.js';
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
