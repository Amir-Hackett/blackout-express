// The screens around play: the title, pause, caught (with why), a train's results, and the end of
// the night: big stat tiles, each train's grade on a map of the line, and the night's grade.
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { LEVELS } from './level-layouts.js';
import { formatClock } from './level-grades.js';
import { HOOK_LINE } from './draw-hud.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const GRADE_COLOURS = { S: '#7fe3ff', A: '#7dffb4', B: '#ffd060', C: '#ff9a70' };

function veil(context, alpha) {
  context.fillStyle = `rgba(5,8,22,${alpha})`;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
}

function centred(context, text, y, font, colour) {
  context.font = font;
  context.fillStyle = colour;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillText(text, VIEW.width / 2, y);
}

function statTile(context, x, y, w, h, label, value, colour = '#f4ecd8') {
  context.fillStyle = 'rgba(20,26,51,0.92)';
  context.fillRect(x, y, w, h);
  context.strokeStyle = '#c9a25a';
  context.lineWidth = 2;
  context.strokeRect(x, y, w, h);
  context.textAlign = 'center';
  context.font = `bold 20px ${SANS}`;
  context.fillStyle = '#c9cfe6';
  context.fillText(label, x + w / 2, y + 32);
  context.font = `bold 46px ${SERIF}`;
  context.fillStyle = colour;
  context.fillText(value, x + w / 2, y + h - 22);
}

export function drawTitleScreen(context) {
  veil(context, 0.62);
  centred(context, 'Blackout Express', 300, `bold 84px ${SERIF}`, '#f0cf7a');
  centred(context, HOOK_LINE, 360, `bold 30px ${SERIF}`, '#ffe2a0');
  centred(context, 'Rob a night train. Move when the tunnels put the lamps out.', 420, `22px ${SERIF}`, '#c9cfe6');
  centred(context, 'WASD move · SHIFT run · C crouch · CLICK throw a coin', 490, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'E ladder to the roof · F snuff a lamp · L lock a door · P pause · M mute', 524, `bold 20px ${SANS}`, '#e8dfc4');
  centred(context, 'PRESS ENTER OR CLICK TO BOARD', 610, `bold 28px ${SANS}`, '#7dffb4');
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
  context.fillStyle = g;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  context.fillStyle = 'rgba(10,4,8,0.8)';
  context.fillRect(VIEW.width / 2 - 360, 300, 720, 140);
  centred(context, world.reason, 362, `bold 40px ${SERIF}`, '#ffb0a0');
  centred(context, `Back aboard in ${Math.max(0, timer).toFixed(1)}s · R to go now`, 412, `bold 20px ${SANS}`, '#e8dfc4');
}

export function drawLevelDoneScreen(context, result, levelIndex) {
  veil(context, 0.7);
  centred(context, `${result.name}: ${result.unseen ? 'off the train unseen' : 'off the train'}`, 230, `bold 46px ${SERIF}`, '#f0cf7a');
  centred(context, `${result.prize} lifted at ${result.station}`, 276, `22px ${SERIF}`, '#c9cfe6');
  const tiles = [
    ['TIME', formatClock(result.seconds), result.seconds <= result.par ? '#7dffb4' : '#f4ecd8'],
    ['LOOT', `${result.loot}/${result.lootTotal}`, '#ffd866'],
    ['SPOTTED', `${result.spotted}`, result.spotted === 0 ? '#7dffb4' : '#ff9a70'],
    ['GRADE', result.grade, GRADE_COLOURS[result.grade]],
  ];
  tiles.forEach(([label, value, colour], index) => statTile(context, 190 + index * 230, 330, 210, 130, label, value, colour));
  centred(context, levelIndex + 1 < LEVELS.length ? 'ENTER · ON TO THE NEXT TRAIN' : 'ENTER · THE NIGHT\'S TAKE', 540, `bold 26px ${SANS}`, '#7dffb4');
}

/** The end of the night: totals as big tiles and the line's map with every train's grade. */
export function drawNightEndScreen(context, results, totals) {
  const g = context.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0b1024');
  g.addColorStop(1, '#1a1430');
  context.fillStyle = g;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars.
  for (let k = 0; k < 90; k += 1) {
    const x = (k * 137.5) % VIEW.width;
    const y = (k * 71.3) % 260;
    context.fillStyle = `rgba(255,250,230,${0.25 + ((k * 13) % 7) / 12})`;
    context.fillRect(x, y, 2, 2);
  }
  centred(context, 'The Night\'s Take', 92, `bold 60px ${SERIF}`, '#f0cf7a');
  centred(context, `Blackout Express · ${HOOK_LINE}`, 132, `20px ${SERIF}`, '#c9cfe6');
  const tiles = [
    ['PRIZES', `${totals.prizes}/${LEVELS.length}`, '#7fe3ff'],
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
  const gap = (right - left) / (LEVELS.length - 1);
  LEVELS.forEach((level, index) => {
    const x = left + index * gap;
    if (index < LEVELS.length - 1) {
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
    context.fillStyle = '#141a33';
    context.beginPath();
    context.arc(x, y, 34, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = result ? GRADE_COLOURS[result.grade] : '#4a5070';
    context.lineWidth = 4;
    context.stroke();
    context.textAlign = 'center';
    context.font = `bold 36px ${SERIF}`;
    context.fillStyle = result ? GRADE_COLOURS[result.grade] : '#4a5070';
    context.fillText(result ? result.grade : '·', x, y + 13);
    context.font = `bold 20px ${SANS}`;
    context.fillStyle = '#e8dfc4';
    context.fillText(level.name.replace('The ', '').toUpperCase(), x, y + 70);
    context.font = `18px ${SERIF}`;
    context.fillStyle = '#9aa3c0';
    context.fillText(level.station, x, y + 96);
    if (result) {
      context.font = `18px ${SANS}`;
      context.fillText(`${formatClock(result.seconds)} · ${result.loot}/${result.lootTotal} loot`, x, y + 120);
    }
  });
  context.textAlign = 'center';
  context.font = `bold 22px ${SANS}`;
  context.fillStyle = '#c9cfe6';
  context.fillText('NIGHT GRADE', VIEW.width / 2 - 80, 690);
  context.font = `bold 64px ${SERIF}`;
  context.fillStyle = GRADE_COLOURS[totals.grade];
  context.fillText(totals.grade, VIEW.width / 2 + 40, 710);
  centred(context, 'ENTER · RIDE THE LINE AGAIN', 770, `bold 22px ${SANS}`, '#7dffb4');
  void LAYOUT;
}
