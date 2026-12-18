// The knockout from behind: H holds the chloroform handkerchief over a guard's face. It works only
// from behind, within arm's reach, on a guard who has not noticed her, and he sleeps twice as long
// as a dart's sleeper. With no guard to knock out, H takes hold of a sleeper to drag, or lets go.
import { AWARENESS, KNOCKOUT } from './tuning-numbers.js';
import { putGuardToSleep } from './sleepers-raise-the-alarm.js';
import { letGoOfSleeper, takeHoldOfSleeper } from './drag-a-sleeper.js';

const ROUSED = ['noticed', 'investigating', 'searching', 'chasing', 'tracking', 'asleep'];

/** Whether this guard can be knocked out from where the thief stands: behind him, in reach, unseen. */
export function canKnockOut(world, guard) {
  const thief = world.thief;
  if (guard.traits.nose || ROUSED.includes(guard.state) || thief.onRoof) return false;
  if (guard.sees || guard.awareness >= AWARENESS.noticed) return false;
  const dx = thief.x - guard.x;
  const dy = thief.y - guard.y;
  if (Math.hypot(dx, dy) > KNOCKOUT.reach) return false;
  const turn = Math.atan2(dy, dx) - guard.facing;
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) >= KNOCKOUT.behindAngle;
}

export function knockoutTarget(world) {
  return world.guards.find((guard) => canKnockOut(world, guard)) ?? null;
}

/** H: knock out the guard in front of her, else take hold of a sleeper, else let go of the one she drags. */
export function useHands(world) {
  const thief = world.thief;
  if (thief.climbing > 0 || thief.onRoof) return false;
  if (thief.dragging) return letGoOfSleeper(world);
  const guard = knockoutTarget(world);
  if (guard && world.tools.chloroform > 0) {
    world.tools.chloroform -= 1;
    world.knockouts += 1;
    thief.busy = KNOCKOUT.holdSeconds;
    thief.facing = Math.atan2(guard.y - thief.y, guard.x - thief.x);
    putGuardToSleep(world, guard, KNOCKOUT.sleepSeconds, 'knockout');
    return true;
  }
  if (takeHoldOfSleeper(world)) return true;
  world.say(world.tools.chloroform > 0 ? 'THE HANDKERCHIEF WORKS ONLY FROM BEHIND, IN REACH, UNSEEN' : 'NO CHLOROFORM ON YOU', 2.5);
  world.events.push({ type: 'refused' });
  return false;
}
