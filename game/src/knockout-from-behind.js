// The knockout from behind: H, the chloroform handkerchief. Only from behind, within arm's reach, on
// an unaware guard; he sleeps twice a dart's time. Otherwise H takes hold of a sleeper, or lets go.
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
  world.say(world.tools.chloroform > 0 ? whyRefused(world) : 'NO CHLOROFORM ON YOU', 2.5);
  world.events.push({ type: 'refused' });
  return false;
}

/** Why the handkerchief will not work, said of the nearest waking guard. */
function whyRefused(world) {
  const thief = world.thief;
  let near = null;
  for (const guard of world.guards) {
    if (guard.state === 'asleep') continue;
    const d = Math.hypot(guard.x - thief.x, guard.y - thief.y);
    if (d < KNOCKOUT.reach * 3 && (!near || d < near.d)) near = { guard, d };
  }
  if (!near) return 'THE HANDKERCHIEF WORKS ONLY FROM BEHIND, IN REACH, UNSEEN';
  const { guard, d } = near;
  if (guard.traits.nose) return 'NOT THE HOUND · HE SMELLS IT COMING';
  if (guard.sees || guard.awareness >= AWARENESS.noticed || ROUSED.includes(guard.state)) return 'HE IS WARY · ONLY ON AN UNAWARE GUARD';
  if (d > KNOCKOUT.reach) return 'CLOSER · WITHIN ARM\'S REACH OF HIS BACK';
  return 'HE FACES YOU · ONLY FROM BEHIND';
}
