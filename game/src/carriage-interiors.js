// The furniture of each kind of carriage, laid out from the carriage's left edge. Every piece is a
// rectangle that blocks both movement and sight (cover), a partition (part of the carriage's walls),
// a berth curtain (blocks sight, not movement) or a ceiling lamp. One function per carriage make.
import { LAYOUT } from './tuning-numbers.js';

const TOP = LAYOUT.trainTop + LAYOUT.wall;
const BOTTOM = LAYOUT.trainBottom - LAYOUT.wall;

function piece(x, y, w, h, kind) {
  return { x, y, w, h, kind };
}

/**
 * A sleeping car: three berth compartments either side of a central aisle. `closed` lists which
 * of the six curtains are drawn (top row left to right, then bottom row).
 */
export function sleeperCarInterior(x0, length, closed = [true, false, true, false, true, true]) {
  const inner = x0 + LAYOUT.wall;
  const span = length - LAYOUT.wall * 2;
  const third = span / 3;
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  const rows = [
    { wallY: 340, bedY: TOP + 6, partTop: TOP, partBottom: 348 },
    { wallY: 428, bedY: BOTTOM - 40, partTop: 428, partBottom: BOTTOM },
  ];
  rows.forEach((row, side) => {
    for (let index = 0; index < 3; index += 1) {
      const left = inner + index * third + (index === 0 ? 0 : 4);
      const right = inner + (index + 1) * third - (index === 2 ? 0 : 4);
      const doorLeft = (left + right) / 2 - 24;
      const doorRight = doorLeft + 48;
      parts.partitions.push(piece(left, row.wallY, doorLeft - left, 8, 'partition'));
      parts.partitions.push(piece(doorRight, row.wallY, right - doorRight, 8, 'partition'));
      if (index < 2) parts.partitions.push(piece(right, row.partTop, 8, row.partBottom - row.partTop, 'partition'));
      parts.cover.push(piece(left + 6, row.bedY, right - left - 12, 34, 'berth'));
      parts.curtains.push({ x: doorLeft, y: row.wallY - 1, w: 48, h: 10, closed: closed[side * 3 + index] });
    }
  });
  parts.lamps.push({ x: inner + third * 0.9, y: LAYOUT.aisleY }, { x: inner + third * 2.25, y: LAYOUT.aisleY });
  return parts;
}

/** A dining car: tables with a bench either side, three along each wall, and a wide aisle between. */
export function diningCarInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  for (const groupX of [34, 152, 270]) {
    for (const [y, h] of [[TOP + 4, 80], [BOTTOM - 84, 80]]) {
      parts.cover.push(piece(x0 + groupX, y, 12, h, 'bench'));
      parts.cover.push(piece(x0 + groupX + 16, y + 6, 40, h - 12, 'table'));
      parts.cover.push(piece(x0 + groupX + 60, y, 12, h, 'bench'));
    }
  }
  parts.lamps.push({ x: x0 + 110, y: LAYOUT.aisleY }, { x: x0 + 262, y: LAYOUT.aisleY });
  return parts;
}

/** A galley: counters and a range along the top wall, crates of bottles along the bottom. */
export function galleyCarInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 20, TOP, 150, 40, 'counter'));
  parts.cover.push(piece(x0 + 210, TOP, 60, 52, 'range'));
  parts.cover.push(piece(x0 + 300, TOP, 54, 40, 'counter'));
  parts.cover.push(piece(x0 + 40, BOTTOM - 44, 46, 44, 'crate'));
  parts.cover.push(piece(x0 + 140, BOTTOM - 70, 40, 40, 'crate'));
  parts.cover.push(piece(x0 + 250, BOTTOM - 50, 80, 50, 'counter'));
  parts.cover.push(piece(x0 + 110, 300, 64, 40, 'counter'));
  parts.lamps.push({ x: x0 + 92, y: LAYOUT.aisleY }, { x: x0 + 282, y: LAYOUT.aisleY });
  return parts;
}

/** A mail van: sorting racks along the top wall and heaps of mail sacks across the floor. */
export function mailVanInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 22, TOP, 132, 24, 'rack'));
  parts.cover.push(piece(x0 + 214, TOP, 134, 24, 'rack'));
  parts.cover.push(piece(x0 + 44, 300, 50, 44, 'sacks'));
  parts.cover.push(piece(x0 + 232, 296, 56, 40, 'sacks'));
  parts.cover.push(piece(x0 + 150, 432, 60, 48, 'sacks'));
  parts.cover.push(piece(x0 + 30, BOTTOM - 46, 70, 46, 'sacks'));
  parts.cover.push(piece(x0 + 290, BOTTOM - 60, 50, 60, 'sacks'));
  parts.lamps.push({ x: x0 + 120, y: LAYOUT.aisleY }, { x: x0 + 272, y: LAYOUT.aisleY });
  return parts;
}

/** A guard's van: trunks and cases stacked in the corners, a stove, a strongbox under a lamp. */
export function baggageVanInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 24, TOP, 70, 56, 'luggage'));
  parts.cover.push(piece(x0 + 150, TOP + 20, 44, 60, 'luggage'));
  parts.cover.push(piece(x0 + 270, TOP, 84, 44, 'luggage'));
  parts.cover.push(piece(x0 + 70, BOTTOM - 64, 60, 64, 'luggage'));
  parts.cover.push(piece(x0 + 210, BOTTOM - 48, 90, 48, 'luggage'));
  parts.cover.push(piece(x0 + 200, 330, 34, 34, 'stove'));
  parts.lamps.push({ x: x0 + 110, y: LAYOUT.aisleY }, { x: x0 + 290, y: LAYOUT.aisleY });
  return parts;
}

/** A lounge: pairs of armchairs and a bar along the top wall. */
export function loungeCarInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 60, TOP, 210, 30, 'bar'));
  for (const [rx, y] of [[30, 300], [70, 300], [210, 452], [250, 452], [120, 460], [300, 300]]) {
    parts.cover.push(piece(x0 + rx, y, 30, 30, 'armchair'));
  }
  parts.cover.push(piece(x0 + 160, 300, 44, 34, 'table'));
  parts.lamps.push({ x: x0 + 100, y: LAYOUT.aisleY }, { x: x0 + 272, y: LAYOUT.aisleY });
  return parts;
}

/** The observation car: armchairs turned to the great rear windows, a palm in a tub. */
export function observationCarInterior(x0) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  for (const [rx, y] of [[60, 270], [60, 476], [130, 300], [130, 446], [230, 262], [230, 486]]) {
    parts.cover.push(piece(x0 + rx, y, 30, 30, 'armchair'));
  }
  parts.cover.push(piece(x0 + 300, 300, 40, 40, 'palm'));
  parts.cover.push(piece(x0 + 300, 440, 40, 40, 'palm'));
  parts.lamps.push({ x: x0 + 96, y: LAYOUT.aisleY }, { x: x0 + 262, y: LAYOUT.aisleY });
  return parts;
}

/** The tender: one great coal heap with a walkway either side and water hatches at the ends. */
export function tenderInterior(x0, length) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 40, 300, length - 80, 176, 'coal'));
  parts.lamps.push({ x: x0 + 22, y: LAYOUT.aisleY }, { x: x0 + length - 22, y: LAYOUT.aisleY });
  return parts;
}

/** The engine: the cab at its rear (left), the long boiler ahead of it with running boards either side. */
export function engineInterior(x0, length) {
  const parts = { cover: [], partitions: [], curtains: [], lamps: [] };
  parts.cover.push(piece(x0 + 44, 330, 30, 116, 'firebox'));
  parts.cover.push(piece(x0 + 110, 304, length - 124, 168, 'boiler'));
  parts.lamps.push({ x: x0 + 60, y: 280 }, { x: x0 + length - 40, y: 270 });
  return parts;
}

export const CARRIAGE_INTERIORS = {
  sleeper: sleeperCarInterior,
  dining: diningCarInterior,
  galley: galleyCarInterior,
  mail: mailVanInterior,
  baggage: baggageVanInterior,
  lounge: loungeCarInterior,
  observation: observationCarInterior,
  tender: tenderInterior,
  engine: engineInterior,
};

/** Carriage liveries: the paint outside and the floor inside, so each train reads differently. */
export const LIVERIES = {
  sleeper: { body: '#5a1f2b', trim: '#c9a25a', floor: '#3a2a33', floorLine: '#47343f' },
  dining: { body: '#1f4a3a', trim: '#d6b46a', floor: '#3b3226', floorLine: '#4a3e2f' },
  galley: { body: '#1f4a3a', trim: '#d6b46a', floor: '#3a3a38', floorLine: '#454543' },
  mail: { body: '#6e2f1c', trim: '#e0b060', floor: '#3c332a', floorLine: '#4a4034' },
  baggage: { body: '#4b2a1c', trim: '#b08a4a', floor: '#352d26', floorLine: '#42382f' },
  lounge: { body: '#1d2f55', trim: '#e3c27a', floor: '#2f2c3e', floorLine: '#3c384d' },
  observation: { body: '#1d2f55', trim: '#e3c27a', floor: '#2c3244', floorLine: '#384056' },
  tender: { body: '#1b1b1f', trim: '#b8913f', floor: '#2a2a2c', floorLine: '#333336' },
  engine: { body: '#141416', trim: '#c8a24a', floor: '#2b2826', floorLine: '#36322f' },
};
