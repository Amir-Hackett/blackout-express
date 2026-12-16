// The train with its roofs off: bodies in each make's livery, windows, bellows, furniture drawn to
// read as cover, the prize, loot, exit, ladders, doors and the guards' rounds.
import { LAYOUT } from './tuning-numbers.js';
import { LIVERIES } from './carriage-interiors.js';
import { lampIsLit } from './lamp-snuffer.js';
import { isDarkAt } from './tunnel-darkness.js';
import { box, disc, roundedRect } from './paint-helpers.js';

function drawCarriageBody(context, car) {
  const { trainTop, trainBottom, wall } = LAYOUT;
  const livery = LIVERIES[car.type];
  const h = trainBottom - trainTop;
  // Shadow on the ground, then the body with its curved ends.
  context.fillStyle = 'rgba(0,0,0,0.35)';
  roundedRect(context, car.x + 6, trainTop + 8, car.length, h, 30);
  context.fill();
  context.fillStyle = livery.body;
  roundedRect(context, car.x, trainTop, car.length, h, 30);
  context.fill();
  context.strokeStyle = livery.trim;
  context.lineWidth = 2;
  roundedRect(context, car.x + 3, trainTop + 3, car.length - 6, h - 6, 27);
  context.stroke();
  // The floor.
  box(context, livery.floor, car.x + wall, trainTop + wall, car.length - wall * 2, h - wall * 2);
  context.strokeStyle = livery.floorLine;
  context.lineWidth = 1;
  context.beginPath();
  for (let y = trainTop + wall + 14; y < trainBottom - wall; y += 14) {
    context.moveTo(car.x + wall, y);
    context.lineTo(car.x + car.length - wall, y);
  }
  context.stroke();
  // Aisle runner.
  if (car.type !== 'tender' && car.type !== 'engine') {
    box(context, 'rgba(120,40,40,0.25)', car.x + wall, LAYOUT.aisleY - 18, car.length - wall * 2, 36);
  }
}

/** Windows along both sides: warm when lit, dead blue-black in a tunnel. */
function drawWindows(context, car, dark) {
  const { trainTop, trainBottom } = LAYOUT;
  const count = Math.floor((car.length - 60) / 52);
  const step = (car.length - 60) / count;
  context.fillStyle = dark ? '#151a2a' : '#f1c46a';
  for (let index = 0; index < count; index += 1) {
    const x = car.x + 30 + index * step + step / 2 - 16;
    context.fillRect(x, trainTop + 1, 32, 6);
    context.fillRect(x, trainBottom - 7, 32, 6);
  }
}

function drawBellows(context, train) {
  const { gangwayTop, gangwayBottom, carGap } = LAYOUT;
  for (let index = 0; index < train.cars.length - 1; index += 1) {
    const left = train.cars[index].x - carGap;
    box(context, '#1c1a1e', left - 2, gangwayTop - 10, carGap + 4, gangwayBottom - gangwayTop + 20);
    box(context, '#3a3538', left, gangwayTop, carGap, gangwayBottom - gangwayTop);
    context.strokeStyle = '#4a4448';
    context.lineWidth = 1;
    for (let x = left + 3; x < left + carGap; x += 5) {
      context.beginPath();
      context.moveTo(x, gangwayTop - 8);
      context.lineTo(x, gangwayTop);
      context.moveTo(x, gangwayBottom);
      context.lineTo(x, gangwayBottom + 8);
      context.stroke();
    }
  }
}

function shadowed(context, r, paint) {
  box(context, 'rgba(0,0,0,0.4)', r.x + 4, r.y + 5, r.w, r.h);
  paint();
}

/** One piece of furniture by kind, drawn to read as what it is. */
export function drawCoverPiece(context, r) {
  const { x, y, w, h } = r;
  shadowed(context, r, () => {
    switch (r.kind) {
      case 'berth':
        box(context, '#d8cdb6', x, y, w, h);
        box(context, '#7d2433', x + w * 0.28, y + 2, w * 0.72 - 2, h - 4);
        box(context, '#efe6d2', x + 4, y + 6, w * 0.2, h - 12);
        break;
      case 'bench':
        box(context, '#5c2f22', x, y, w, h);
        box(context, '#7a4030', x + 2, y + 3, w - 4, h - 6);
        break;
      case 'table':
        box(context, '#ece6d6', x, y, w, h);
        context.fillStyle = '#c9c1ad';
        for (let py = y + 14; py < y + h - 8; py += 24) {
          disc(context, null, x + w / 2, py, 6);
        }
        break;
      case 'counter':
      case 'range':
        box(context, r.kind === 'range' ? '#202022' : '#8d8a82', x, y, w, h);
        context.strokeStyle = r.kind === 'range' ? '#5a5a5e' : '#b4b0a6';
        context.lineWidth = 2;
        context.strokeRect(x + 3, y + 3, w - 6, h - 6);
        break;
      case 'crate':
      case 'luggage':
        drawLuggage(context, r);
        break;
      case 'rack':
        box(context, '#5b4330', x, y, w, h);
        context.strokeStyle = '#3a2a1e';
        context.lineWidth = 1.5;
        for (let px = x + 12; px < x + w; px += 12) {
          context.beginPath();
          context.moveTo(px, y);
          context.lineTo(px, y + h);
          context.stroke();
        }
        break;
      case 'sacks':
        drawMailSacks(context, r);
        break;
      case 'stove':
        disc(context, '#1e1e20', x + w / 2, y + h / 2, w / 2);
        disc(context, '#e0702a', x + w / 2, y + h / 2, w / 5);
        break;
      case 'bar':
        box(context, '#4a2418', x, y, w, h);
        box(context, '#c9a25a', x, y + h - 4, w, 3);
        for (let px = x + 10; px < x + w - 6; px += 18) {
          disc(context, px % 36 < 18 ? '#3f7a52' : '#8a5a2a', px, y + 11, 4);
        }
        break;
      case 'armchair':
        context.fillStyle = '#6e2433';
        roundedRect(context, x, y, w, h, 8);
        context.fill();
        context.fillStyle = '#8e3445';
        roundedRect(context, x + 5, y + 7, w - 10, h - 10, 5);
        context.fill();
        break;
      case 'palm':
        disc(context, '#6a4630', x + w / 2, y + h / 2, w / 2 - 4);
        context.strokeStyle = '#2f6a3c';
        context.lineWidth = 4;
        for (let i = 0; i < 7; i += 1) {
          const a = (i / 7) * Math.PI * 2;
          context.beginPath();
          context.moveTo(x + w / 2, y + h / 2);
          context.lineTo(x + w / 2 + Math.cos(a) * w * 0.6, y + h / 2 + Math.sin(a) * h * 0.6);
          context.stroke();
        }
        break;
      case 'coal':
        context.fillStyle = '#0e0e10';
        roundedRect(context, x, y, w, h, 24);
        context.fill();
        context.fillStyle = '#2a2a30';
        for (let i = 0; i < 40; i += 1) {
          const px = x + 10 + ((i * 37) % (w - 20));
          const py = y + 10 + ((i * 53) % (h - 20));
          context.fillRect(px, py, 5, 4);
        }
        break;
      case 'firebox':
        box(context, '#26201c', x, y, w, h);
        box(context, '#ff8a30', x + w - 8, y + h / 2 - 16, 6, 32);
        break;
      case 'boiler': {
        const gradient = context.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, '#1a1a1e');
        gradient.addColorStop(0.45, '#3d3d46');
        gradient.addColorStop(1, '#111114');
        context.fillStyle = gradient;
        roundedRect(context, x, y, w, h, 40);
        context.fill();
        context.fillStyle = '#b8913f';
        for (let px = x + 50; px < x + w - 20; px += 70) context.fillRect(px, y + 4, 4, h - 8);
        disc(context, '#0a0a0c', x + w - 40, y + h / 2, 22);
        break;
      }
      default:
        box(context, '#6b5a4a', x, y, w, h);
    }
  });
  // A light top edge so every piece stands off the floor.
  context.strokeStyle = 'rgba(255,240,210,0.28)';
  context.lineWidth = 1.5;
  context.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawLuggage(context, r) {
  const colours = ['#7b4a2a', '#4f5f3a', '#6a2d2d', '#8a6a3a', '#3d4a66'];
  const cols = Math.max(1, Math.round(r.w / 28));
  const rows = Math.max(1, Math.round(r.h / 22));
  const cw = r.w / cols;
  const rh = r.h / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const colour = colours[(row * 3 + col * 2 + Math.round(r.x)) % colours.length];
      box(context, colour, r.x + col * cw + 1, r.y + row * rh + 1, cw - 2, rh - 2);
      box(context, 'rgba(230,200,140,0.6)', r.x + col * cw + cw / 2 - 1, r.y + row * rh + 1, 2, rh - 2);
    }
  }
}

function drawMailSacks(context, r) {
  const count = Math.max(2, Math.round((r.w * r.h) / 700));
  for (let index = 0; index < count; index += 1) {
    const px = r.x + 10 + ((index * 23) % Math.max(1, r.w - 20));
    const py = r.y + 10 + ((index * 17) % Math.max(1, r.h - 20));
    context.fillStyle = index % 2 === 0 ? '#c2ab84' : '#a89070';
    context.beginPath();
    context.ellipse(px, py, 13, 10, index, 0, Math.PI * 2);
    context.fill();
    box(context, '#7a2a22', px - 2, py - 9, 4, 4);
  }
  box(context, 'rgba(194,171,132,0.35)', r.x, r.y, r.w, r.h);
}

function drawCurtain(context, curtain) {
  if (curtain.closed) {
    box(context, '#6a1a2a', curtain.x, curtain.y, curtain.w, curtain.h);
    context.fillStyle = '#8e2a3c';
    for (let x = curtain.x + 3; x < curtain.x + curtain.w; x += 7) context.fillRect(x, curtain.y, 3, curtain.h);
  } else {
    box(context, '#6a1a2a', curtain.x - 2, curtain.y, 7, curtain.h);
    context.fillRect(curtain.x + curtain.w - 5, curtain.y, 7, curtain.h);
  }
}

function drawLampFixture(context, lamp) {
  disc(context, '#8a6a30', lamp.x, lamp.y, 7);
  disc(context, lampIsLit(lamp) ? '#fff2c4' : lamp.snuffed ? '#3a3a40' : '#2a2c38', lamp.x, lamp.y, 4);
}

function drawDoorsAndLadders(context, train) {
  for (const ladder of train.ladders) {
    context.strokeStyle = '#7d7a84';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(ladder.x - 6, ladder.y - 24);
    context.lineTo(ladder.x - 6, ladder.y + 24);
    context.moveTo(ladder.x + 6, ladder.y - 24);
    context.lineTo(ladder.x + 6, ladder.y + 24);
    for (let y = ladder.y - 20; y <= ladder.y + 20; y += 8) {
      context.moveTo(ladder.x - 6, y);
      context.lineTo(ladder.x + 6, y);
    }
    context.stroke();
  }
  for (const door of train.doors) {
    if (!door.locked) continue;
    box(context, '#b8913f', door.x, door.y, door.w, door.h);
    box(context, '#2a1e10', door.x + 1, door.y + door.h / 2 - 5, door.w - 2, 10);
  }
}

function drawTeaTrolley(context, trolley) {
  shadowed(context, trolley, () => {
    box(context, '#b9bcc4', trolley.x, trolley.y, trolley.w, trolley.h);
    box(context, '#6d7078', trolley.x + 3, trolley.y + 3, trolley.w - 6, trolley.h - 6);
    context.fillStyle = '#e7d9b4';
    context.beginPath();
    context.arc(trolley.x + 14, trolley.y + trolley.h / 2, 7, 0, Math.PI * 2);
    context.arc(trolley.x + 31, trolley.y + trolley.h / 2, 5, 0, Math.PI * 2);
    context.fill();
  });
}

/** The prize: a gem in an open case, pulsing so it can be found at a glance. */
function drawPrize(context, prize, time) {
  if (prize.taken) return;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  context.strokeStyle = `rgba(120,230,255,${0.35 + pulse * 0.4})`;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(prize.x, prize.y, 16 + pulse * 5, 0, Math.PI * 2);
  context.stroke();
  box(context, '#2a1a10', prize.x - 11, prize.y - 8, 22, 16);
  context.fillStyle = '#7fe3ff';
  context.beginPath();
  context.moveTo(prize.x, prize.y - 8);
  context.lineTo(prize.x + 7, prize.y);
  context.lineTo(prize.x, prize.y + 8);
  context.lineTo(prize.x - 7, prize.y);
  context.closePath();
  context.fill();
  box(context, '#ffffff', prize.x - 2, prize.y - 4, 3, 3);
}

function drawLoot(context, loot) {
  for (const item of loot) {
    if (item.taken) continue;
    disc(context, '#e8c25a', item.x, item.y, 6);
    context.strokeStyle = '#7a5a1a';
    context.lineWidth = 1.5;
    context.stroke();
  }
}

/** The way off: a railed platform with a big lit sign. */
function drawExitPlatform(context, world) {
  const zone = world.train.exitZone;
  const time = world.time;
  box(context, '#2b2a2e', zone.x, zone.y, zone.w, zone.h);
  context.strokeStyle = '#8a8a92';
  context.lineWidth = 3;
  context.strokeRect(zone.x, zone.y, zone.w, zone.h);
  const glow = 0.6 + 0.4 * Math.sin(time * 3);
  box(context, `rgba(90,255,150,${0.18 + glow * 0.18})`, zone.x + 2, zone.y + 2, zone.w - 4, zone.h - 4);
  if (world.train.boarding) {
    const b = world.train.boarding;
    box(context, '#2b2a2e', b.x, b.y, b.w, b.h);
    context.strokeStyle = '#8a8a92';
    context.strokeRect(b.x, b.y, b.w, b.h);
  }
}

/** Faint dotted rounds, so the guards' patrols can be learnt by watching. */
function drawPatrolRoutes(context, world) {
  context.save();
  context.setLineDash([3, 7]);
  context.lineWidth = 2;
  for (const guard of world.guards) {
    const route = guard.route;
    context.strokeStyle = guard.traits.nose ? 'rgba(200,160,120,0.35)' : 'rgba(255,214,120,0.32)';
    context.beginPath();
    route.forEach((point, index) => (index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)));
    context.closePath();
    context.stroke();
    for (const point of route) {
      if (point.wait <= 0) continue;
      disc(context, 'rgba(255,214,120,0.4)', point.x, point.y, 3.5);
    }
  }
  context.restore();
}

export function drawTrain(context, world) {
  const train = world.train;
  drawBellows(context, train);
  for (const car of train.cars) drawCarriageBody(context, car);
  drawExitPlatform(context, world);
  for (const car of train.cars) drawWindows(context, car, isDarkAt(car.x + car.length / 2, world.line));
  for (const r of train.walls) {
    if (r.kind !== 'partition') continue;
    box(context, '#5a3d28', r.x, r.y, r.w, r.h);
    box(context, 'rgba(255,230,190,0.25)', r.x, r.y, r.w, 1.5);
  }
  for (const r of train.cover) drawCoverPiece(context, r);
  for (const curtain of train.curtains) drawCurtain(context, curtain);
  drawDoorsAndLadders(context, train);
  if (world.trolley) drawTeaTrolley(context, world.trolley);
  drawLoot(context, world.loot);
  drawPrize(context, world.prize, world.time);
  for (const lamp of train.lamps) drawLampFixture(context, lamp);
  drawPatrolRoutes(context, world);
}
