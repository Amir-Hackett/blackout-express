// The difficulty ladder, in the railway's own classes. Third Class, the first trains: hide and walk.
// Second Class, the middle trains: sleeping darts, the chloroform and more guards. First Class, the
// last trains: the Inspector's men carry revolvers (armed-inspectors). Each train names its class
// in level-layouts; the totals here are counted from that data, so the Timetable never claims more.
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
