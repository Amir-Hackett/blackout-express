// The top bar: where the run stands and what state the moment is in. Train N of 10 by name, the
// line ahead with its tunnels, the tools in hand with their counts, the take so far, the train's
// alert with the detection meter as a percentage, and the countdown to the next tunnel.
import { ALERT, LAYOUT, VIEW } from './tuning-numbers.js';
import { LEVELS } from './level-layouts.js';
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { describeAlert } from './train-alert-level.js';
import { drawTrackAheadStrip, drawTunnelCountdown } from './track-ahead-strip.js';
import { drawCoinIcon, drawDartIcon, drawFogSignalIcon, drawHandkerchiefIcon, drawKeyIcon, drawRopeIcon, drawSnufferIcon } from './draw-tool-icons.js';
import { box, disc, write } from './paint-helpers.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const ROW_ONE = 36;
const ROW_TWO = 72;

/** The colour of the moment: calm, noticed, searching or spotted. */
export function stateColour(value, alert) {
  if (value >= 0.62 || alert >= 2) return '#ff5a40';
  if (value >= 0.3) return '#ffa040';
  if (value > 0.02 || alert > 0) return '#ffd060';
  return '#8fe0b0';
}

/** The tools in hand, each with its count, from x; returns where the row ends. */
function drawToolsInHand(context, world, x, y) {
  const tools = world.tools;
  const level = world.level.tools;
  context.textAlign = 'left';
  context.font = `bold 22px ${SANS}`;
  const count = (value, at) => {
    context.fillStyle = value === 0 ? '#6a7090' : '#f4ecd8';
    context.fillText(`${value}`, at, y + 8);
  };
  drawCoinIcon(context, x + 10, y, tools.coins === 0);
  count(tools.coins, x + 24);
  x += 45;
  if (tools.snuffer) {
    drawSnufferIcon(context, x + 10, y);
    x += 32;
  }
  if (level.keys > 0) {
    drawKeyIcon(context, x + 8, y);
    count(tools.keys, x + 26);
    x += 46;
  }
  if (level.ropes > 0) {
    drawRopeIcon(context, x + 10, y);
    count(tools.ropes, x + 24);
    x += 45;
  }
  if (level.fogSignals > 0) {
    drawFogSignalIcon(context, x + 10, y);
    count(tools.fogSignals, x + 24);
    x += 45;
  }
  // The non-lethal toolkit of Second and First Class: sleeping darts and the chloroform handkerchief.
  if (level.darts > 0) {
    drawDartIcon(context, x + 10, y, tools.darts === 0);
    count(tools.darts, x + 24);
    x += 45;
  }
  if (level.chloroform > 0) {
    drawHandkerchiefIcon(context, x + 10, y, tools.chloroform === 0);
    count(tools.chloroform, x + 26);
    x += 45;
  }
  return x;
}

export function drawTopBar(context, world, levelNumber) {
  const { stripBottom } = LAYOUT;
  const g = context.createLinearGradient(0, 0, 0, stripBottom);
  g.addColorStop(0, '#0b1024');
  g.addColorStop(1, '#161d3a');
  box(context, g, 0, 0, VIEW.width, stripBottom);
  box(context, '#c9a25a', 0, stripBottom - 2, VIEW.width, 2);

  // Where the run stands: the game, and which train of how many.
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  write(context, 'Blackout Express', 16, ROW_ONE - 2, `bold 24px ${SERIF}`, '#f0cf7a');
  // The train's class as a ticket beside the name: 3RD, 2ND or 1ST CLASS.
  const ticket = world.ticket;
  const tx = 16 + context.measureText('Blackout Express').width + 8;
  context.font = `bold 12px ${SANS}`;
  const tw = Math.min(310 - tx, context.measureText(ticket.ticket).width + 10);
  box(context, ticket.colour, tx, ROW_ONE - 18, tw, 18);
  write(context, ticket.ticket, tx + 5, ROW_ONE - 5, `bold 12px ${SANS}`, '#0b1024', tw - 10);
  write(context, `TRAIN ${levelNumber} OF ${LEVELS.length} · ${world.level.name.toUpperCase()}`, 18, ROW_TWO, `bold 19px ${SANS}`, '#c9cfe6', 280);

  // The line ahead, and under it the tools in hand and the take so far.
  drawTrackAheadStrip(context, world, { left: 318, right: 770, y: 30 });
  const end = drawToolsInHand(context, world, 318, ROW_TWO - 7);
  const loot = world.loot.length;
  const prize = world.prize.taken ? 'PRIZE ✓' : 'PRIZE ·';
  const takeX = Math.max(end + 8, 560);
  write(context, `${prize}  LOOT ${world.lootTaken}/${loot}`, takeX, ROW_TWO, `bold 19px ${SANS}`, world.prize.taken ? '#9feaff' : '#c9cfe6', Math.min(210, 776 - takeX));

  // The moment's state: the train's alert, and how full the detection meter is, as a number.
  const meter = readDetectionMeter(world);
  const colour = stateColour(meter.value, world.alert);
  const x = 790;
  write(context, `ALERT · ${describeAlert(world.alert)}`, x, ROW_ONE - 2, `bold 22px ${SANS}`, colour);
  for (let index = 0; index < ALERT.max; index += 1) {
    disc(context, index < world.alert ? '#ff4a3a' : '#2c3354', x + 196 + index * 18, ROW_ONE - 9, 6);
  }
  const seen = Math.round(meter.value * 100);
  write(context, seen > 0 ? `SEEN ${seen}%` : 'UNSEEN 0%', x, ROW_TWO, `bold 20px ${SANS}`, seen > 0 ? colour : '#8f9ac0');

  drawTunnelCountdown(context, world, VIEW.width - 18, ROW_ONE - 2, ROW_TWO);
}
