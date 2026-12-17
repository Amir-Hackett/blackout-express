// The level's tips in turn, any message, and the plan view's key, in a card in the lower scenery band.
import { VIEW } from './tuning-numbers.js';
import { box } from './paint-helpers.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

export function drawTipsAndMessages(context, world) {
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  if (world.messageTime > 0) {
    context.font = `bold 26px ${SANS}`;
    const w = context.measureText(world.message).width + 40;
    box(context, 'rgba(40,8,8,0.8)', VIEW.width / 2 - w / 2, 652, w, 40);
    context.fillStyle = '#ffd7a0';
    context.fillText(world.message, VIEW.width / 2, 681);
    return;
  }
  const tips = world.level.tips;
  if (world.camera.plan > 0.6) {
    tipCard(context, world.planView ? 'PLAN VIEW · EVERY ROUND TIMED · TAB TO GO BACK TO WREN' : 'THE WHOLE TRAIN · TAB SHOWS IT AGAIN');
    return;
  }
  if (!tips || world.time < 2) return;
  tipCard(context, tips[Math.floor((world.time - 2) / 8) % tips.length]);
}

/** One line of advice in a dark card in the lower scenery band. */
function tipCard(context, tip) {
  context.font = `bold 19px ${SANS}`;
  const w = context.measureText(tip).width + 32;
  box(context, 'rgba(8,12,30,0.72)', VIEW.width / 2 - w / 2, 656, w, 32);
  context.fillStyle = '#e8dfc4';
  context.fillText(tip, VIEW.width / 2, 679);
}
