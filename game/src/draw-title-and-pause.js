// The title screen with the hook and every key, and the pause screen.
import { HOOK_LINE, drawTotalsStrip } from './draw-opening-banner.js';
import { SANS, SERIF, centred, veil } from './draw-screen-parts.js';
import { box } from './paint-helpers.js';
import { VIEW } from './tuning-numbers.js';

export function drawTitleScreen(context) {
  veil(context, 0.62);
  // Everything on its own card, inset from the screen's edges and clear of the train's labels behind.
  box(context, 'rgba(6,9,22,0.93)', 140, 96, VIEW.width - 280, 616);
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(150, 106, VIEW.width - 300, 596);
  centred(context, 'Blackout Express', 196, `bold 80px ${SERIF}`, '#f0cf7a');
  centred(context, HOOK_LINE, 244, `bold 30px ${SERIF}`, '#ffe2a0');
  centred(context, 'Rob a night train. Move when the tunnels put the lamps out.', 282, `22px ${SERIF}`, '#c9cfe6');
  drawTotalsStrip(context, 304, { size: 32, word: 12, gap: 6 });
  centred(context, 'WASD move · SHIFT run · C crouch · CLICK throw a coin', 418, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'E ladder to the roof · F snuff a lamp · L lock a door · G rope · B fog signal', 450, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'TAB plan view, every round timed · Z wide view · T the Timetable · P pause · M music · K sound', 482, `bold 19px ${SANS}`, '#ffd678');
  centred(context, 'Six trains a night · choose your train at every junction', 514, `20px ${SANS}`, '#c9cfe6');
  centred(context, 'Second and First Class · RIGHT-CLICK or Q a sleeping dart · H chloroform from behind, or drag a sleeper', 546, `bold 18px ${SANS}`, '#b8c8ff');
  centred(context, 'PRESS ENTER OR CLICK TO BOARD', 640, `bold 28px ${SANS}`, '#7dffb4');
}

export function drawPausedScreen(context) {
  veil(context, 0.6);
  centred(context, 'Paused', 360, `bold 64px ${SERIF}`, '#f0cf7a');
  centred(context, 'P to carry on · R to restart this train · T the Timetable · M music · K sound', 420, `bold 22px ${SANS}`, '#e8dfc4');
}
