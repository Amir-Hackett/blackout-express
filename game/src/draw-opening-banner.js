// The hook line and the line's real totals, over the scenery as the first train opens and over every
// plan view of the whole train.
import { VIEW } from './tuning-numbers.js';
import { countLineTotals } from './level-layouts.js';
import { box, write } from './paint-helpers.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
export const HOOK_LINE = 'EVERY TUNNEL PUTS THEIR LIGHTS OUT';
const BANNER_SECONDS = 14;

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
