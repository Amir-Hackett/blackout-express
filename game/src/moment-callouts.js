// Callouts: the first time on a train that one of the game's systems is at work around the thief,
// it is named in one heavy line across the top of the view, so a new player learns what just happened.
import { watchNearMiss } from './near-miss-raises-the-alarm.js';
import { hasLineOfSight } from './cover-blocks-sight.js';
import { isDarkAt } from './tunnel-darkness.js';

export const CALLOUT_SECONDS = 2.8;

export const CALLOUTS = {
  tunnel: { text: 'EVERY TUNNEL PUTS THEIR LIGHTS OUT', sub: 'CONES AND LAMPS GO DARK · MOVE NOW' },
  nearMiss: { text: 'A NEAR MISS RAISES THE ALARM', sub: 'BREAK HIS LINE OF SIGHT AND THE METER DRAINS' },
  recovered: { text: 'DETECTION YOU CAN RECOVER FROM', sub: 'OUT OF SIGHT, THE ALARM DIES DOWN' },
  footsteps: { text: 'FOOTSTEPS TELL YOU WHERE A GUARD IS', sub: 'THE RINGS CARRY THROUGH WALLS AND THE DARK' },
  roof: { text: 'THE ROOF IS A SECOND WAY THROUGH', sub: 'SAFE IN OPEN COUNTRY · DEADLY IN A TUNNEL' },
  asleep: { text: 'HE SLEEPS · SLIP PAST BEFORE HE WAKES', sub: 'HE WAKES WARY AND SEARCHES' },
  alarm: { text: 'A SLEEPER FOUND RAISES THE ALARM', sub: 'LEAVE THEM IN THE DARK OR A COMPARTMENT' },
};

/** Show a callout unless this train has shown it already. */
function callOut(world, key) {
  world.calloutsShown ??= {};
  if (world.calloutsShown[key]) return;
  world.calloutsShown[key] = true;
  world.callout = { key, ...CALLOUTS[key], age: 0 };
}

/** A guard walking near the thief whom she cannot see: his footsteps are all that says he is there. */
function guardHeardNotSeen(world) {
  const thief = world.thief;
  return world.guards.some((guard) => guard.moving && Math.hypot(guard.x - thief.x, guard.y - thief.y) < 240
    && !hasLineOfSight(thief.x, thief.y, guard.x, guard.y, world.sightBlockers));
}

/** One step: age the callout on screen and look for the next system to name. */
export function updateCallouts(world, dt) {
  const nearMiss = watchNearMiss(world);
  // The plan view shows the whole train and its own labels; callouts wait until it closes.
  if (world.camera.plan > 0.4) return;
  if (world.callout) {
    world.callout.age += dt;
    if (world.callout.age > CALLOUT_SECONDS) world.callout = null;
  }
  const thief = world.thief;
  if (nearMiss) callOut(world, nearMiss);
  if (world.sleepersFound > 0) callOut(world, 'alarm');
  else if (world.guards.some((guard) => guard.state === 'asleep')) callOut(world, 'asleep');
  if (world.callout) return;
  if (thief.onRoof && world.time > 1) callOut(world, 'roof');
  else if (isDarkAt(thief.x, world.line)) callOut(world, 'tunnel');
  else if (world.time > 3 && guardHeardNotSeen(world)) callOut(world, 'footsteps');
}
