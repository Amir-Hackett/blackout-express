// Draws the callout naming a system at work: one heavy line on a dark band above the train, read at
// a glance, with a smaller line saying what to do about it.
import { VIEW } from './tuning-numbers.js';
import { CALLOUT_SECONDS } from './moment-callouts.js';

const HEAVY = '"Helvetica Neue", Arial, sans-serif';

export function drawCallout(context, world) {
  const callout = world.callout;
  if (!callout || world.camera.plan > 0.4) return;
  const fade = Math.min(1, callout.age / 0.15, (CALLOUT_SECONDS - callout.age) / 0.4);
  context.save();
  context.globalAlpha = Math.max(0, fade);
  context.fillStyle = 'rgba(6,8,18,0.9)';
  context.fillRect(0, 88, VIEW.width, 94);
  context.fillStyle = '#ffb347';
  context.fillRect(0, 88, VIEW.width, 3);
  context.fillRect(0, 179, VIEW.width, 3);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.font = `900 60px ${HEAVY}`;
  context.fillStyle = '#ffe7b0';
  context.fillText(callout.text, VIEW.width / 2, 146, VIEW.width - 30);
  context.font = `bold 20px ${HEAVY}`;
  context.fillStyle = '#c9d2f0';
  context.fillText(callout.sub, VIEW.width / 2, 172);
  context.restore();
}
