// The bottom bar: the detection meter with its cause and cure in words, the alert, tools in hand.
// Above the train: the hook line and the line's real totals, tips and messages, all in large text.
import { ALERT, LAYOUT, VIEW } from './tuning-numbers.js';
import { readDetectionMeter } from './detection-meter.js';
import { countLineTotals } from './level-layouts.js';
import { describeAlert } from './train-alert-level.js';
import { ladderWithinReach, roofDangerSeconds, roofIsDeadlySoon } from './roof-climbing.js';
import { isDarkAt } from './tunnel-darkness.js';
import { CAMERA, worldToScreen } from './camera-follow.js';
import { lampWithinReach } from './lamp-snuffer.js';
import { doorWithinReach } from './latch-key-doors.js';
import { box, disc, write } from './paint-helpers.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
export const HOOK_LINE = 'EVERY TUNNEL PUTS THEIR LIGHTS OUT';
const BANNER_SECONDS = 14;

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

function drawCoinIcon(context, x, y) {
  disc(context, '#ffd866', x, y, 10);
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
  drawCoinIcon(context, x, hudTop + 44);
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

function drawRopeIcon(context, x, y) {
  context.strokeStyle = '#d8c090';
  context.lineWidth = 2.5;
  for (const r of [9, 5]) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.stroke();
  }
}

function drawFogSignalIcon(context, x, y) {
  disc(context, '#c8352a', x, y, 8);
  box(context, '#e8d8b0', x - 9, y - 2, 18, 4);
}

/** The one next move worth making here, and never one that would end the run. */
function contextHint(world) {
  const thief = world.thief;
  const ladder = ladderWithinReach(world);
  const roofSeconds = roofDangerSeconds(world);
  if (thief.onRoof) {
    if (ladder) return roofSeconds < 4 ? 'E · CLIMB DOWN NOW · TUNNEL COMING' : 'E · CLIMB DOWN';
    const rope = world.tools.ropes > 0;
    if (roofSeconds < 5) return `TUNNEL IN ${Math.ceil(roofSeconds)}s · ${rope ? 'G · ROPE DOWN HERE' : 'GET DOWN A LADDER'}`;
    return 'ROOF IS SAFE IN OPEN COUNTRY · DOWN BEFORE THE TUNNEL';
  }
  const dark = isDarkAt(thief.x, world.line);
  if (ladder) return roofIsDeadlySoon(world, ladder.x) ? (dark ? 'IN A TUNNEL THE ROOF IS DEADLY · STAY INSIDE' : 'TUNNEL COMING · THE ROOF IS NO PLACE NOW') : 'E · CLIMB TO THE ROOF';
  const lamp = world.tools.snuffer ? lampWithinReach(world) : null;
  if (lamp && lamp.lantern) return 'F · SNUFF HIS LANTERN';
  if (lamp) return dark ? 'F · SNUFF IT NOW · IT STAYS OUT AFTER THE TUNNEL' : 'F · SNUFF THE LAMP';
  if (world.tools.keys > 0 && doorWithinReach(world)) return 'L · LOCK THE GANGWAY DOOR';
  if (!world.thief.hasPrize) return 'FIND THE PRIZE';
  return 'REACH THE EXIT';
}

/** The hook line and the line's totals, over the scenery as a level opens. */
export function drawOpeningBanner(context, world, pinned = false) {
  const age = world.time;
  // The plan view carries the banner too: the hook and the line's totals head the whole train.
  const plan = world.camera.plan > 0.6;
  if (!pinned && !plan && (age > BANNER_SECONDS || world.levelIndex !== 0)) return;
  const alpha = pinned ? 1 : plan ? Math.min(1, (world.camera.plan - 0.6) / 0.3) : Math.min(1, (BANNER_SECONDS - age) / 1.5, 0.2 + age * 2);
  const totals = countLineTotals();
  context.save();
  context.globalAlpha = Math.max(0, alpha);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  write(context, HOOK_LINE, VIEW.width / 2 + 2, 130, `bold 40px ${SERIF}`, 'rgba(5,8,20,0.75)');
  context.fillStyle = '#ffe2a0';
  context.fillText(HOOK_LINE, VIEW.width / 2, 128);
  context.font = `bold 20px ${SANS}`;
  const strip = `${totals.levels} TRAINS · ${totals.guardKinds} KINDS OF GUARD · ${totals.tools} TOOLS · ${totals.tunnels} TUNNELS`;
  const w = context.measureText(strip).width + 36;
  box(context, 'rgba(5,8,20,0.7)', VIEW.width / 2 - w / 2, 142, w, 30);
  context.fillStyle = '#c9cfe6';
  context.fillText(strip, VIEW.width / 2, 164);
  context.restore();
}

/** The level's tips in turn, and any message, in the lower scenery band. */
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
    tipCard(context, world.planView ? 'PLAN VIEW · TAB TO GO BACK TO WREN' : 'THE WHOLE TRAIN · TAB SHOWS IT AGAIN');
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

/** The big lit EXIT sign beside the exit platform, and a PRIZE tag over the prize. */
/** Whether a label box on screen keeps clear of every person (by `clearance` px) and every lit cone. */
export function labelSpotClear(world, bx, by, bw, bh, clearance) {
  const camera = world.camera;
  for (const other of world.screenLabels ?? []) {
    if (bx < other.x + other.w + 4 && bx + bw + 4 > other.x && by < other.y + other.h + 4 && by + bh + 4 > other.y) return false;
  }
  for (const who of [world.thief, ...world.guards]) {
    const q = worldToScreen(camera, who.x, who.y);
    if (q.x > bx - clearance && q.x < bx + bw + clearance && q.y > by - clearance && q.y < by + bh + clearance) return false;
  }
  for (const guard of world.guards) {
    const cone = guard.cone;
    if (!cone || cone.length < 6) continue;
    const poly = [];
    for (let i = 0; i < cone.length; i += 2) poly.push(worldToScreen(camera, cone[i], cone[i + 1]));
    for (let sx = 0; sx <= 4; sx += 1) {
      for (let sy = 0; sy <= 2; sy += 1) {
        const px = bx + (bw * sx) / 4;
        const py = by + (bh * sy) / 2;
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
          const a = poly[i];
          const b = poly[j];
          if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) inside = !inside;
        }
        if (inside) return false;
      }
    }
  }
  return true;
}

export function drawExitAndPrizeLabels(context, world) {
  const camera = world.camera;
  world.screenLabels = [];
  const zone = world.train.exitZone;
  const at = worldToScreen(camera, zone.x + zone.w / 2, zone.y);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  const glow = 0.7 + 0.3 * Math.sin(world.time * 3);
  // Off screen, the sign waits at the screen's edge with an arrow toward the exit.
  const offLeft = at.x < 70;
  const offRight = at.x > VIEW.width - 70;
  const label = offLeft ? '‹ EXIT' : offRight ? 'EXIT ›' : 'EXIT';
  context.font = `bold 34px ${SANS}`;
  const w = context.measureText(label).width + 28;
  const sx = Math.min(VIEW.width - w / 2 - 6, Math.max(w / 2 + 6, at.x));
  let y = Math.max(CAMERA.screenTop + 52, at.y - 14);
  // Waiting at the screen's edge, the sign slides up or down the edge to keep clear of people and cones.
  if (offLeft || offRight) {
    const free = [0, -120, 120, -220, 220]
      .map((dy) => Math.min(CAMERA.screenBottom - 16, Math.max(CAMERA.screenTop + 52, y + dy)))
      .find((cy) => labelSpotClear(world, sx - w / 2, cy - 34, w, 44, 24));
    if (free !== undefined) y = free;
  }
  // Kept for the plan view's labels, which keep clear of the sign.
  world.screenLabels.push({ x: sx - w / 2, y: y - 34, w, h: 44 });
  box(context, 'rgba(0,30,10,0.78)', sx - w / 2, y - 34, w, 44);
  context.shadowColor = '#4dff9a';
  context.shadowBlur = 16 * glow;
  context.fillStyle = '#7dffb4';
  context.fillText(label, sx, y);
  context.shadowBlur = 0;
  context.strokeStyle = '#7dffb4';
  context.lineWidth = 2;
  context.strokeRect(sx - w / 2, y - 34, w, 44);
  if (!world.prize.taken) {
    const p = worldToScreen(camera, world.prize.x, world.prize.y);
    if (p.x < -40 || p.x > VIEW.width + 40) return;
    // The label goes above, below, right or left of the prize, whichever first keeps clear of Wren,
    // every guard and every cone; with no side free it fades rather than cover anyone.
    const spots = [[p.x - 34, p.y - 58], [p.x - 34, p.y + 34], [p.x + 30, p.y - 12], [p.x - 98, p.y - 12]];
    const free = spots.find(([bx, by]) => labelSpotClear(world, bx, by, 68, 24, 40));
    const [bx, by] = free ?? spots[0];
    context.save();
    context.globalAlpha = free ? 1 : 0.25;
    context.font = `bold 18px ${SANS}`;
    world.screenLabels.push({ x: bx, y: by, w: 68, h: 24 });
    box(context, 'rgba(5,15,25,0.7)', bx, by, 68, 24);
    context.fillStyle = '#9feaff';
    context.fillText('PRIZE', bx + 34, by + 18);
    context.restore();
  }
}
