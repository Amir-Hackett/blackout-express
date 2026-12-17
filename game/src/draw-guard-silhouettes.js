// The guards aboard, seen from straight above, each kind with a silhouette of its own: the conductor's
// peaked cap and gold epaulettes, the porter's pillbox and white apron with a case in hand, the
// lamplighter's broad hat and long lamp pole, the brakeman's reefer jacket and lantern, the
// inspector's bowler, long coat and torch. Feet step when they walk.
import { disc } from './paint-helpers.js';
import { FIGURE_SCALE, ellipse, feet, shadow, shoulders } from './figure-parts.js';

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
