// A guard as the player reads him: his figure (dimmed in the dark), his arms when he gropes about,
// his match, the ring that fills with his awareness of the thief, and his sign: ? noticed, ! chasing.
import { isFeelingAbout } from './guards-in-the-dark.js';
import { disc } from './paint-helpers.js';
import { drawPersonGuard } from './draw-guard-silhouettes.js';
import { drawHoundFromAbove } from './draw-hound.js';

const SERIF = 'Georgia, "Times New Roman", serif';

export function drawGuard(context, guard, time, world) {
  if (guard.traits.nose) {
    drawHoundFromAbove(context, guard, time, guard.inDark);
    // His nose's reach, a dashed ring.
    context.strokeStyle = 'rgba(220,180,140,0.45)';
    context.setLineDash([4, 5]);
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(guard.x, guard.y, 64, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  } else {
    const dark = guard.inDark && !guard.match && !(guard.traits.torch && guard.tunnel);
    drawPersonGuard(context, guard, time, dark);
    context.save();
    context.translate(guard.x, guard.y);
    context.rotate(guard.facing);
    // A First Class inspector's revolver, held at his left side: dark steel with a pale edge.
    if (guard.armed) {
      context.fillStyle = '#16181f';
      context.strokeStyle = 'rgba(230,235,245,0.85)';
      context.lineWidth = 1.2;
      context.fillRect(8, -17, 15, 4.5);
      context.strokeRect(8, -17, 15, 4.5);
      context.fillRect(7, -14, 5, 7);
    }
    if (isFeelingAbout(guard)) {
      const reach = 10 + Math.abs(Math.sin(time * 4)) * 14;
      context.strokeStyle = 'rgba(255,230,200,0.8)';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(0, -8);
      context.lineTo(reach, -14);
      context.moveTo(0, 8);
      context.lineTo(reach, 14);
      context.stroke();
    }
    if (guard.match) {
      disc(context, '#ffd27a', 14, 9, 3 + Math.sin(time * 30) * 0.6);
    }
    context.restore();
  }
  // A stop on his round: a pale arc drains as he stands, so the player learns when he will move on.
  if (guard.state === 'patrol' && guard.wait > 0 && guard.waitTotal > 0.5) {
    context.strokeStyle = 'rgba(240,235,220,0.8)';
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(guard.x, guard.y, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (guard.wait / guard.waitTotal));
    context.stroke();
  }
  // Awareness ring.
  if (guard.awareness > 0.02) {
    const colour = guard.state === 'chasing' ? '#ff4a3a' : guard.awareness > 0.6 ? '#ff9a30' : '#ffd060';
    context.strokeStyle = 'rgba(0,0,0,0.5)';
    context.lineWidth = 5;
    context.beginPath();
    context.arc(guard.x, guard.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * guard.awareness);
    context.stroke();
    context.strokeStyle = colour;
    context.lineWidth = 3;
    context.stroke();
  }
  const sign = guard.state === 'chasing' ? '!' : guard.state === 'noticed' || guard.state === 'investigating' || guard.state === 'searching' || guard.state === 'tracking' ? '?' : '';
  if (sign) {
    context.font = `bold 26px ${SERIF}`;
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillStyle = 'rgba(0,0,0,0.6)';
    context.fillText(sign, guard.x + 1.5, guard.y - 25);
    context.fillStyle = guard.state === 'chasing' ? '#ff4a3a' : guard.state === 'noticed' ? '#ffd060' : '#ff9a30';
    context.fillText(sign, guard.x, guard.y - 27);
  }
}
