// A train's results as stat tiles, then the junction: one card per train on offer for the next leg.
import { VIEW } from './tuning-numbers.js';
import { LEVELS } from './level-layouts.js';
import { tipsFor } from './train-tips.js';
import { classOf } from './difficulty-classes.js';
import { formatClock } from './level-grades.js';
import { box, write } from './paint-helpers.js';
import { GRADE_COLOURS, SANS, SERIF, centred, statTile, veil } from './draw-screen-parts.js';

export function drawLevelDoneScreen(context, result, options, choice) {
  veil(context, 0.7);
  centred(context, `${result.name}: ${result.unseen ? 'off the train unseen' : 'off the train'}`, 150, `bold 46px ${SERIF}`, '#f0cf7a');
  centred(context, `${result.prize} lifted at ${result.station}`, 192, `22px ${SERIF}`, '#c9cfe6');
  const tiles = [
    ['TIME', formatClock(result.seconds), result.seconds <= result.par ? '#7dffb4' : '#f4ecd8'],
    ['LOOT', `${result.loot}/${result.lootTotal}`, '#ffd866'],
    ['SPOTTED', `${result.spotted}`, result.spotted === 0 ? '#7dffb4' : '#ff9a70'],
    ['NEAR MISSES', `${result.nearMisses}`, '#ffb347'],
    ['GRADE', result.grade, GRADE_COLOURS[result.grade]],
  ];
  tiles.forEach(([label, value, colour], index) => statTile(context, 85 + index * 226, 222, 206, 120, label, value, colour));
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
    // Its class first, in the class's colour: the ladder the night climbs.
    const ticket = classOf(level);
    write(context, ticket.ticket, x + 22, 502, `bold 18px ${SANS}`, ticket.colour);
    const after = x + 30 + context.measureText(ticket.ticket).width;
    write(context, `· ${level.station} · ${level.cars.length} carriages · ${level.tunnels.length} tunnels`, after, 502, `18px ${SANS}`, '#c9cfe6', x + width - 16 - after);
    write(context, `Guards: ${[...new Set(level.guards.map((g) => g.kind))].join(', ')}`, x + 22, 532, `18px ${SANS}`, '#c9cfe6');
    write(context, `Prize: ${level.prize.name}`, x + 22, 562, `18px ${SANS}`, '#9feaff');
    // The train's first tip, wrapped to the card's width (two lines at most).
    context.font = `bold 18px ${SANS}`;
    const lines = [''];
    for (const word of tipsFor(level)[0].split(' ')) {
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
