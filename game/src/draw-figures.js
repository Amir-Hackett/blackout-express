// People and marks seen from above: each guard kind with its own cap or coat (and the hound), a
// ring that fills with his awareness and a sign over his head for his state; Wren with a bright
// ring so she is found at once even in the dark; footstep ripples, coin noise rings, flying coins,
// and the roofs drawn over the train while she is up there.
import { LAYOUT, THIEF } from './tuning-numbers.js';
import { isFeelingAbout } from './guards-in-the-dark.js';
import { roofDangerSeconds } from './roof-climbing.js';
import { RIPPLE } from './tuning-numbers.js';

const SERIF = 'Georgia, "Times New Roman", serif';

export function drawFootstepRipples(context, world) {
  for (const ripple of world.ripples) {
    const t = ripple.age / RIPPLE.lifetime;
    const radius = 6 + ripple.radius * t;
    context.strokeStyle = ripple.thief ? `rgba(120,230,255,${0.6 * (1 - t)})` : `rgba(255,226,160,${0.75 * (1 - t)})`;
    context.lineWidth = ripple.thief ? 1.5 : 2.2;
    context.beginPath();
    context.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
    context.stroke();
  }
  for (const ring of world.noises) {
    const t = ring.age / ring.life;
    context.strokeStyle = `rgba(255,255,255,${0.85 * (1 - t)})`;
    context.lineWidth = 3;
    context.setLineDash([10, 6]);
    context.beginPath();
    context.arc(ring.x, ring.y, Math.max(4, ring.radius * Math.min(1, t * 1.6)), 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }
}

export function drawThrownCoins(context, world) {
  for (const coin of world.coins) {
    const lift = coin.height ?? 0;
    context.fillStyle = 'rgba(0,0,0,0.4)';
    context.beginPath();
    context.ellipse(coin.x + 2, coin.y + 3, 5, 3, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#ffd866';
    context.beginPath();
    context.arc(coin.x, coin.y - lift, 5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#8a6418';
    context.lineWidth = 1;
    context.stroke();
  }
}

function drawPersonFromAbove(context, x, y, facing, coat, cap, scale = 1) {
  context.save();
  context.translate(x, y);
  context.rotate(facing);
  context.scale(scale, scale);
  context.fillStyle = 'rgba(0,0,0,0.45)';
  context.beginPath();
  context.ellipse(3, 4, 12, 15, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = coat;
  context.beginPath();
  context.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = 'rgba(255,240,220,0.7)';
  context.lineWidth = 1.5;
  context.stroke();
  context.fillStyle = cap;
  context.beginPath();
  context.arc(2, 0, 7.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawHound(context, guard) {
  context.save();
  context.translate(guard.x, guard.y);
  context.rotate(guard.facing);
  context.fillStyle = 'rgba(0,0,0,0.45)';
  context.beginPath();
  context.ellipse(2, 4, 17, 9, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#7a5d42';
  context.beginPath();
  context.ellipse(-2, 0, 15, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(14, 0, 7, 5.5, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#4a3626';
  context.beginPath();
  context.ellipse(12, -5, 4, 2, 0.4, 0, Math.PI * 2);
  context.ellipse(12, 5, 4, 2, -0.4, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#7a5d42';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-16, 0);
  context.lineTo(-24, Math.sin(Date.now() * 0) * 3 + 3);
  context.stroke();
  context.strokeStyle = 'rgba(255,240,220,0.6)';
  context.lineWidth = 1.2;
  context.beginPath();
  context.ellipse(-2, 0, 15, 8, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  // His nose's reach, a dashed ring.
  context.strokeStyle = 'rgba(220,180,140,0.45)';
  context.setLineDash([4, 5]);
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(guard.x, guard.y, 64, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
}

const CAPS = { conductor: '#1c2a48', porter: '#a3302a', lamplighter: '#3a4220', inspector: '#16181e' };

/** A guard, his awareness ring, his state sign, and his arms when he gropes in the dark. */
export function drawGuard(context, guard, time) {
  if (guard.traits.nose) drawHound(context, guard);
  else {
    drawPersonFromAbove(context, guard.x, guard.y, guard.facing, guard.traits.colour, CAPS[guard.kind]);
    context.save();
    context.translate(guard.x, guard.y);
    context.rotate(guard.facing);
    if (guard.kind === 'conductor') {
      context.fillStyle = '#d9b45a';
      context.fillRect(6, -6, 3, 12);
    } else if (guard.kind === 'lamplighter') {
      context.strokeStyle = '#a08050';
      context.lineWidth = 2.5;
      context.beginPath();
      context.moveTo(0, 8);
      context.lineTo(24, 14);
      context.stroke();
      context.fillStyle = '#ffcf70';
      context.beginPath();
      context.arc(25, 14, 3, 0, Math.PI * 2);
      context.fill();
    } else if (guard.kind === 'inspector') {
      context.fillStyle = '#d8e8ff';
      context.fillRect(10, 4, 9, 5);
    } else if (guard.kind === 'porter') {
      context.fillStyle = '#c9a25a';
      context.fillRect(-2, -10, 4, 20);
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
      context.fillStyle = '#ffd27a';
      context.beginPath();
      context.arc(14, 9, 3 + Math.sin(time * 30) * 0.6, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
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

/** Wren: a dark cloak with a bright ring around her, smaller when crouching, bigger on the roof. */
export function drawThief(context, world) {
  const thief = world.thief;
  const time = world.time;
  const up = thief.onRoof || thief.climbing > 0;
  const scale = (up ? 1.25 : 1) * (thief.crouching ? 0.8 : 1);
  const pulse = 0.5 + 0.5 * Math.sin(time * 5);
  context.strokeStyle = `rgba(110,235,255,${0.55 + pulse * 0.35})`;
  context.lineWidth = 3;
  context.beginPath();
  context.arc(thief.x, thief.y, 19 * scale + pulse * 2, 0, Math.PI * 2);
  context.stroke();
  drawPersonFromAbove(context, thief.x, thief.y, thief.facing, '#2b2440', '#151020', scale * 0.9);
  context.save();
  context.translate(thief.x, thief.y);
  context.rotate(thief.facing);
  context.fillStyle = '#6ee8ff';
  context.beginPath();
  context.moveTo(14 * scale, 0);
  context.lineTo(8 * scale, -4 * scale);
  context.lineTo(8 * scale, 4 * scale);
  context.closePath();
  context.fill();
  context.restore();
  if (thief.hasPrize) {
    context.fillStyle = '#7fe3ff';
    context.beginPath();
    context.arc(thief.x - 8, thief.y - 9, 3.5, 0, Math.PI * 2);
    context.fill();
  }
}

/** While Wren is up top, the roofs are drawn over the train, red-edged as a tunnel nears. */
export function drawRoofsWhileUp(context, world) {
  if (!world.thief.onRoof && world.thief.climbing <= 0) return;
  if (!world.thief.onRoof) return;
  const danger = roofDangerSeconds(world);
  for (const car of world.train.cars) {
    context.fillStyle = 'rgba(46,44,58,0.62)';
    context.beginPath();
    const r = 30;
    const x = car.x;
    const y = LAYOUT.trainTop;
    const w = car.length;
    const h = LAYOUT.trainBottom - LAYOUT.trainTop;
    context.moveTo(x + r, y);
    context.lineTo(x + w - r, y);
    context.quadraticCurveTo(x + w, y, x + w, y + r);
    context.lineTo(x + w, y + h - r);
    context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    context.lineTo(x + r, y + h);
    context.quadraticCurveTo(x, y + h, x, y + h - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.fill();
    context.strokeStyle = 'rgba(150,140,170,0.35)';
    context.lineWidth = 1;
    context.beginPath();
    for (let rx = x + 20; rx < x + w - 10; rx += 24) {
      context.moveTo(rx, y + 4);
      context.lineTo(rx, y + h - 4);
    }
    context.stroke();
    context.fillStyle = 'rgba(190,180,200,0.4)';
    context.fillRect(x + 8, LAYOUT.aisleY - 2, w - 16, 4);
  }
  if (danger < 4) {
    const blink = Math.sin(world.time * 14) > 0 ? 0.9 : 0.4;
    context.strokeStyle = `rgba(255,70,60,${blink})`;
    context.lineWidth = 4;
    context.strokeRect(world.train.roof.x - 2, LAYOUT.trainTop - 2, world.train.roof.w + 4, LAYOUT.trainBottom - LAYOUT.trainTop + 4);
  }
  void THIEF;
}
