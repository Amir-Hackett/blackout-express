// Noise: a thrown coin landing, a thief running or walking near a guard. Every noise is a ring
// on the floor the player can see; a guard inside it who is not already chasing turns and walks
// over to look. Inside a tunnel the roar of the wheels drowns most of it out.
import { GUARD, NOISE } from './tuning-numbers.js';
import { isDarkAt } from './tunnel-darkness.js';

/** Make a noise at (x, y) heard out to `radius`; returns how many guards came to look. */
export function makeNoise(world, x, y, radius, source) {
  // The roar of a tunnel drowns footsteps, but a coin's ring carries better.
  // A fog signal's bang is the one noise the tunnel cannot drown.
  const tunnelShare = source === 'bang' ? 1 : source === 'coin' ? 0.65 : GUARD.tunnelHearingShare;
  const muffled = isDarkAt(x, world.line) ? tunnelShare : 1;
  const reach = radius * muffled;
  world.noises.push({ x, y, radius: reach, age: 0, life: NOISE.ringSeconds, source });
  let heard = 0;
  for (const guard of world.guards) {
    if (guard.state === 'chasing') continue;
    if (Math.hypot(guard.x - x, guard.y - y) > reach) continue;
    sendGuardToInvestigate(world, guard, x, y, source);
    heard += 1;
  }
  return heard;
}

/** The guard leaves his round to look where the noise came from. */
export function sendGuardToInvestigate(world, guard, x, y, source) {
  guard.state = 'investigating';
  guard.stateTime = 0;
  guard.target = { x, y };
  guard.heard = source;
  guard.path = world.findPath(guard.x, guard.y, x, y);
  guard.awareness = Math.max(guard.awareness, 0.22);
}

/** The thief's own footsteps: running is loud, walking is heard close by, crouching is silent. */
export function thiefFootstepNoise(world, dt) {
  const thief = world.thief;
  if (!thief.moving || thief.crouching || thief.climbing > 0) return;
  thief.noiseTimer -= dt;
  if (thief.noiseTimer > 0) return;
  thief.noiseTimer = thief.running ? 0.32 : 0.5;
  const radius = thief.running ? GUARD.hearRunning : GUARD.hearWalking;
  const muffled = isDarkAt(thief.x, world.line) ? GUARD.tunnelHearingShare : 1;
  world.ripples.push({ x: thief.x, y: thief.y, age: 0, radius: radius * muffled, thief: true });
  if (!thief.running) return;
  for (const guard of world.guards) {
    if (guard.state === 'chasing' || guard.state === 'investigating') continue;
    if (Math.hypot(guard.x - thief.x, guard.y - thief.y) > radius * muffled) continue;
    sendGuardToInvestigate(world, guard, thief.x, thief.y, 'footsteps');
  }
}
