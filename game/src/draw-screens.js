// The screens around play: the title, pause, caught (with why), a train's results, and the end of
// the night: big stat tiles, each train's grade on a map of the line, and the night's grade.
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { LEVELS, LINE_LEGS } from './level-layouts.js';
import { formatClock } from './level-grades.js';
import { HOOK_LINE } from './draw-hud.js';
import { box, disc, write } from './paint-helpers.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const GRADE_COLOURS = { S: '#7fe3ff', A: '#7dffb4', B: '#ffd060', C: '#ff9a70' };

function veil(context, alpha) {
  box(context, `rgba(5,8,22,${alpha})`, 0, 0, VIEW.width, VIEW.height);
}

function centred(context, text, y, font, colour) {
  context.font = font;
  context.fillStyle = colour;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillText(text, VIEW.width / 2, y);
}

function statTile(context, x, y, w, h, label, value, colour = '#f4ecd8') {
  box(context, 'rgba(20,26,51,0.92)', x, y, w, h);
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(x, y, w, h);
  context.textAlign = 'center';
  write(context, label, x + w / 2, y + 32, `bold 20px ${SANS}`, '#c9cfe6');
  write(context, value, x + w / 2, y + h - 22, `bold 46px ${SERIF}`, colour);
}

export function drawTitleScreen(context) {
  veil(context, 0.62);
  centred(context, 'Blackout Express', 300, `bold 84px ${SERIF}`, '#f0cf7a');
  centred(context, HOOK_LINE, 360, `bold 30px ${SERIF}`, '#ffe2a0');
  centred(context, 'Rob a night train. Move when the tunnels put the lamps out.', 420, `22px ${SERIF}`, '#c9cfe6');
  centred(context, 'WASD move · SHIFT run · C crouch · CLICK throw a coin', 490, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'E ladder to the roof · F snuff a lamp · L lock a door · G rope · B fog signal', 524, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'Six trains a night · choose your train at every junction · P pause · M mute', 558, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'PRESS ENTER OR CLICK TO BOARD', 620, `bold 28px ${SANS}`, '#7dffb4');
}

export function drawPausedScreen(context) {
  veil(context, 0.6);
  centred(context, 'Paused', 360, `bold 64px ${SERIF}`, '#f0cf7a');
  centred(context, 'P to carry on · R to restart this train · M to mute', 420, `bold 22px ${SANS}`, '#e8dfc4');
}

export function drawCaughtScreen(context, world, timer) {
  const g = context.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 200, VIEW.width / 2, VIEW.height / 2, 760);
  g.addColorStop(0, 'rgba(60,0,0,0.25)');
  g.addColorStop(1, 'rgba(120,0,0,0.75)');
  box(context, g, 0, 0, VIEW.width, VIEW.height);
  box(context, 'rgba(10,4,8,0.8)', VIEW.width / 2 - 360, 300, 720, 140);
  centred(context, world.reason, 362, `bold 40px ${SERIF}`, '#ffb0a0');
  centred(context, `Back aboard in ${Math.max(0, timer).toFixed(1)}s · R to go now`, 412, `bold 20px ${SANS}`, '#e8dfc4');
}

export function drawLevelDoneScreen(context, result, options, choice) {
  veil(context, 0.7);
  centred(context, `${result.name}: ${result.unseen ? 'off the train unseen' : 'off the train'}`, 150, `bold 46px ${SERIF}`, '#f0cf7a');
  centred(context, `${result.prize} lifted at ${result.station}`, 192, `22px ${SERIF}`, '#c9cfe6');
  const tiles = [
    ['TIME', formatClock(result.seconds), result.seconds <= result.par ? '#7dffb4' : '#f4ecd8'],
    ['LOOT', `${result.loot}/${result.lootTotal}`, '#ffd866'],
    ['SPOTTED', `${result.spotted}`, result.spotted === 0 ? '#7dffb4' : '#ff9a70'],
    ['GRADE', result.grade, GRADE_COLOURS[result.grade]],
  ];
  tiles.forEach(([label, value, colour], index) => statTile(context, 190 + index * 230, 222, 210, 120, label, value, colour));
  if (!options) {
    centred(context, 'ENTER · THE NIGHT\'S TAKE', 540, `bold 26px ${SANS}`, '#7dffb4');
    return;
  }
  // The junction: one card per train on offer, the chosen one lit.
  centred(context, options.length > 1 ? 'THE JUNCTION · CHOOSE YOUR NEXT TRAIN' : 'THE LAST TRAIN OF THE NIGHT', 400, `bold 24px ${SANS}`, '#e8dfc4');
  const width = 420;
  const start = VIEW.width / 2 - (options.length * width + (options.length - 1) * 40) / 2;
  options.forEach((levelIndex, index) => {
    const level = LEVELS[levelIndex];
    const x = start + index * (width + 40);
    const on = index === Math.min(choice, options.length - 1);
    box(context, on ? 'rgba(40,52,30,0.92)' : 'rgba(14,18,36,0.85)', x, 424, width, 214);
    context.strokeStyle = on ? '#7dffb4' : '#4a5070';
    context.lineWidth = on ? 3 : 2;
    context.strokeRect(x, 424, width, 214);
    context.textAlign = 'left';
    write(context, level.name, x + 22, 470, `bold 32px ${SERIF}`, on ? '#f0cf7a' : '#c9cfe6');
    write(context, `${level.station} · ${level.cars.length} carriages · ${level.tunnels.length} tunnels`, x + 22, 502, `18px ${SANS}`, '#c9cfe6');
    write(context, `Guards: ${[...new Set(level.guards.map((g) => g.kind))].join(', ')}`, x + 22, 532, `18px ${SANS}`, '#c9cfe6');
    write(context, `Prize: ${level.prize.name}`, x + 22, 562, `18px ${SANS}`, '#9feaff');
    // The train's first tip, wrapped to the card's width (two lines at most).
    context.font = `bold 18px ${SANS}`;
    const lines = [''];
    for (const word of level.tips[0].split(' ')) {
      const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
      if (context.measureText(next).width > width - 44 && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    lines.slice(0, 2).forEach((line, row) => write(context, line, x + 22, 594 + row * 24, `bold 18px ${SANS}`, '#ffd866'));
  });
  context.textAlign = 'center';
  box(context, '#070a18', 0, 652, VIEW.width, 60);
  centred(context, options.length > 1 ? '← A · D →  CHOOSE  ·  ENTER · BOARD' : 'ENTER · BOARD THE BULLION SPECIAL', 690, `bold 24px ${SANS}`, '#7dffb4');
}

/** The end of the night: totals as big tiles and the line's map with every train's grade. */
export function drawNightEndScreen(context, results, totals) {
  const g = context.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0b1024');
  g.addColorStop(1, '#1a1430');
  box(context, g, 0, 0, VIEW.width, VIEW.height);
  // Stars.
  for (let k = 0; k < 90; k += 1) {
    const x = (k * 137.5) % VIEW.width;
    const y = (k * 71.3) % 260;
    box(context, `rgba(255,250,230,${0.25 + ((k * 13) % 7) / 12})`, x, y, 2, 2);
  }
  centred(context, 'The Night\'s Take', 92, `bold 60px ${SERIF}`, '#f0cf7a');
  centred(context, `Blackout Express · ${HOOK_LINE}`, 132, `20px ${SERIF}`, '#c9cfe6');
  const tiles = [
    ['PRIZES', `${totals.prizes}/${LINE_LEGS.length}`, '#7fe3ff'],
    ['LOOT', `${totals.loot}/${totals.lootTotal}`, '#ffd866'],
    ['TIME', formatClock(totals.seconds), '#f4ecd8'],
    ['SPOTTED', `${totals.spotted}`, totals.spotted === 0 ? '#7dffb4' : '#ff9a70'],
    ['UNSEEN', `${totals.unseen}/${results.length}`, '#7dffb4'],
  ];
  tiles.forEach(([label, value, colour], index) => statTile(context, 60 + index * 236, 168, 216, 130, label, value, colour));

  // The line's map: stations in order, the tunnels between, each train's grade.
  const y = 470;
  const left = 140;
  const right = 1140;
  context.strokeStyle = '#9aa3b5';
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(left - 60, y);
  context.lineTo(right + 60, y);
  context.stroke();
  context.strokeStyle = '#2a2f45';
  context.lineWidth = 2;
  for (let x = left - 60; x < right + 60; x += 14) {
    context.beginPath();
    context.moveTo(x, y - 8);
    context.lineTo(x, y + 8);
    context.stroke();
  }
  // One station per leg: the train ridden on the line, the one not taken on a faint branch above.
  const legs = LINE_LEGS.map((options, index) => {
    const ridden = results[index] ? LEVELS.findIndex((level) => level.name === results[index].name) : options[0];
    return { level: LEVELS[ridden], other: options.length > 1 ? LEVELS[options.find((o) => o !== ridden)] : null };
  });
  const gap = (right - left) / (legs.length - 1);
  legs.forEach(({ level, other }, index) => {
    const x = left + index * gap;
    if (other) {
      context.strokeStyle = 'rgba(154,163,181,0.35)';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(x - gap * 0.5, y);
      context.quadraticCurveTo(x - gap * 0.2, y - 74, x, y - 74);
      context.stroke();
      context.textAlign = 'center';
      write(context, `or ${other.name.replace('The ', '')}`, x, y - 84, `18px ${SERIF}`, 'rgba(201,207,230,0.55)');
    }
    if (index < legs.length - 1) {
      level.tunnels.forEach((tunnel, t) => {
        const tx = x + 40 + t * ((gap - 80) / level.tunnels.length);
        const tw = Math.max(16, tunnel.dark * 4);
        context.fillStyle = '#05060c';
        context.beginPath();
        context.moveTo(tx, y + 10);
        context.quadraticCurveTo(tx + tw / 2, y - 34, tx + tw, y + 10);
        context.closePath();
        context.fill();
      });
    }
    const result = results[index];
    disc(context, '#141a33', x, y, 34);
    context.strokeStyle = result ? GRADE_COLOURS[result.grade] : '#4a5070';
    context.lineWidth = 4;
    context.stroke();
    context.textAlign = 'center';
    write(context, result ? result.grade : '·', x, y + 13, `bold 36px ${SERIF}`, result ? GRADE_COLOURS[result.grade] : '#4a5070');
    write(context, level.name.replace('The ', '').toUpperCase(), x, y + 70, `bold 20px ${SANS}`, '#e8dfc4');
    write(context, level.station, x, y + 96, `18px ${SERIF}`, '#9aa3c0');
    if (result) {
      context.font = `18px ${SANS}`;
      context.fillText(`${formatClock(result.seconds)} · ${result.loot}/${result.lootTotal} loot`, x, y + 120);
    }
  });
  context.textAlign = 'center';
  write(context, 'NIGHT GRADE', VIEW.width / 2 - 80, 690, `bold 22px ${SANS}`, '#c9cfe6');
  write(context, totals.grade, VIEW.width / 2 + 40, 710, `bold 64px ${SERIF}`, GRADE_COLOURS[totals.grade]);
  centred(context, 'ENTER · RIDE THE LINE AGAIN', 770, `bold 22px ${SANS}`, '#7dffb4');
  void LAYOUT;
}
