// The hook line and the line's real totals, over the scenery as the first train opens and over every
// plan view of the whole train.
import { VIEW } from './tuning-numbers.js';
import { lineTotalTiles } from './level-layouts.js';
import { box, write } from './paint-helpers.js';
import { tunnelForecastAt } from './tunnel-darkness.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
export const HOOK_LINE = 'EVERY TUNNEL PUTS THEIR LIGHTS OUT';
const BANNER_SECONDS = 14;

/** In play, with a tunnel under 8 s from the thief's spot, the hook line warns her over the
 * scenery above the train, with the seconds left; it joins the frame's labels so others keep clear. */
export function drawTunnelWarning(context, world) {
  const forecast = tunnelForecastAt(world.thief.x, world.line);
  if (forecast.inside || forecast.seconds > 8 || world.camera.plan > 0.4) return;
  if (world.levelIndex === 0 && world.time < BANNER_SECONDS) return;
  const seconds = Math.max(0, Math.ceil(forecast.seconds));
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.font = `bold 34px ${SERIF}`;
  const w = context.measureText(HOOK_LINE).width + 40;
  box(context, 'rgba(5,8,20,0.78)', VIEW.width / 2 - w / 2, 96, w, 76);
  box(context, '#ffd060', VIEW.width / 2 - w / 2, 169, w, 3);
  write(context, HOOK_LINE, VIEW.width / 2, 134, `bold 34px ${SERIF}`, '#ffe2a0');
  write(context, `THE NEXT ONE REACHES YOU IN ${seconds}s · DARK FOR ${Math.round(forecast.length)}s`, VIEW.width / 2, 160, `bold 19px ${SANS}`, '#c9cfe6');
  world.screenLabels?.push({ x: VIEW.width / 2 - w / 2, y: 96, w, h: 76 });
  context.restore();
}

export function drawOpeningBanner(context, world, pinned = false) {
  const age = world.time;
  const plan = world.camera.plan > 0.6;
  if (!pinned && !plan && (age > BANNER_SECONDS || world.levelIndex !== 0)) return;
  const alpha = pinned ? 1 : plan ? Math.min(1, (world.camera.plan - 0.6) / 0.3) : Math.min(1, (BANNER_SECONDS - age) / 1.5, 0.2 + age * 2);
  context.save();
  context.globalAlpha = Math.max(0, alpha);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  // A deep drop shadow keeps the hook readable over snow and lamplit scenery alike.
  write(context, HOOK_LINE, VIEW.width / 2 + 3, 131, `bold 40px ${SERIF}`, 'rgba(5,8,20,0.9)');
  context.fillStyle = '#ffe2a0';
  context.fillText(HOOK_LINE, VIEW.width / 2, 128);
  drawTotalsStrip(context, 142);
  context.restore();
}

/** The line's real totals in one strip of tiles, a heavy number over its word, centred, top at y. */
export function drawTotalsStrip(context, y, { size = 42, word = 15, gap = 8 } = {}) {
  const tiles = lineTotalTiles().map(([n, text]) => {
    context.font = `900 ${size}px ${SANS}`;
    const nw = context.measureText(String(n)).width;
    context.font = `800 ${word}px ${SANS}`;
    return { n, text, w: Math.max(nw, context.measureText(text).width) + 22 };
  });
  const h = size + word + 18;
  const total = tiles.reduce((s, t) => s + t.w, 0) + gap * (tiles.length - 1);
  let x = VIEW.width / 2 - total / 2;
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  for (const tile of tiles) {
    box(context, 'rgba(5,8,20,0.82)', x, y, tile.w, h);
    box(context, '#ffd060', x, y + h - 3, tile.w, 3);
    write(context, String(tile.n), x + tile.w / 2, y + size + 2, `900 ${size}px ${SANS}`, '#ffe2a0');
    write(context, tile.text, x + tile.w / 2, y + size + word + 8, `800 ${word}px ${SANS}`, '#c9cfe6');
    x += tile.w + gap;
  }
  context.restore();
  return { x: VIEW.width / 2 - total / 2, y, w: total, h };
}
