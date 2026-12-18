// The difficulty ladder in the railway's classes: Third (hide and walk), Second (darts, chloroform,
// more guards), First (longer trains, armed inspectors). Totals are counted from level-layouts.
import { LEVELS } from './level-layouts.js';

export const CLASSES = {
  third: { name: 'Third Class', ticket: '3RD CLASS', colour: '#e0946a', line: 'Hide and walk' },
  second: { name: 'Second Class', ticket: '2ND CLASS', colour: '#a8c8ff', line: 'Darts and chloroform' },
  first: { name: 'First Class', ticket: '1ST CLASS', colour: '#f0cf7a', line: 'Revolvers' },
};

export const CLASS_ORDER = ['third', 'second', 'first'];

export function classOf(level) {
  return CLASSES[level.ticket];
}

/** Each class with its trains (numbers from 1), guards, darts and doses, counted from the level data. */
export function countClassTotals() {
  return CLASS_ORDER.map((key) => {
    const trains = LEVELS.map((level, index) => ({ level, number: index + 1 })).filter(({ level }) => level.ticket === key);
    const sum = (pick) => trains.reduce((total, { level }) => total + pick(level), 0);
    return {
      key,
      ...CLASSES[key],
      numbers: trains.map(({ number }) => number),
      guards: sum((level) => level.guards.length),
      darts: sum((level) => level.tools.darts ?? 0),
      doses: sum((level) => level.tools.chloroform ?? 0),
      armed: sum((level) => level.guards.filter((guard) => guard.armed).length),
    };
  });
}
