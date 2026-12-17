// The end of the night: the totals as big stat tiles, each train's grade on a map of the line with
// the branch not taken, and the night's grade.
import { VIEW } from './tuning-numbers.js';
import { LEVELS, LINE_LEGS } from './level-layouts.js';
import { formatClock } from './level-grades.js';
import { HOOK_LINE } from './draw-opening-banner.js';
import { box, disc, write } from './paint-helpers.js';
import { GRADE_COLOURS, SANS, SERIF, centred, statTile } from './draw-screen-parts.js';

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
    // Every near miss that ended back on the guards' rounds: detection the thief recovered from.
    ['NEAR MISSES', `${totals.nearMisses}`, '#ffb347'],
  ];
  tiles.forEach(([label, value, colour], index) => statTile(context, 34 + index * 204, 162, 192, 146, label, value, colour));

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
}
