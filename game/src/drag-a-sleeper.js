// Dragging a sleeper: H beside a sleeping guard takes hold of his collar, and Wren walks slowly with
// him trailing behind, into a compartment or the dark where no cone finds him; H again lets go.
import { GUARD, SLEEPER } from './tuning-numbers.js';
import { pushCircleOutOfRects } from './cover-blocks-sight.js';

/** The nearest sleeper within the thief's grasp, or null. */
export function sleeperWithinReach(world) {
  const thief = world.thief;
  let best = null;
  let bestDistance = SLEEPER.grabReach;
  for (const guard of world.guards) {
    const distance = Math.hypot(guard.x - thief.x, guard.y - thief.y);
    if (guard.state === 'asleep' && distance <= bestDistance) {
      best = guard;
      bestDistance = distance;
    }
  }
  return best;
}

export function takeHoldOfSleeper(world) {
  const sleeper = sleeperWithinReach(world);
  if (!sleeper || world.thief.onRoof) return false;
  world.thief.dragging = sleeper;
  world.say('DRAGGING HIM · SLOWLY · H TO LET GO', 2);
  world.events.push({ type: 'grab' });
  return true;
}

export function letGoOfSleeper(world) {
  world.thief.dragging = null;
  world.events.push({ type: 'grab' });
  return true;
}

/** One step: the sleeper trails behind her at arm's length, sliding along anything solid. */
export function dragSleeper(world) {
  const thief = world.thief;
  const sleeper = thief.dragging;
  if (!sleeper) return;
  if (sleeper.state !== 'asleep' || thief.onRoof) {
    thief.dragging = null;
    return;
  }
  const dx = sleeper.x - thief.x;
  const dy = sleeper.y - thief.y;
  const distance = Math.hypot(dx, dy) || 1;
  if (distance > SLEEPER.dragGap) {
    sleeper.x = thief.x + (dx / distance) * SLEEPER.dragGap;
    sleeper.y = thief.y + (dy / distance) * SLEEPER.dragGap;
  }
  pushCircleOutOfRects(sleeper, GUARD.radius * 0.6, world.moveBlockers);
  sleeper.facing = Math.atan2(thief.y - sleeper.y, thief.x - sleeper.x);
}
