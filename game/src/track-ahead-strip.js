// The strip along the top: the line ahead, each coming tunnel as long as it is, and a countdown to
// when the dark reaches the thief's spot and how long it lasts. The tunnel is a plan, not a surprise.
import { TRAIN_SPEED } from './tuning-numbers.js';
import { LIVERIES } from './carriage-interiors.js';
import { trackPositionAt, tunnelForecastAt } from './tunnel-darkness.js';
import { box, write } from './paint-helpers.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';
const AHEAD_SECONDS = 34;

/** The line from just behind the train to 34 s ahead, drawn between strip.left and strip.right. */
export function drawTrackAheadStrip(context, world, strip) {
  const STRIP = { ...strip, aheadSeconds: AHEAD_SECONDS };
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
  context.rect(STRIP.left - 4, 4, STRIP.right - STRIP.left + 8, STRIP.y + 14);
  context.clip();
  box(context, '#1d2442', STRIP.left, STRIP.y - 12, STRIP.right - STRIP.left, 24);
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
}

/** The countdown for the thief's own spot, right-aligned at x: when the dark comes, and for how long. */
export function drawTunnelCountdown(context, world, x, rowOne, rowTwo) {
  const forecast = tunnelForecastAt(world.thief.x, world.line);
  context.textAlign = 'right';
  const seconds = Math.max(0, Math.ceil(forecast.seconds));
  if (forecast.inside) {
    write(context, `DARK HERE · ${seconds}s`, x, rowOne, `bold 24px ${SANS}`, '#9fb4ff');
    write(context, 'LAMPS AND CONES OUT', x, rowTwo, `bold 19px ${SANS}`, '#c9cfe6');
  } else {
    write(context, `NEXT TUNNEL ${seconds}s`, x, rowOne, `bold 24px ${SANS}`, seconds <= 3 ? '#ffd060' : '#f4ecd8');
    write(context, `DARK FOR ${Math.round(forecast.length)}s`, x, rowTwo, `bold 19px ${SANS}`, '#c9cfe6');
  }
  context.textAlign = 'left';
}
