// Parts shared by the screens around play: the veil over the train, centred lines, big stat tiles and
// the grade colours.
import { VIEW } from './tuning-numbers.js';
import { box, write } from './paint-helpers.js';

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Helvetica Neue", Arial, sans-serif';
export const GRADE_COLOURS = { S: '#7fe3ff', A: '#7dffb4', B: '#ffd060', C: '#ff9a70' };

export function veil(context, alpha) {
  box(context, `rgba(5,8,22,${alpha})`, 0, 0, VIEW.width, VIEW.height);
}

export function centred(context, text, y, font, colour) {
  context.font = font;
  context.fillStyle = colour;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillText(text, VIEW.width / 2, y);
}

export function statTile(context, x, y, w, h, label, value, colour = '#f4ecd8') {
  box(context, 'rgba(20,26,51,0.92)', x, y, w, h);
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(x, y, w, h);
  context.textAlign = 'center';
  // Heavy figures, so a tile still reads when the screen is seen small.
  write(context, label, x + w / 2, y + 32, `bold 21px ${SANS}`, '#c9cfe6');
  write(context, value, x + w / 2, y + h - 20, `bold ${h >= 140 ? 62 : 50}px ${SERIF}`, colour);
}
