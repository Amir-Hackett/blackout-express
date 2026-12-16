// The fog signal: a railwayman's detonator, set on the floor with a short fuse. When it goes off
// every guard within a long way comes to look, and unlike footsteps or a coin, its bang carries
// through a tunnel's roar at full strength. Set it, walk away, and the carriage empties toward it.
import { FOG_SIGNAL } from './tuning-numbers.js';
import { makeNoise } from './guard-investigates-noise.js';

/** Set a fog signal at the thief's feet. */
export function plantFogSignal(world) {
  const thief = world.thief;
  if ((world.tools.fogSignals ?? 0) <= 0 || thief.onRoof || thief.climbing > 0) return false;
  world.tools.fogSignals -= 1;
  world.fogSignals.push({ x: thief.x, y: thief.y + 6, fuse: FOG_SIGNAL.fuse });
  world.events.push({ type: 'fuse' });
  return true;
}

/** Burn down the fuses; each that reaches the end goes bang. */
export function burnFogSignals(world, dt) {
  for (let index = world.fogSignals.length - 1; index >= 0; index -= 1) {
    const signal = world.fogSignals[index];
    signal.fuse -= dt;
    if (signal.fuse > 0) continue;
    world.fogSignals.splice(index, 1);
    makeNoise(world, signal.x, signal.y, FOG_SIGNAL.radius, 'bang');
    world.events.push({ type: 'bang' });
  }
}
