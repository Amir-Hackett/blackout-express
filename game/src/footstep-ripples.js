// Footsteps as ripple rings on the floor. Every walking guard leaves one at each step, drawn even
// through walls and in the pitch dark, so the player can tell where a guard is without seeing him.
import { RIPPLE } from './tuning-numbers.js';

/** Add a ripple at each guard's footfall. */
export function rippleGuardFootsteps(world, dt) {
  for (const guard of world.guards) {
    if (!guard.moving) continue;
    guard.stepTimer -= dt;
    if (guard.stepTimer > 0) continue;
    const running = guard.state === 'chasing';
    guard.stepTimer = running ? RIPPLE.guardEvery * 0.6 : RIPPLE.guardEvery;
    world.ripples.push({ x: guard.x, y: guard.y, age: 0, radius: guard.traits.nose ? 22 : running ? 46 : 34, thief: false, kind: guard.kind });
    world.events.push({ type: 'step', x: guard.x, kind: guard.kind });
  }
}

/** Age every ripple and noise ring, dropping the faded ones. */
export function fadeRipplesAndRings(world, dt) {
  for (const ripple of world.ripples) ripple.age += dt;
  while (world.ripples.length > 0 && world.ripples[0].age > RIPPLE.lifetime) world.ripples.shift();
  for (const ring of world.noises) ring.age += dt;
  while (world.noises.length > 0 && world.noises[0].age > world.noises[0].life) world.noises.shift();
}
