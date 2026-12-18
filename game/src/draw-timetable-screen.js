// The Timetable (T on the title or pause screen): the whole game at a glance. The three classes; the
// ten trains with their class, carriages, tunnels and guards; the six kinds of guard, each drawn and
// named with what he does; the seven tools; and the roof. Counted from the level data.
import { DART, GUARD_KINDS, KNOCKOUT, VIEW } from './tuning-numbers.js';
import { LEVELS, countLineTotals } from './level-layouts.js';
import { CLASS_ORDER, classOf, countClassTotals } from './difficulty-classes.js';
import { LIVERIES } from './carriage-interiors.js';
import { drawPersonGuard } from './draw-guard-silhouettes.js';
import { drawHoundFromAbove } from './draw-hound.js';
import { drawCoinIcon, drawDartIcon, drawFogSignalIcon, drawHandkerchiefIcon, drawKeyIcon, drawRopeIcon, drawSnufferIcon } from './draw-tool-icons.js';
import { box, write } from './paint-helpers.js';
import { SANS, SERIF } from './draw-screen-parts.js';

const GUARD_LINES = {
  conductor: 'Walks a set round · strikes a match in the dark',
  porter: 'Slow and steady · no match, blind in a tunnel',
  lamplighter: 'Relights every lamp you snuff · quick match',
  hound: 'No eyes to dodge · follows your scent',
  inspector: 'Long cone, torch · in First Class he fires, never chases',
  brakeman: 'Sets his lantern down: a lit island in the dark',
};
const TOOLS = [
  [drawCoinIcon, 'COIN', 'Throw it: every guard in earshot goes to look'],
  [drawSnufferIcon, 'SNUFFER', 'Put a lamp out until it is relit'],
  [drawKeyIcon, 'LATCH KEY', 'Lock a gangway: his round turns back'],
  [drawRopeIcon, 'ROPE', 'Up to the roof away from a ladder'],
  [drawFogSignalIcon, 'FOG SIGNAL', 'A bang that empties the carriage'],
  [drawDartIcon, 'SLEEPING DART', `Asleep ${DART.sleepSeconds}s · an alert guard fights it`],
  [drawHandkerchiefIcon, 'CHLOROFORM', `From behind, unseen · asleep ${KNOCKOUT.sleepSeconds}s`],
];

/** The ladder: each class with its trains and what it brings, its totals counted from the data. */
function drawClassLadder(context, y) {
  const classes = countClassTotals();
  const w = (VIEW.width - 80 - 2 * 16) / 3;
  classes.forEach((ticket, index) => {
    const x = 40 + index * (w + 16);
    box(context, 'rgba(255,255,255,0.05)', x, y, w, 56);
    box(context, ticket.colour, x, y, 5, 56);
    context.textAlign = 'left';
    write(context, `${ticket.name.toUpperCase()} · TRAINS ${ticket.numbers.join(' ')}`, x + 16, y + 24, `bold 21px ${SANS}`, ticket.colour, w - 24);
    const armed = ticket.armed > 0 ? `${ticket.armed} revolvers · ` : '';
    const tools = ticket.darts > 0 ? `${ticket.darts} darts · ${ticket.doses} chloroform · ` : `${ticket.line} · no darts · `;
    write(context, `${armed}${tools}${ticket.guards} guards`, x + 16, y + 47, `17px ${SANS}`, '#c9cfe6', w - 24);
  });
}

/** One train as a row: its number, name and class, carriages in livery, its tunnels and its guards. */
function drawTrainRow(context, level, index, x, y) {
  write(context, `${index + 1}`, x + 22, y + 26, `bold 26px ${SERIF}`, '#f0cf7a');
  context.textAlign = 'left';
  write(context, level.name.replace(/^The /, '').toUpperCase(), x + 50, y + 22, `bold 21px ${SANS}`, '#f4ecd8', 190);
  write(context, classOf(level).ticket, x + 50, y + 42, `bold 14px ${SANS}`, classOf(level).colour);
  let cx = x + 250;
  const length = level.cars.reduce((sum, car) => sum + (car.length ?? 370), 0);
  const fit = Math.min(46 / 370, (200 - 4 * level.cars.length) / length);
  for (const car of [...level.cars].reverse()) {
    const w = Math.round((car.length ?? 370) * fit);
    box(context, LIVERIES[car.type].body, cx, y + 8, w, 24);
    box(context, LIVERIES[car.type].trim, cx, y + 8, w, 3);
    box(context, '#ffd88a', cx + 6, y + 20, w - 12, 5);
    cx += w + 4;
  }
  cx = x + 462;
  for (let t = 0; t < level.tunnels.length; t += 1) {
    context.fillStyle = '#05060c';
    context.strokeStyle = '#8a86a0';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx, y + 32);
    context.lineTo(cx, y + 18);
    context.arc(cx + 8, y + 18, 8, Math.PI, 0);
    context.lineTo(cx + 16, y + 32);
    context.closePath();
    context.fill();
    context.stroke();
    cx += 20;
  }
  cx += 16;
  for (const guard of level.guards) {
    context.fillStyle = GUARD_KINDS[guard.kind].colour;
    context.beginPath();
    context.arc(cx, y + 20, 8, 0, Math.PI * 2);
    context.fill();
    // An armed man's dot wears a red ring.
    context.strokeStyle = guard.armed ? '#ff5a40' : '#ffe0a0';
    context.lineWidth = guard.armed ? 3 : 1.5;
    context.stroke();
    cx += 19;
  }
}

/** One kind of guard: drawn from above at twice size, named, with what he does. */
function drawGuardKind(context, kind, x, y) {
  const guard = { kind, x: x + 28, y: y + 26, facing: 0, state: 'patrol', moving: false, traits: GUARD_KINDS[kind], lantern: null };
  context.save();
  context.translate(guard.x, guard.y);
  context.scale(1.15, 1.15);
  context.translate(-guard.x, -guard.y);
  if (kind === 'hound') drawHoundFromAbove(context, guard, 0);
  else drawPersonGuard(context, guard, 0, false);
  context.restore();
  context.textAlign = 'left';
  write(context, GUARD_KINDS[kind].label.toUpperCase(), x + 66, y + 20, `bold 21px ${SANS}`, '#ffe0a0');
  write(context, GUARD_LINES[kind], x + 66, y + 41, `17px ${SANS}`, '#c9cfe6', 470);
}

export function drawTimetableScreen(context) {
  const g = context.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0d1430');
  g.addColorStop(1, '#070a18');
  box(context, g, 0, 0, VIEW.width, VIEW.height);
  const totals = countLineTotals();
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  write(context, 'The Timetable', VIEW.width / 2, 62, `bold 60px ${SERIF}`, '#f0cf7a');
  write(context, `${totals.levels} TRAINS · ${CLASS_ORDER.length} CLASSES · ${totals.guardKinds} KINDS OF GUARD · ${totals.tools} TOOLS · ${totals.tunnels} TUNNELS`, VIEW.width / 2, 102, `900 28px ${SANS}`, '#ffe2a0');
  box(context, '#c9a25a', 40, 114, VIEW.width - 80, 2);
  drawClassLadder(context, 124);

  // The ten trains, down the left.
  const top = 212;
  context.textAlign = 'left';
  write(context, 'TEN TRAINS · CLASS · CARRIAGES · TUNNELS · GUARDS', 30, 202, `bold 16px ${SANS}`, '#8f9ac0');
  LEVELS.forEach((level, index) => {
    if (index % 2 === 0) box(context, 'rgba(255,255,255,0.04)', 24, top + index * 54, 660, 52);
    box(context, classOf(level).colour, 24, top + index * 54 + 6, 3, 40);
    context.textAlign = 'center';
    drawTrainRow(context, level, index, 24, top + 2 + index * 54);
  });

  // The six kinds of guard, then the seven tools and the roof, down the right.
  context.textAlign = 'left';
  write(context, 'THE GUARDS', 716, 202, `bold 16px ${SANS}`, '#8f9ac0');
  Object.keys(GUARD_KINDS).forEach((kind, index) => drawGuardKind(context, kind, 712, 204 + index * 46));
  write(context, 'THE TOOLS', 716, 509, `bold 16px ${SANS}`, '#8f9ac0');
  TOOLS.forEach(([icon, name, line], index) => {
    const y = 526 + index * 30;
    icon(context, 740, y);
    context.textAlign = 'left';
    write(context, name, 770, y + 7, `bold 18px ${SANS}`, '#ffe0a0', 150);
    write(context, line, 926, y + 7, `16px ${SANS}`, '#c9cfe6', 330);
  });
  box(context, 'rgba(125,255,180,0.08)', 712, 742, 540, 32);
  write(context, 'THE ROOF · a second way through, deadly in a tunnel', 726, 765, `bold 18px ${SANS}`, '#7dffb4', 520);
  context.textAlign = 'center';
  write(context, 'ENTER TO BOARD · T TO GO BACK', 354, 788, `bold 18px ${SANS}`, '#7dffb4');
}
