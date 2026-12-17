// The bottom bar: the detection meter under its title, with its cause and cure in words, the alert
// level, and the tools in hand.
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { ALERT, LAYOUT, VIEW } from './tuning-numbers.js';
import { describeAlert } from './train-alert-level.js';
import { contextHint } from './context-hints.js';
import { drawCoinIcon, drawFogSignalIcon, drawKeyIcon, drawRopeIcon, drawSnufferIcon } from './draw-tool-icons.js';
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

  // Alert pips and tools, at the right.
  context.textAlign = 'right';
  write(context, `ALERT · ${describeAlert(world.alert)}`, VIEW.width - 20, hudTop + 30, `bold 18px ${SANS}`, world.alert > 0 ? '#ff7a50' : '#8f9ac0');
  for (let index = 0; index < ALERT.max; index += 1) {
    disc(context, index < world.alert ? '#ff4a3a' : '#2c3354', VIEW.width - 30 - index * 22, hudTop + 54, 8);
  }
  let x = 908;
  context.textAlign = 'left';
  context.font = `bold 22px ${SANS}`;
  const count = (value, dx) => {
    context.fillStyle = '#f4ecd8';
    context.fillText(`${value}`, x + dx, hudTop + 52);
  };
  drawCoinIcon(context, x, hudTop + 44, world.tools.coins === 0);
  count(world.tools.coins, 14);
  x += 46;
  if (world.tools.snuffer) {
    drawSnufferIcon(context, x, hudTop + 44);
    x += 36;
  }
  if (world.level.tools.keys > 0) {
    drawKeyIcon(context, x, hudTop + 44);
    count(world.tools.keys, 20);
    x += 50;
  }
  if (world.level.tools.ropes > 0) {
    drawRopeIcon(context, x + 8, hudTop + 44);
    count(world.tools.ropes, 20);
    x += 50;
  }
  if (world.level.tools.fogSignals > 0) {
    drawFogSignalIcon(context, x + 8, hudTop + 44);
    count(world.tools.fogSignals, 20);
  }
}
