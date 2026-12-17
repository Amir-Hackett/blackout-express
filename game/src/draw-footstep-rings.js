// Footsteps you can see: every guard's footfall rings out on the floor (gold), through walls and in
// the pitch dark, so it tells you where a guard is; Wren's own steps ring cyan, and thrown coins and
// fog signals ring white and orange as far as they can be heard.
import { RIPPLE } from './tuning-numbers.js';

export function drawFootstepRipples(context, world) {
  for (const ripple of world.ripples) {
    const t = ripple.age / RIPPLE.lifetime;
    const radius = 6 + ripple.radius * t;
    // Her steps cyan, a man's gold, the hound's quick patter a warmer brown: who is coming reads from the ring.
    const fade = 1 - t;
    context.strokeStyle = ripple.thief ? `rgba(120,230,255,${0.6 * fade})` : ripple.kind === 'hound' ? `rgba(240,170,110,${0.8 * fade})` : `rgba(255,226,160,${0.75 * fade})`;
    context.lineWidth = ripple.thief ? 1.5 : 2.2;
    context.beginPath();
    context.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
    context.stroke();
  }
  for (const ring of world.noises) {
    const t = ring.age / ring.life;
    const bang = ring.source === 'bang';
    context.strokeStyle = bang ? `rgba(255,150,70,${0.95 * (1 - t)})` : `rgba(255,255,255,${0.85 * (1 - t)})`;
    context.lineWidth = bang ? 5 : 3;
    context.setLineDash([10, 6]);
    context.beginPath();
    context.arc(ring.x, ring.y, Math.max(4, ring.radius * Math.min(1, t * 1.6)), 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }
}
