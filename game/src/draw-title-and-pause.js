// The title screen with the hook and every key, and the pause screen.
import { HOOK_LINE } from './draw-opening-banner.js';
import { SANS, SERIF, centred, veil } from './draw-screen-parts.js';

export function drawTitleScreen(context) {
  veil(context, 0.62);
  centred(context, 'Blackout Express', 300, `bold 84px ${SERIF}`, '#f0cf7a');
  centred(context, HOOK_LINE, 360, `bold 30px ${SERIF}`, '#ffe2a0');
  centred(context, 'Rob a night train. Move when the tunnels put the lamps out.', 420, `22px ${SERIF}`, '#c9cfe6');
  centred(context, 'WASD move · SHIFT run · C crouch · CLICK throw a coin', 490, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'E ladder to the roof · F snuff a lamp · L lock a door · G rope · B fog signal', 524, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'Second and First Class · RIGHT-CLICK or Q a sleeping dart · H chloroform from behind, or drag a sleeper', 618, `bold 18px ${SANS}`, '#b8c8ff');
  centred(context, 'TAB plan view, every round timed · Z wide view · T the Timetable · P pause · M music · K sound', 558, `bold 20px ${SANS}`, '#ffd678');
  centred(context, 'Six trains a night · choose your train at every junction', 588, `20px ${SANS}`, '#c9cfe6');
  centred(context, 'PRESS ENTER OR CLICK TO BOARD', 672, `bold 28px ${SANS}`, '#7dffb4');
}

export function drawPausedScreen(context) {
  veil(context, 0.6);
  centred(context, 'Paused', 360, `bold 64px ${SERIF}`, '#f0cf7a');
  centred(context, 'P to carry on · R to restart this train · T the Timetable · M music · K sound', 420, `bold 22px ${SANS}`, '#e8dfc4');
}
