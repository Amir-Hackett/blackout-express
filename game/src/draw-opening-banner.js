// The hook line and the line's real totals, over the scenery as the first train opens and over every
// plan view of the whole train.
import { VIEW } from './tuning-numbers.js';
import { countLineTotals } from './level-layouts.js';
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
  const totals = countLineTotals();
  context.save();
  context.globalAlpha = Math.max(0, alpha);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  // A deep drop shadow keeps the hook readable over snow and lamplit scenery alike.
  write(context, HOOK_LINE, VIEW.width / 2 + 3, 131, `bold 40px ${SERIF}`, 'rgba(5,8,20,0.9)');
  context.fillStyle = '#ffe2a0';
  context.fillText(HOOK_LINE, VIEW.width / 2, 128);
  context.font = `bold 20px ${SANS}`;
  const strip = `${totals.levels} TRAINS · ${totals.guardKinds} KINDS OF GUARD · ${totals.tools} TOOLS · ${totals.tunnels} TUNNELS`;
  const w = context.measureText(strip).width + 36;
  box(context, 'rgba(5,8,20,0.7)', VIEW.width / 2 - w / 2, 142, w, 30);
  context.fillStyle = '#c9cfe6';
  context.fillText(strip, VIEW.width / 2, 164);
  context.restore();
}
