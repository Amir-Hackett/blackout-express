// Wren, the thief: a dark cloak with a pale rim, a pale mask across her face, a bright teal scarf
// streaming behind, a cyan glow beneath her that shows where she is even in a tunnel, and a pulsing ring.
import { disc } from './paint-helpers.js';
import { FIGURE_SCALE, ellipse, feet, shoulders } from './figure-parts.js';

/** Her ring's colour: cyan while unseen, then the meter's own amber, orange and red as she is noticed. */
function ringColour(seen) {
  if (seen >= 0.62) return [255, 110, 60];
  if (seen >= 0.3) return [255, 190, 80];
  return [120, 240, 255];
}

export function drawWren(context, thief, time, seen = 0) {
  const up = thief.onRoof || thief.climbing > 0;
  const scale = FIGURE_SCALE * (up ? 1.15 : 1) * (thief.crouching ? 0.82 : 1);
  const pulse = 0.5 + 0.5 * Math.sin(time * (seen >= 0.3 ? 12 : 5));
  const [rr, rg, rb] = ringColour(seen);
  const glow = context.createRadialGradient(thief.x, thief.y, 4, thief.x, thief.y, 34 * scale);
  glow.addColorStop(0, 'rgba(110,235,255,0.45)');
  glow.addColorStop(1, 'rgba(110,235,255,0)');
  disc(context, glow, thief.x, thief.y, 34 * scale);
  // The ring: dark under-stroke, bright over it, so it reads on light and dark floors alike.
  for (const [colour, width] of [['rgba(4,10,20,0.75)', 6], [`rgba(${rr},${rg},${rb},${0.7 + pulse * 0.3})`, 3]]) {
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.beginPath();
    context.arc(thief.x, thief.y, 21 * scale + pulse * 2, 0, Math.PI * 2);
    context.stroke();
  }
  const phase = time * (thief.running ? 18 : 11);
  context.save();
  context.translate(thief.x, thief.y);
  context.rotate(thief.facing ?? 0);
  context.scale(scale, scale);
  ellipse(context, 'rgba(0,0,0,0.45)', 3, 4, 11, 14);
  feet(context, '#0a0810', phase, thief.moving, thief.running ? 6 : 4);
  // Scarf streaming out behind her, rippling as she moves.
  const flutter = Math.sin(time * (thief.moving ? 14 : 4)) * 3;
  context.strokeStyle = '#2fe0c8';
  context.lineWidth = 4;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(-2, 2);
  context.quadraticCurveTo(-12, 6 + flutter, -22, 3 - flutter);
  context.stroke();
  context.lineCap = 'butt';
  shoulders(context, '#2a2140', 'rgba(200,250,255,0.95)', 8.5, 12.5);
  // Hooded head with a pale mask band across the eyes.
  disc(context, '#151020', 1, 0, 6.8);
  context.fillStyle = '#e8eef6';
  context.fillRect(3.5, -5, 3, 10);
  // A small bright arrow for the way she faces.
  context.fillStyle = '#6ee8ff';
  context.beginPath();
  context.moveTo(15, 0);
  context.lineTo(10, -3.5);
  context.lineTo(10, 3.5);
  context.closePath();
  context.fill();
  context.restore();
  if (thief.hasPrize) disc(context, '#7fe3ff', thief.x - 9, thief.y - 10, 3.8);
}
