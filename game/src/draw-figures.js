// People and marks from above: each guard kind with his awareness ring and state sign, Wren with a
// bright ring, footstep ripples, coin rings and the roofs while she is up there.
import { LAYOUT } from './tuning-numbers.js';
import { isFeelingAbout } from './guards-in-the-dark.js';
import { roofDangerSeconds } from './roof-climbing.js';
import { RIPPLE } from './tuning-numbers.js';
import { LIVERIES } from './carriage-interiors.js';
import { disc, roundedRect } from './paint-helpers.js';
import { drawHoundFromAbove, drawPersonGuard, drawWren } from './draw-people.js';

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

/** Fog signals burning down on the floor, and the ropes Wren has tied to the roof. */
function drawFogSignalsAndRopes(context, world) {
  for (const signal of world.fogSignals) {
    disc(context, '#c8352a', signal.x, signal.y, 6);
    context.fillStyle = '#e8d8b0';
    context.fillRect(signal.x - 7, signal.y - 1.5, 14, 3);
    const spark = 2 + Math.abs(Math.sin(world.time * 40)) * 3;
    disc(context, '#ffe27a', signal.x + 6, signal.y - 6, spark);
  }
  for (const rope of world.ropes) {
    context.strokeStyle = '#d8c090';
    context.lineWidth = 2;
    for (const r of [6, 3]) {
      context.beginPath();
      context.arc(rope.x, rope.y, r, 0, Math.PI * 2);
      context.stroke();
    }
  }
}

export function drawThrownCoins(context, world) {
  drawFogSignalsAndRopes(context, world);
  for (const coin of world.coins) {
    const lift = coin.height ?? 0;
    context.fillStyle = 'rgba(0,0,0,0.4)';
    context.beginPath();
    context.ellipse(coin.x + 2, coin.y + 3, 5, 3, 0, 0, Math.PI * 2);
    context.fill();
    disc(context, '#ffd866', coin.x, coin.y - lift, 5);
    context.strokeStyle = '#8a6418';
    context.lineWidth = 1;
    context.stroke();
  }
}

/** A guard, his awareness ring, his state sign, and his arms when he gropes in the dark. */
export function drawGuard(context, guard, time, world) {
  if (guard.traits.nose) {
    drawHoundFromAbove(context, guard, time);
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
  drawWren(context, world.thief, world.time);
}

/** While Wren is up top, the roofs are drawn over the train, red-edged as a tunnel nears. */
export function drawRoofsWhileUp(context, world) {
  if (!world.thief.onRoof) return;
  const danger = roofDangerSeconds(world);
  for (const car of world.train.cars) {
    const x = car.x;
    const y = LAYOUT.trainTop;
    const w = car.length;
    const h = LAYOUT.trainBottom - LAYOUT.trainTop;
    context.fillStyle = LIVERIES[car.type].body;
    context.globalAlpha = 0.42;
    roundedRect(context, x, y, w, h, 30);
    context.fill();
    context.globalAlpha = 1;
    // Roof ribs, and a raised clerestory along the middle where she walks.
    context.strokeStyle = 'rgba(220,200,160,0.22)';
    context.lineWidth = 1;
    context.beginPath();
    for (let rx = x + 20; rx < x + w - 10; rx += 24) {
      context.moveTo(rx, y + 6);
      context.lineTo(rx, y + h - 6);
    }
    context.stroke();
    context.strokeStyle = 'rgba(230,210,170,0.45)';
    context.lineWidth = 2;
    context.strokeRect(x + 12, LAYOUT.aisleY - 34, w - 24, 68);
  }
  if (danger < 4) {
    const blink = Math.sin(world.time * 14) > 0 ? 0.9 : 0.4;
    context.strokeStyle = `rgba(255,70,60,${blink})`;
    context.lineWidth = 4;
    context.strokeRect(world.train.roof.x - 2, LAYOUT.trainTop - 2, world.train.roof.w + 4, LAYOUT.trainBottom - LAYOUT.trainTop + 4);
  }
}
