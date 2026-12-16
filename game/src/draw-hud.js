// The bar along the bottom: the detection meter with its cause and its cure in plain words, the
// train's alert, and the tools in hand. Above the train: the hook line and the line's real totals
// as each level opens, the level's tips, and short messages. Text is large or it is not drawn.
import { ALERT, LAYOUT, VIEW } from './tuning-numbers.js';
import { readDetectionMeter } from './detection-meter.js';
import { countLineTotals } from './level-layouts.js';
import { describeAlert } from './train-alert-level.js';
import { ladderWithinReach } from './roof-climbing.js';
import { lampWithinReach } from './lamp-snuffer.js';
import { doorWithinReach } from './latch-key-doors.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
export const HOOK_LINE = 'EVERY TUNNEL PUTS THEIR LIGHTS OUT';
const BANNER_SECONDS = 17;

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
  context.fillStyle = colour;
  context.beginPath();
  context.arc(x, y, 3 + 4 * open, 0, Math.PI * 2);
  context.fill();
}

function drawCoinIcon(context, x, y) {
  context.fillStyle = '#ffd866';
  context.beginPath();
  context.arc(x, y, 10, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#8a6418';
  context.lineWidth = 2;
  context.stroke();
}

function drawSnufferIcon(context, x, y) {
  context.strokeStyle = '#d8c8a0';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x - 12, y + 10);
  context.lineTo(x + 4, y - 4);
  context.stroke();
  context.fillStyle = '#d8c8a0';
  context.beginPath();
  context.moveTo(x + 2, y - 2);
  context.lineTo(x + 12, y - 12);
  context.lineTo(x + 14, y + 2);
  context.closePath();
  context.fill();
}

function drawKeyIcon(context, x, y) {
  context.strokeStyle = '#e0b860';
  context.lineWidth = 3;
  context.beginPath();
  context.arc(x - 6, y, 6, 0, Math.PI * 2);
  context.moveTo(x, y);
  context.lineTo(x + 14, y);
  context.lineTo(x + 14, y + 6);
  context.moveTo(x + 9, y);
  context.lineTo(x + 9, y + 5);
  context.stroke();
}

export function drawBottomBar(context, world) {
  const { hudTop } = LAYOUT;
  const g = context.createLinearGradient(0, hudTop, 0, VIEW.height);
  g.addColorStop(0, '#141a33');
  g.addColorStop(1, '#0b1024');
  context.fillStyle = g;
  context.fillRect(0, hudTop, VIEW.width, VIEW.height - hudTop);
  context.fillStyle = '#c9a25a';
  context.fillRect(0, hudTop, VIEW.width, 2);

  const meter = readDetectionMeter(world);
  const colour = meterColour(meter.state);
  drawEye(context, 40, hudTop + 38, Math.min(1, meter.value * 1.3), meter.value > 0.02 ? colour : '#7d86a6');
  const barX = 72;
  const barW = 300;
  context.fillStyle = '#262c48';
  context.fillRect(barX, hudTop + 24, barW, 28);
  context.fillStyle = colour;
  context.fillRect(barX, hudTop + 24, barW * meter.value, 28);
  for (const mark of [0.3, 0.62]) {
    context.fillStyle = '#0b1024';
    context.fillRect(barX + barW * mark - 1, hudTop + 24, 2, 28);
  }
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(barX, hudTop + 24, barW, 28);

  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  if (meter.value > 0.02 || meter.guard) {
    context.font = `bold 20px ${SANS}`;
    context.fillStyle = colour;
    context.fillText(meter.cause, 392, hudTop + 34);
    context.font = `18px ${SANS}`;
    context.fillStyle = '#c9cfe6';
    context.fillText(meter.remedy, 392, hudTop + 62);
  } else {
    context.font = `bold 20px ${SANS}`;
    context.fillStyle = '#8f9ac0';
    context.fillText(world.thief.onRoof ? 'ON THE ROOF · UNSEEN' : world.thief.crouching ? 'HIDDEN · CROUCHING' : 'UNSEEN', 392, hudTop + 34);
    context.font = `18px ${SANS}`;
    context.fillStyle = '#8f9ac0';
    context.fillText(contextHint(world), 392, hudTop + 62);
  }

  // Alert pips and tools, at the right.
  context.textAlign = 'right';
  context.font = `bold 18px ${SANS}`;
  context.fillStyle = world.alert > 0 ? '#ff7a50' : '#8f9ac0';
  context.fillText(`ALERT · ${describeAlert(world.alert)}`, VIEW.width - 20, hudTop + 30);
  for (let index = 0; index < ALERT.max; index += 1) {
    context.fillStyle = index < world.alert ? '#ff4a3a' : '#2c3354';
    context.beginPath();
    context.arc(VIEW.width - 30 - index * 22, hudTop + 54, 8, 0, Math.PI * 2);
    context.fill();
  }
  let x = 930;
  context.textAlign = 'left';
  context.font = `bold 22px ${SANS}`;
  drawCoinIcon(context, x, hudTop + 44);
  context.fillStyle = '#f4ecd8';
  context.fillText(`${world.tools.coins}`, x + 16, hudTop + 52);
  x += 54;
  if (world.tools.snuffer) {
    drawSnufferIcon(context, x, hudTop + 44);
    x += 40;
  }
  if (world.level.tools.keys > 0) {
    drawKeyIcon(context, x, hudTop + 44);
    context.fillStyle = '#f4ecd8';
    context.fillText(`${world.tools.keys}`, x + 22, hudTop + 52);
  }
}

/** What the key under the thief's hand would do right now. */
function contextHint(world) {
  if (ladderWithinReach(world)) return world.thief.onRoof ? 'E · CLIMB DOWN' : 'E · CLIMB TO THE ROOF';
  if (world.tools.snuffer && lampWithinReach(world)) return 'F · SNUFF THE LAMP';
  if (world.tools.keys > 0 && doorWithinReach(world)) return 'L · LOCK THE GANGWAY DOOR';
  if (!world.thief.hasPrize) return 'FIND THE PRIZE';
  return 'REACH THE EXIT';
}

/** The hook line and the line's totals, over the scenery as a level opens. */
export function drawOpeningBanner(context, world) {
  const age = world.time;
  if (age > BANNER_SECONDS) return;
  const alpha = Math.min(1, (BANNER_SECONDS - age) / 1.5, 0.2 + age * 2);
  const totals = countLineTotals();
  context.save();
  context.globalAlpha = Math.max(0, alpha);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.font = `bold 40px ${SERIF}`;
  context.fillStyle = 'rgba(5,8,20,0.75)';
  context.fillText(HOOK_LINE, VIEW.width / 2 + 2, 150);
  context.fillStyle = '#ffe2a0';
  context.fillText(HOOK_LINE, VIEW.width / 2, 148);
  context.font = `bold 20px ${SANS}`;
  const strip = `${totals.levels} TRAINS · ${totals.guardKinds} KINDS OF GUARD · ${totals.tools} TOOLS · ${totals.tunnels} TUNNELS`;
  const w = context.measureText(strip).width + 36;
  context.fillStyle = 'rgba(5,8,20,0.7)';
  context.fillRect(VIEW.width / 2 - w / 2, 166, w, 32);
  context.fillStyle = '#c9cfe6';
  context.fillText(strip, VIEW.width / 2, 189);
  context.restore();
}

/** The level's tips in turn, and any message, in the lower scenery band. */
export function drawTipsAndMessages(context, world) {
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  if (world.messageTime > 0) {
    context.font = `bold 26px ${SANS}`;
    const w = context.measureText(world.message).width + 40;
    context.fillStyle = 'rgba(40,8,8,0.8)';
    context.fillRect(VIEW.width / 2 - w / 2, 560, w, 40);
    context.fillStyle = '#ffd7a0';
    context.fillText(world.message, VIEW.width / 2, 589);
    return;
  }
  const tips = world.level.tips;
  if (!tips || world.time < 2) return;
  const tip = tips[Math.floor((world.time - 2) / 8) % tips.length];
  context.font = `bold 19px ${SANS}`;
  const w = context.measureText(tip).width + 32;
  context.fillStyle = 'rgba(8,12,30,0.72)';
  context.fillRect(VIEW.width / 2 - w / 2, 676, w, 32);
  context.fillStyle = '#e8dfc4';
  context.fillText(tip, VIEW.width / 2, 699);
}

/** The big lit EXIT sign beside the exit platform, and a PRIZE tag over the prize. */
export function drawExitAndPrizeLabels(context, world) {
  const zone = world.train.exitZone;
  const front = world.level.exit.side === 'front';
  const cx = zone.x + zone.w / 2;
  const y = front ? zone.y - 26 : zone.y - 34;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  const glow = 0.7 + 0.3 * Math.sin(world.time * 3);
  context.font = `bold 34px ${SANS}`;
  context.fillStyle = 'rgba(0,30,10,0.75)';
  const w = 104;
  const sx = Math.min(VIEW.width - w / 2 - 4, Math.max(w / 2 + 4, cx));
  context.fillRect(sx - w / 2, y - 34, w, 44);
  context.shadowColor = '#4dff9a';
  context.shadowBlur = 16 * glow;
  context.fillStyle = '#7dffb4';
  context.fillText('EXIT', sx, y);
  context.shadowBlur = 0;
  context.strokeStyle = '#7dffb4';
  context.lineWidth = 2;
  context.strokeRect(sx - w / 2, y - 34, w, 44);
  if (!world.prize.taken) {
    context.font = `bold 18px ${SANS}`;
    context.fillStyle = 'rgba(5,15,25,0.7)';
    context.fillRect(world.prize.x - 34, world.prize.y - 46, 68, 24);
    context.fillStyle = '#9feaff';
    context.fillText('PRIZE', world.prize.x, world.prize.y - 28);
  }
}
