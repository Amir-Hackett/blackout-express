// Everyone aboard, seen from straight above, each kind with a silhouette of its own: the conductor's
// peaked cap and gold epaulettes, the porter's pillbox and white apron with a case in hand, the
// lamplighter's broad hat and long lamp pole, the inspector's bowler, long coat and torch, a hound
// that reads as a dog, and Wren in a dark cloak with a pale mask and a bright scarf. Feet step when
// they walk. Every figure is drawn facing +x and rotated into place.
import { disc } from './paint-helpers.js';

/** Figures are drawn a little larger than their footprint so they read at a glance. */
const FIGURE_SCALE = 1.22;

function ellipse(context, colour, x, y, rx, ry, rotation = 0) {
  context.fillStyle = colour;
  context.beginPath();
  context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  context.fill();
}

/** Two feet under the body, swinging forward and back with the step. */
function feet(context, colour, phase, moving, stride) {
  const swing = moving ? Math.sin(phase) * stride : 0;
  ellipse(context, colour, swing, -5.5, 4.5, 2.6);
  ellipse(context, colour, -swing, 5.5, 4.5, 2.6);
}

/** Shoulders and coat: a broad oval across the direction of travel, with a pale rim to read on any floor. */
function shoulders(context, coat, rim, rx = 9, ry = 14) {
  ellipse(context, coat, 0, 0, rx, ry);
  context.strokeStyle = rim;
  context.lineWidth = 1.6;
  context.stroke();
}

function shadow(context, rx, ry) {
  ellipse(context, 'rgba(0,0,0,0.42)', 3, 4, rx, ry);
}

const DRAW_KIND = {
  conductor(context, phase, moving) {
    shadow(context, 12, 16);
    feet(context, '#0e1220', phase, moving, 5);
    shoulders(context, '#2f4a7a', 'rgba(230,220,190,0.75)');
    // Gold epaulettes and a ticket punch in hand.
    context.fillStyle = '#e3bc5c';
    context.fillRect(-4, -14, 7, 4);
    context.fillRect(-4, 10, 7, 4);
    context.fillRect(7, 9, 6, 3);
    // Peaked cap: crown, gold band, black peak in front.
    disc(context, '#16223c', 1, 0, 7.5);
    context.strokeStyle = '#e3bc5c';
    context.lineWidth = 1.6;
    context.stroke();
    ellipse(context, '#06080e', 8, 0, 3.4, 6);
  },
  porter(context, phase, moving) {
    shadow(context, 12, 16);
    feet(context, '#1a0c0a', phase, moving, 4);
    shoulders(context, '#8e2e26', 'rgba(240,220,200,0.75)');
    // The long white apron down his front.
    context.fillStyle = '#ece4d2';
    context.fillRect(3, -7, 7, 14);
    // A case carried at his side.
    context.fillStyle = '#6e4a26';
    context.fillRect(-6, 13, 14, 7);
    context.fillStyle = '#c9a25a';
    context.fillRect(0, 13, 2, 7);
    // Pillbox cap, red with a gold band.
    disc(context, '#b8342c', 0, 0, 6.5);
    context.strokeStyle = '#e3bc5c';
    context.lineWidth = 2;
    context.stroke();
  },
  lamplighter(context, phase, moving, lit) {
    shadow(context, 12, 16);
    feet(context, '#14160a', phase, moving, 4.5);
    shoulders(context, '#58652c', 'rgba(230,225,190,0.75)');
    // The long lamp pole, carried forward, its little flame at the tip.
    context.strokeStyle = '#a58652';
    context.lineWidth = 2.6;
    context.beginPath();
    context.moveTo(2, 9);
    context.lineTo(34, 16);
    context.stroke();
    disc(context, lit ? '#ffd47a' : '#5a4a30', 35, 16, 3.4);
    // Broad-brimmed hat.
    disc(context, '#2c3216', 0, 0, 10);
    disc(context, '#3e4620', 0, 0, 6);
  },
  brakeman(context, phase, moving, lit, carrying) {
    shadow(context, 13, 17);
    feet(context, '#120c16', phase, moving, 4.5);
    // A heavy reefer jacket with a pale rim, a flat cap, and his lantern in hand until he sets it down.
    shoulders(context, '#4a3a5a', 'rgba(225,215,240,0.8)', 10, 15);
    context.fillStyle = '#2a2034';
    context.fillRect(-3, -15, 4, 30);
    disc(context, '#1a1420', 1, 0, 7.5);
    ellipse(context, '#2e2438', 6, 0, 4, 6.5);
    if (carrying) {
      context.fillStyle = '#8a6a30';
      context.fillRect(4, 12, 10, 10);
      context.fillStyle = lit ? '#ffd890' : '#4a4038';
      context.fillRect(6, 14, 6, 6);
    }
  },
  inspector(context, phase, moving, lit) {
    shadow(context, 14, 16);
    feet(context, '#06070a', phase, moving, 5);
    // The long coat trails out behind him.
    ellipse(context, '#20232c', -7, 0, 11, 12);
    shoulders(context, '#2b2f3a', 'rgba(210,220,240,0.8)');
    // Torch held out in front, its glass bright when on.
    context.fillStyle = '#9aa0ae';
    context.fillRect(9, 3, 11, 5);
    context.fillStyle = lit ? '#eaf4ff' : '#5a606c';
    context.fillRect(19, 2, 3, 7);
    // Bowler hat: round crown, a ring of brim.
    disc(context, '#0c0d12', 0, 0, 8.5);
    disc(context, '#1e2029', 0, 0, 5.5);
  },
};

/** A guard of any kind (not the hound) in the dark loses colour but keeps a cool outline. */
export function drawPersonGuard(context, guard, time, dark) {
  const phase = time * (guard.state === 'chasing' ? 16 : 10) + guard.x * 0.01;
  context.save();
  context.translate(guard.x, guard.y);
  context.rotate(guard.facing);
  context.scale(FIGURE_SCALE, FIGURE_SCALE);
  if (dark) context.globalAlpha = 0.72;
  DRAW_KIND[guard.kind](context, phase, guard.moving, !dark || guard.traits.torch, !guard.lantern);
  context.restore();
  if (dark) {
    context.strokeStyle = 'rgba(140,180,255,0.55)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(guard.x, guard.y, 19, 0, Math.PI * 2);
    context.stroke();
  }
}

/** The hound: body, haunches, head with a long snout and dropped ears, a wagging tail, trotting paws. */
export function drawHoundFromAbove(context, guard, time) {
  const phase = time * 14 + guard.x * 0.02;
  const trot = guard.moving ? Math.sin(phase) * 4 : 0;
  context.save();
  context.translate(guard.x, guard.y);
  context.rotate(guard.facing);
  context.scale(FIGURE_SCALE, FIGURE_SCALE);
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

/**
 * Wren: a dark cloak with a pale rim, a pale mask across her face, a bright teal scarf streaming
 * behind, a cyan glow beneath her that shows where she is even in a tunnel, and a pulsing ring.
 */
export function drawWren(context, thief, time) {
  const up = thief.onRoof || thief.climbing > 0;
  const scale = FIGURE_SCALE * (up ? 1.15 : 1) * (thief.crouching ? 0.82 : 1);
  const pulse = 0.5 + 0.5 * Math.sin(time * 5);
  const glow = context.createRadialGradient(thief.x, thief.y, 4, thief.x, thief.y, 34 * scale);
  glow.addColorStop(0, 'rgba(110,235,255,0.45)');
  glow.addColorStop(1, 'rgba(110,235,255,0)');
  disc(context, glow, thief.x, thief.y, 34 * scale);
  // The ring: dark under-stroke, bright over it, so it reads on light and dark floors alike.
  for (const [colour, width] of [['rgba(4,10,20,0.75)', 6], [`rgba(120,240,255,${0.7 + pulse * 0.3})`, 3]]) {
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
