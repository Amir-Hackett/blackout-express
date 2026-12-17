// The hound seen from above: body, haunches, head with a long snout and dropped ears, a wagging tail,
// trotting paws and a red collar, so it reads as a dog at a glance.
import { disc } from './paint-helpers.js';
import { FIGURE_SCALE, drawDarkRing, ellipse } from './figure-parts.js';

export function drawHoundFromAbove(context, guard, time, dark = false) {
  const phase = time * 14 + guard.x * 0.02;
  const trot = guard.moving ? Math.sin(phase) * 4 : 0;
  if (dark) drawDarkRing(context, guard.x, guard.y);
  context.save();
  context.translate(guard.x, guard.y);
  context.rotate(guard.facing);
  context.scale(FIGURE_SCALE, FIGURE_SCALE);
  // In a tunnel he loses colour like every guard, though his nose works as well as ever.
  if (dark) context.globalAlpha = 0.72;
  ellipse(context, 'rgba(0,0,0,0.42)', 2, 4, 22, 10);
  // Paws, front and back pairs trotting in opposition.
  for (const [px, py, s] of [[9, -7, 1], [9, 7, -1], [-11, -7, -1], [-11, 7, 1]]) ellipse(context, '#3a2a1c', px + trot * s, py, 3.6, 2.4);
  // Tail, swinging.
  context.strokeStyle = '#8a6a48';
  context.lineWidth = 3.5;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(-17, 0);
  context.quadraticCurveTo(-25, Math.sin(time * 9) * 6, -30, Math.sin(time * 9 + 1) * 9);
  context.stroke();
  context.lineCap = 'butt';
  // Body and haunches, with a pale rim.
  ellipse(context, '#8a6a48', -2, 0, 17, 8.5);
  ellipse(context, '#7a5c3e', -12, 0, 7, 9);
  context.strokeStyle = 'rgba(255,235,200,0.65)';
  context.lineWidth = 1.3;
  context.beginPath();
  context.ellipse(-2, 0, 17, 8.5, 0, 0, Math.PI * 2);
  context.stroke();
  // Head, snout and nose, dropped ears, a collar.
  ellipse(context, '#8a6a48', 16, 0, 7, 6);
  ellipse(context, '#9a7a58', 23, 0, 5, 3.4);
  disc(context, '#120c08', 27.5, 0, 1.8);
  ellipse(context, '#4a3424', 14, -6, 5, 2.4, 0.5);
  ellipse(context, '#4a3424', 14, 6, 5, 2.4, -0.5);
  context.fillStyle = '#b83a2a';
  context.fillRect(9, -6, 2.5, 12);
  context.restore();
}
