// Sleepers and darts as the player reads them: a guard slumped on his side with a pale ring that
// drains until he wakes and drifting z's, a red ring once he has been found; a guard fighting a dart
// sways; darts in flight, and spent ones on the floor where they missed.
import { disc } from './paint-helpers.js';
import { drawHoundFromAbove } from './draw-hound.js';
import { ellipse } from './figure-parts.js';

const SERIF = 'Georgia, "Times New Roman", serif';

/** A sleeping guard, lying where he fell (or was dragged), and how long he has left. */
export function drawSleeper(context, guard, time) {
  // A soft pale glow under him, so a sleeper can be found on a dark floor, as the guards can find him.
  const glow = context.createRadialGradient(guard.x, guard.y, 4, guard.x, guard.y, 34);
  glow.addColorStop(0, guard.found ? 'rgba(255,120,90,0.45)' : 'rgba(168,200,255,0.42)');
  glow.addColorStop(1, 'rgba(168,200,255,0)');
  disc(context, glow, guard.x, guard.y, 34);
  ellipse(context, 'rgba(0,0,0,0.4)', guard.x + 3, guard.y + 4, 26, 13, guard.facing + 1.35);
  if (guard.traits.nose) {
    context.save();
    context.translate(guard.x, guard.y);
    context.rotate(1.35);
    context.translate(-guard.x, -guard.y);
    drawHoundFromAbove(context, { ...guard, moving: false, state: 'asleep' }, 0, false);
    context.restore();
  } else {
    drawLyingFigure(context, guard);
  }
  // The ring drains as his sleep runs out: pale blue while he lies unfound, red once a guard has found him.
  const share = Math.max(0, guard.sleepLeft / guard.sleepTotal);
  context.lineWidth = 3.5;
  context.strokeStyle = 'rgba(0,0,0,0.5)';
  context.beginPath();
  context.arc(guard.x, guard.y, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  context.stroke();
  context.lineWidth = 2.5;
  context.strokeStyle = guard.found ? '#ff5a40' : '#a8c8ff';
  context.stroke();
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  for (let i = 0; i < 3; i += 1) {
    const t = (time * 0.7 + i / 3) % 1;
    context.font = `bold ${12 + i * 4}px ${SERIF}`;
    context.fillStyle = `rgba(200,220,255,${0.9 * (1 - t)})`;
    context.fillText('z', guard.x + 12 + t * 14 + i * 3, guard.y - 18 - t * 26 - i * 4);
  }
}

/** A man lying on his side, seen from above: legs, coat, a flung arm and his cap, with the dart's tuft or the handkerchief. */
function drawLyingFigure(context, guard) {
  context.save();
  context.translate(guard.x, guard.y);
  context.rotate(guard.facing + 1.35);
  const coat = guard.traits.colour;
  ellipse(context, '#14121a', -21, -4, 8, 3.6);
  ellipse(context, '#14121a', -21, 4, 8, 3.6);
  ellipse(context, coat, -2, 0, 17, 10);
  context.strokeStyle = 'rgba(230,235,250,0.9)';
  context.lineWidth = 1.6;
  context.stroke();
  context.strokeStyle = coat;
  context.lineWidth = 4.5;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(4, 8);
  context.quadraticCurveTo(10, 18, 20, 16);
  context.stroke();
  context.lineCap = 'butt';
  disc(context, '#e3c4a4', 19, 1, 6.5);
  disc(context, '#16181f', 21, -1, 5.5);
  if (guard.sleptBy === 'dart') {
    context.strokeStyle = '#d8d0c0';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(2, -6);
    context.lineTo(-6, -14);
    context.stroke();
    disc(context, '#f0e6ff', -6, -14, 3.4);
  } else {
    context.fillStyle = '#f2f0ea';
    context.fillRect(22, 4, 9, 8);
  }
  context.restore();
}

/** A guard fighting off a dart: a dashed ring closing as the drug takes him. */
export function drawDrowsyRing(context, guard, time) {
  if (!(guard.drowsy > 0) || guard.state === 'asleep') return;
  context.strokeStyle = 'rgba(168,200,255,0.9)';
  context.lineWidth = 2.5;
  context.setLineDash([5, 4]);
  context.beginPath();
  context.arc(guard.x, guard.y, 30 + Math.sin(time * 9) * 2, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
}

/** A dart: a needle with a pale tuft, pointing the way it flew. */
function drawDart(context, x, y, angle, alpha) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.globalAlpha *= alpha;
  context.strokeStyle = '#d8d0c0';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-9, 0);
  context.lineTo(7, 0);
  context.stroke();
  disc(context, '#f0e6ff', -9, 0, 3.2);
  disc(context, '#8a7a5a', 7, 0, 1.4);
  context.restore();
}

export function drawDarts(context, world) {
  for (const dart of world.darts) {
    if (dart.landed && dart.hit) continue;
    if (!dart.landed) {
      context.strokeStyle = 'rgba(240,230,255,0.35)';
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(dart.fromX + (dart.x - dart.fromX) * 0.5, dart.fromY + (dart.y - dart.fromY) * 0.5);
      context.lineTo(dart.x, dart.y);
      context.stroke();
    }
    drawDart(context, dart.x, dart.y, dart.angle, dart.landed ? 0.7 : 1);
  }
}
