// When a tunnel puts his light out a guard stops and feels about, then (by kind) strikes a match he
// can see and walk by. The porter waits for the light; the hound needs none; the inspector has a torch.
import { GUARD } from './tuning-numbers.js';
import { isDarkAt } from './tunnel-darkness.js';

/** Update the guard's darkness: whether his light is out, how long, and whether a match is lit. */
export function senseTunnelDarkness(guard, line, dt) {
  const dark = isDarkAt(guard.x, line);
  const blind = dark && !guard.traits.torch && !guard.traits.nose;
  if (blind) {
    guard.darkTime += dt;
    guard.inDark = true;
    guard.match = guard.darkTime >= guard.traits.matchAfter;
  } else {
    guard.darkTime = 0;
    guard.inDark = false;
    guard.match = false;
  }
  guard.tunnel = dark;
  return guard.inDark;
}

/** How fast the guard may walk right now as a share of his pace: 0 in the dark until a match is lit. */
export function darkWalkingShare(guard) {
  if (!guard.inDark) return 1;
  return guard.match ? 0.45 : 0;
}

/** True while the guard is feeling about with his arms (shown as a sweep of his hands). */
export function isFeelingAbout(guard) {
  return guard.inDark && !guard.match && guard.darkTime > GUARD.feelAfter && !(guard.lantern && !guard.lantern.snuffed);
}

/** How far the guard can see in the dark: his match's glow, his arm's reach, or nothing yet. */
export function darkSightRadius(guard) {
  if (!guard.inDark) return 0;
  if (guard.match) return GUARD.matchRadius;
  return guard.darkTime > GUARD.feelAfter ? GUARD.armReach : 0;
}
