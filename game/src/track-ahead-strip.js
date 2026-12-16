// The strip along the top: the line ahead, each coming tunnel as long as it is, and a countdown to
// when the dark reaches the thief's spot and how long it lasts. The tunnel is a plan, not a surprise.
import { LAYOUT, TRAIN_SPEED, VIEW } from './tuning-numbers.js';
import { LIVERIES } from './carriage-interiors.js';
import { trackPositionAt, tunnelForecastAt } from './tunnel-darkness.js';
import { box, write } from './paint-helpers.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const STRIP = { left: 330, right: 930, y: 46, aheadSeconds: 34 };

export function drawTrackAheadStrip(context, world, levelNumber) {
  const { stripBottom } = LAYOUT;
  const g = context.createLinearGradient(0, 0, 0, stripBottom);
  g.addColorStop(0, '#0b1024');
  g.addColorStop(1, '#141a33');
  box(context, g, 0, 0, VIEW.width, stripBottom);
  box(context, '#c9a25a', 0, stripBottom - 2, VIEW.width, 2);

  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  write(context, 'Blackout Express', 20, 38, `bold 28px ${SERIF}`, '#f0cf7a');
  write(context, `${levelNumber} · ${world.level.name}`, 20, 68, `20px ${SERIF}`, '#c9cfe6');

  const train = world.train;
  const line = world.line;
  const rearX = train.cars[train.cars.length - 1].x;
  const behind = line.frontX - rearX + 160;
  const from = line.travelled - behind;
  const to = line.travelled + STRIP.aheadSeconds * TRAIN_SPEED;
  const scale = (STRIP.right - STRIP.left) / (to - from);
  const toStrip = (p) => STRIP.left + (p - from) * scale;

  context.save();
  context.beginPath();
  context.rect(STRIP.left - 4, 8, STRIP.right - STRIP.left + 8, stripBottom - 14);
  context.clip();
  box(context, '#1d2442', STRIP.left, STRIP.y - 14, STRIP.right - STRIP.left, 28);
  // Every coming tunnel, as long as it is, under its mountain.
  for (const span of line.spans) {
    if (span.end < from || span.start > to) continue;
    const x0 = toStrip(span.start);
    const x1 = toStrip(span.end);
    context.fillStyle = '#05060c';
    context.beginPath();
    context.moveTo(x0 - 8, STRIP.y + 14);
    context.lineTo(x0, STRIP.y - 20);
    context.quadraticCurveTo((x0 + x1) / 2, STRIP.y - 36, x1, STRIP.y - 20);
    context.lineTo(x1 + 8, STRIP.y + 14);
    context.closePath();
    context.fill();
    context.strokeStyle = '#6d6a80';
    context.lineWidth = 2;
    context.stroke();
  }
  context.strokeStyle = '#9aa3b5';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(STRIP.left, STRIP.y);
  context.lineTo(STRIP.right, STRIP.y);
  context.stroke();
  // The train itself, carriage by carriage.
  for (const car of train.cars) {
    const a = toStrip(trackPositionAt(car.x, line.travelled, line.frontX));
    const b = toStrip(trackPositionAt(car.x + car.length, line.travelled, line.frontX));
    box(context, LIVERIES[car.type].body, a, STRIP.y - 8, b - a - 1, 16);
    context.strokeStyle = '#f0cf7a';
    context.lineWidth = 1;
    context.strokeRect(a, STRIP.y - 8, b - a - 1, 16);
  }
  const you = toStrip(trackPositionAt(world.thief.x, line.travelled, line.frontX));
  context.fillStyle = '#6ee8ff';
  context.beginPath();
  context.moveTo(you, STRIP.y - 12);
  context.lineTo(you + 7, STRIP.y - 22);
  context.lineTo(you - 7, STRIP.y - 22);
  context.closePath();
  context.fill();
  context.fillRect(you - 1.5, STRIP.y - 12, 3, 24);
  context.restore();

  // The countdown for the thief's own spot.
  const forecast = tunnelForecastAt(world.thief.x, line);
  context.textAlign = 'right';
  const seconds = Math.max(0, Math.ceil(forecast.seconds));
  if (forecast.inside) {
    write(context, `DARK HERE · ${seconds}s LEFT`, VIEW.width - 20, 38, `bold 28px ${SANS}`, '#9fb4ff');
    write(context, 'LAMPS AND CONES ARE OUT', VIEW.width - 20, 68, `20px ${SANS}`, '#c9cfe6');
  } else {
    write(context, `NEXT TUNNEL ${seconds}s`, VIEW.width - 20, 38, `bold 28px ${SANS}`, seconds <= 3 ? '#ffd060' : '#f4ecd8');
    write(context, `DARK FOR ${Math.round(forecast.length)}s`, VIEW.width - 20, 68, `20px ${SANS}`, '#c9cfe6');
  }
}
