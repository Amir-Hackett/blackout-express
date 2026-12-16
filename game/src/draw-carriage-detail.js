// The furnishing that makes each carriage its own kind at a glance: floors (a sleeper's carpet runner,
// a dining car's parquet, a galley's tiles, a mail van's planks, a lounge's rug, an engine's chequer
// plate), panelled walls, framed windows, sleeping passengers, laid tables, lampshades. None of it
// blocks anything: the cover pieces stay the clearest shapes in the room.
import { LAYOUT } from './tuning-numbers.js';
import { box, disc } from './paint-helpers.js';

function interior(car) {
  const { trainTop, trainBottom, wall } = LAYOUT;
  return { x: car.x + wall, y: trainTop + wall, w: car.length - wall * 2, h: trainBottom - trainTop - wall * 2 };
}

function hash(k) {
  const s = Math.sin(k * 91.7 + 13.1) * 24634.6345;
  return s - Math.floor(s);
}

function planks(context, r, width, colour, nails) {
  context.strokeStyle = colour;
  context.lineWidth = 1;
  context.beginPath();
  for (let y = r.y + width, row = 0; y < r.y + r.h; y += width, row += 1) {
    context.moveTo(r.x, y);
    context.lineTo(r.x + r.w, y);
    // Butt joints, staggered row by row.
    for (let x = r.x + ((row * 53) % 90) + 30; x < r.x + r.w; x += 110) {
      context.moveTo(x, y - width);
      context.lineTo(x, y);
    }
  }
  context.stroke();
  if (!nails) return;
  context.fillStyle = 'rgba(200,190,170,0.25)';
  for (let y = r.y + width / 2; y < r.y + r.h; y += width) {
    for (let x = r.x + 20; x < r.x + r.w; x += 55) context.fillRect(x, y - 1, 2, 2);
  }
}

function tiles(context, r, size, a, b) {
  for (let y = r.y, j = 0; y < r.y + r.h; y += size, j += 1) {
    for (let x = r.x, i = 0; x < r.x + r.w; x += size, i += 1) {
      box(context, (i + j) % 2 === 0 ? a : b, x, y, Math.min(size, r.x + r.w - x), Math.min(size, r.y + r.h - y));
    }
  }
}

/** A carpet runner down the aisle with a repeating diamond and a gold edge. */
function runner(context, r, base, motif) {
  const y = LAYOUT.aisleY - 20;
  box(context, base, r.x, y, r.w, 40);
  box(context, '#c9a25a', r.x, y + 3, r.w, 1.5);
  box(context, '#c9a25a', r.x, y + 35.5, r.w, 1.5);
  context.fillStyle = motif;
  for (let x = r.x + 14; x < r.x + r.w - 8; x += 28) {
    context.beginPath();
    context.moveTo(x, LAYOUT.aisleY - 9);
    context.lineTo(x + 7, LAYOUT.aisleY);
    context.lineTo(x, LAYOUT.aisleY + 9);
    context.lineTo(x - 7, LAYOUT.aisleY);
    context.closePath();
    context.fill();
  }
}

/** The floor of one carriage, patterned by its make. */
export function drawFloorPattern(context, car, floor) {
  const r = interior(car);
  box(context, floor, r.x, r.y, r.w, r.h);
  switch (car.type) {
    case 'sleeper':
      planks(context, r, 16, 'rgba(0,0,0,0.25)', false);
      runner(context, r, '#6a1e2c', 'rgba(220,170,90,0.55)');
      break;
    case 'dining':
      // Parquet: short blocks laid in alternating directions.
      for (let y = r.y, j = 0; y < r.y + r.h; y += 20, j += 1) {
        for (let x = r.x, i = 0; x < r.x + r.w; x += 20, i += 1) {
          context.strokeStyle = 'rgba(0,0,0,0.28)';
          context.lineWidth = 1;
          context.beginPath();
          for (let k = 5; k < 20; k += 5) {
            if ((i + j) % 2 === 0) {
              context.moveTo(x + k, y);
              context.lineTo(x + k, Math.min(y + 20, r.y + r.h));
            } else {
              context.moveTo(x, y + k);
              context.lineTo(Math.min(x + 20, r.x + r.w), y + k);
            }
          }
          context.stroke();
        }
      }
      runner(context, r, '#3c5a36', 'rgba(230,200,120,0.5)');
      break;
    case 'galley':
      tiles(context, r, 16, '#4a4a46', '#3a3a37');
      break;
    case 'mail':
    case 'baggage':
      planks(context, r, 22, 'rgba(0,0,0,0.35)', true);
      break;
    case 'lounge':
    case 'observation': {
      planks(context, r, 12, 'rgba(0,0,0,0.22)', false);
      // A big patterned rug in the middle of the room.
      const rx = r.x + 40;
      const rw = r.w - 80;
      box(context, '#4a2238', rx, r.y + 40, rw, r.h - 80);
      context.strokeStyle = '#d6b46a';
      context.lineWidth = 2;
      context.strokeRect(rx + 6, r.y + 46, rw - 12, r.h - 92);
      context.strokeStyle = 'rgba(214,180,106,0.4)';
      context.strokeRect(rx + 14, r.y + 54, rw - 28, r.h - 108);
      break;
    }
    default: {
      // Steel chequer plate with rivets.
      context.strokeStyle = 'rgba(255,255,255,0.06)';
      context.lineWidth = 2;
      context.beginPath();
      for (let x = r.x; x < r.x + r.w + r.h; x += 14) {
        context.moveTo(x, r.y);
        context.lineTo(x - r.h, r.y + r.h);
      }
      context.stroke();
      context.fillStyle = 'rgba(200,200,210,0.25)';
      for (let x = r.x + 8; x < r.x + r.w; x += 40) {
        context.fillRect(x, r.y + 4, 2, 2);
        context.fillRect(x, r.y + r.h - 6, 2, 2);
      }
    }
  }
}

/** Panelled inner walls: a dark wainscot band with lighter panels between gold beads. */
export function drawWallPanelling(context, car, trim) {
  const { trainTop, trainBottom, wall } = LAYOUT;
  const x0 = car.x + 12;
  const x1 = car.x + car.length - 12;
  for (const y of [trainTop + wall - 4, trainBottom - wall]) {
    box(context, 'rgba(0,0,0,0.35)', x0, y, x1 - x0, 4);
    for (let x = x0 + 6; x < x1 - 22; x += 30) box(context, 'rgba(255,230,180,0.12)', x, y + 0.5, 24, 3);
  }
  context.strokeStyle = trim;
  context.globalAlpha = 0.5;
  context.lineWidth = 1;
  context.strokeRect(car.x + wall - 0.5, trainTop + wall - 0.5, car.length - wall * 2 + 1, trainBottom - trainTop - wall * 2 + 1);
  context.globalAlpha = 1;
}

/** Windows along both sides with frames and glazing bars: warm when lit, blue-black in a tunnel. */
export function drawWindowFrames(context, car, darkAt) {
  const { trainTop, trainBottom } = LAYOUT;
  const count = Math.floor((car.length - 60) / 52);
  const step = (car.length - 60) / count;
  for (let index = 0; index < count; index += 1) {
    const x = car.x + 30 + index * step + step / 2 - 17;
    const dark = darkAt(x + 17);
    for (const y of [trainTop - 1, trainBottom - 7]) {
      box(context, '#c9a25a', x - 2, y, 38, 8);
      box(context, dark ? '#141a2c' : '#ffd27a', x, y + 1.5, 34, 5);
      box(context, '#7a5a2a', x + 16, y + 1, 2, 6);
    }
  }
}

/** Life on the furniture: sleepers in the berths, laid tables, a reader in an armchair. */
export function drawCoverDetail(context, r) {
  const { x, y, w, h } = r;
  const k = Math.round(x * 3 + y);
  switch (r.kind) {
    case 'berth': {
      // A blanket's folds, and most berths have a sleeper's head on the pillow.
      context.strokeStyle = 'rgba(0,0,0,0.25)';
      context.lineWidth = 1;
      context.beginPath();
      for (let fx = x + w * 0.4; fx < x + w - 4; fx += 14) {
        context.moveTo(fx, y + 3);
        context.lineTo(fx + 4, y + h - 3);
      }
      context.stroke();
      box(context, '#a83448', x + w * 0.28, y + 2, 5, h - 4);
      if (hash(k) > 0.3) {
        disc(context, ['#e2b894', '#a8724e', '#f0cfae', '#6a4630'][Math.floor(hash(k + 1) * 4)], x + w * 0.16, y + h / 2, Math.min(7, h / 3));
        disc(context, ['#3a2618', '#d8c8a0', '#1a1410', '#8a4a2a'][Math.floor(hash(k + 2) * 4)], x + w * 0.12, y + h / 2, Math.min(5, h / 4));
      }
      break;
    }
    case 'table':
      // Place settings down both sides and a little shaded lamp in the middle.
      for (let py = y + 14; py < y + h - 8; py += 24) {
        for (const px of [x + 7, x + w - 7]) {
          disc(context, '#fbf8ef', px, py, 4.5);
          context.strokeStyle = '#b8b0a0';
          context.lineWidth = 1;
          context.stroke();
        }
        disc(context, 'rgba(150,200,220,0.7)', x + w / 2 + 6, py - 6, 2);
      }
      disc(context, '#f0b860', x + w / 2, y + h / 2, 5);
      disc(context, '#fff0c0', x + w / 2, y + h / 2, 2);
      break;
    case 'armchair':
      if (hash(k) > 0.4) {
        disc(context, '#3a3040', x + w / 2, y + h / 2, 7);
        disc(context, '#e2c09a', x + w / 2, y + h / 2 - 1, 4.5);
        box(context, '#e8e2d0', x + w / 2 - 9, y + h / 2 + 4, 18, 7);
      }
      break;
    case 'bench':
      // Buttoned upholstery.
      context.fillStyle = 'rgba(0,0,0,0.3)';
      for (let bx = x + 8; bx < x + w - 4; bx += 12) for (let by = y + 7; by < y + h - 3; by += 10) context.fillRect(bx, by, 2, 2);
      break;
    case 'sacks':
    case 'crate':
    case 'luggage':
      // Labels and straps.
      box(context, 'rgba(240,230,200,0.8)', x + w * 0.2, y + h * 0.3, 8, 5);
      box(context, 'rgba(30,20,10,0.5)', x, y + h * 0.6, w, 2);
      break;
    default:
  }
}

/** A brakeman's lantern set on the floor: a brass box with a glass and a bail handle. */
function drawLanternOnFloor(context, lamp, lit) {
  box(context, 'rgba(0,0,0,0.45)', lamp.x - 5, lamp.y - 4, 13, 13);
  box(context, '#9a7a3a', lamp.x - 7, lamp.y - 7, 14, 14);
  box(context, lit ? '#fff0b8' : '#2a2a30', lamp.x - 4, lamp.y - 4, 8, 8);
  context.strokeStyle = '#d6b46a';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(lamp.x, lamp.y - 7, 5, Math.PI, 0);
  context.stroke();
}

/** A ceiling lamp seen from above: a fringed glass shade, glowing when lit. */
export function drawLampshade(context, lamp, lit, snuffed) {
  if (lamp.lantern) {
    drawLanternOnFloor(context, lamp, lit);
    return;
  }
  context.fillStyle = lit ? '#f6d488' : snuffed ? '#3a3a40' : '#4a4658';
  context.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    context.lineTo(lamp.x + Math.cos(a) * 9, lamp.y + Math.sin(a) * 9);
  }
  context.closePath();
  context.fill();
  context.strokeStyle = '#8a6a30';
  context.lineWidth = 1.5;
  context.stroke();
  disc(context, lit ? '#fffbe8' : '#22242e', lamp.x, lamp.y, 4);
}
