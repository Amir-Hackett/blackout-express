// Caught: a red vignette, why in plain words, and the count until the train starts again.
import { VIEW } from './tuning-numbers.js';
import { box } from './paint-helpers.js';
import { SANS, SERIF, centred } from './draw-screen-parts.js';

export function drawCaughtScreen(context, world, timer) {
  const g = context.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 200, VIEW.width / 2, VIEW.height / 2, 760);
  g.addColorStop(0, 'rgba(60,0,0,0.25)');
  g.addColorStop(1, 'rgba(120,0,0,0.75)');
  box(context, g, 0, 0, VIEW.width, VIEW.height);
  box(context, 'rgba(10,4,8,0.8)', VIEW.width / 2 - 360, 300, 720, 140);
  centred(context, world.reason, 362, `bold 40px ${SERIF}`, '#ffb0a0');
  centred(context, `Back aboard in ${Math.max(0, timer).toFixed(1)}s · R to go now`, 412, `bold 20px ${SANS}`, '#e8dfc4');
}
