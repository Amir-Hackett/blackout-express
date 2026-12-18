// The bottom bar: the detection meter under its title, with its cause and cure in words, and the
// controls. The alert and the tools sit in the top bar.
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { contextHint } from './context-hints.js';
import { box, disc, write } from './paint-helpers.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

function meterColour(state) {
  if (state === 'spotted') return '#ff4a3a';
  if (state === 'investigating') return '#ff9a30';
  if (state === 'noticed') return '#ffc850';
  return '#e8d9a0';
}

function drawEye(context, x, y, open, colour) {
  context.strokeStyle = colour;
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(x - 18, y);
  context.quadraticCurveTo(x, y - 14 * open - 2, x + 18, y);
  context.quadraticCurveTo(x, y + 14 * open + 2, x - 18, y);
  context.stroke();
  disc(context, colour, x, y, 3 + 4 * open);
}

export function drawBottomBar(context, world) {
  const { hudTop } = LAYOUT;
  const g = context.createLinearGradient(0, hudTop, 0, VIEW.height);
  g.addColorStop(0, '#141a33');
  g.addColorStop(1, '#0b1024');
  box(context, g, 0, hudTop, VIEW.width, VIEW.height - hudTop);
  box(context, '#c9a25a', 0, hudTop, VIEW.width, 2);

  const meter = readDetectionMeter(world);
  const colour = meterColour(meter.state);
  drawEye(context, 40, hudTop + 46, Math.min(1, meter.value * 1.3), meter.value > 0.02 ? colour : '#7d86a6');
  const barX = 72;
  const barW = 304;
  const barY = hudTop + 34;
  box(context, '#262c48', barX, barY, barW, 26);
  box(context, colour, barX, barY, barW * meter.value, 26);
  for (const mark of [0.3, 0.62]) {
    box(context, '#0b1024', barX + barW * mark - 1, barY, 2, 26);
  }
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(barX, barY, barW, 26);

  // The meter's title says what it is for: it fills while seen and drains once out of sight.
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  write(context, 'DETECTION YOU CAN RECOVER FROM', 16, hudTop + 25, `bold 18px ${SANS}`, '#e8c87a');
  // Both lines stop short of the tools: a long one is narrowed rather than run under the icons.
  const line = (text, y, font, fill) => {
    context.font = font;
    context.fillStyle = fill;
    context.fillText(text, 392, y, 500);
  };
  if (meter.value > 0.02 || meter.guard) {
    line(meter.cause, hudTop + 34, `bold 20px ${SANS}`, colour);
    line(meter.remedy, hudTop + 62, `18px ${SANS}`, '#c9cfe6');
  } else {
    line(world.thief.onRoof ? 'ON THE ROOF · UNSEEN' : world.thief.crouching ? 'HIDDEN · CROUCHING' : 'UNSEEN', hudTop + 34, `bold 20px ${SANS}`, '#8f9ac0');
    line(contextHint(world), hudTop + 62, `18px ${SANS}`, '#8f9ac0');
  }

  // The controls, at the right, for the player who has just sat down.
  context.textAlign = 'right';
  const toolkit = world.level.tools.darts > 0;
  write(context, toolkit ? 'WASD MOVE · C CROUCH · E CLIMB · TAB PLAN' : 'WASD MOVE · C CROUCH · E CLIMB', VIEW.width - 20, hudTop + 34, `bold 18px ${SANS}`, '#7d86a6', 330);
  write(context, toolkit ? 'CLICK COIN · RIGHT-CLICK DART · H CHLOROFORM' : 'TAB PLAN · Z WIDE · CLICK THROW', VIEW.width - 20, hudTop + 62, `bold 18px ${SANS}`, '#7d86a6', 330);
  context.textAlign = 'left';
}
