// Turns a level's carriage list into solid shapes on screen: carriage walls with gangway openings,
// the bellows between carriages, the furniture, curtains, lamps, ladders, gangway doors and the
// exit platform. Everything that blocks is an axis-aligned rectangle {x, y, w, h}.
import { LAYOUT } from './tuning-numbers.js';
import { CARRIAGE_INTERIORS } from './carriage-interiors.js';

function rect(x, y, w, h, kind = 'wall') {
  return { x, y, w, h, kind };
}

/** Lay the carriages out from the front (right) backwards, each at its own length, and return their spans. */
export function layOutCarriages(level) {
  const front = level.frontX ?? LAYOUT.frontX;
  const cars = [];
  let right = front;
  for (const spec of level.cars) {
    const length = spec.length ?? LAYOUT.carLength;
    cars.push({ type: spec.type, x: right - length, length, spec });
    right -= length + LAYOUT.carGap;
  }
  return cars;
}

/** A point given per carriage ([car, rx, y]) as a screen point. A negative rx lies behind the carriage. */
export function carPoint(cars, car, rx, y) {
  return { x: cars[car].x + rx, y };
}

/** The end wall of a carriage at `x`, with an opening from `openTop` to `openBottom` (or none when null). */
function endWall(x, openTop, openBottom) {
  const { trainTop, trainBottom, wall } = LAYOUT;
  if (openTop === null) return [rect(x, trainTop, wall, trainBottom - trainTop)];
  return [rect(x, trainTop, wall, openTop - trainTop), rect(x, openBottom, wall, trainBottom - openBottom)];
}

export function buildTrain(level) {
  const { trainTop, trainBottom, wall, gangwayTop, gangwayBottom, carGap, platform } = LAYOUT;
  const cars = layOutCarriages(level);
  const walls = [];
  const cover = [];
  const curtains = [];
  const lamps = [];
  const ladders = [];
  const doors = [];
  const frontExit = level.exit.side === 'front';
  const exitOpen = frontExit ? [trainTop + wall + 4, 300] : [gangwayTop, gangwayBottom];

  cars.forEach((car, index) => {
    walls.push(rect(car.x, trainTop, car.length, wall, 'body'));
    walls.push(rect(car.x, trainBottom - wall, car.length, wall, 'body'));
    const isFront = index === 0;
    const isRear = index === cars.length - 1;
    const rightOpen = isFront ? (frontExit ? exitOpen : null) : [gangwayTop, gangwayBottom];
    const leftOpen = isRear ? (frontExit ? [gangwayTop, gangwayBottom] : exitOpen) : [gangwayTop, gangwayBottom];
    walls.push(...endWall(car.x + car.length - wall, rightOpen ? rightOpen[0] : null, rightOpen ? rightOpen[1] : null));
    walls.push(...endWall(car.x, leftOpen[0], leftOpen[1]));
    const parts = CARRIAGE_INTERIORS[car.type](car.x, car.length, car.spec.closed);
    walls.push(...parts.partitions);
    cover.push(...parts.cover);
    curtains.push(...parts.curtains);
    for (const lamp of parts.lamps) lamps.push({ ...lamp, snuffed: false, dark: false, poly: null });
    if (!isRear) {
      // The bellows between this carriage and the one behind: two side walls, a door and a ladder.
      const gapLeft = car.x - carGap;
      walls.push(rect(gapLeft, gangwayTop - 8, carGap, 8, 'bellows'));
      walls.push(rect(gapLeft, gangwayBottom, carGap, 8, 'bellows'));
      doors.push({ x: gapLeft + carGap / 2 - 4, y: gangwayTop, w: 8, h: gangwayBottom - gangwayTop, locked: false, kind: 'door' });
      ladders.push({ x: gapLeft + carGap / 2, y: (gangwayTop + gangwayBottom) / 2 });
    }
  });

  // The exit platform: the rear coupling behind the last carriage, or the buffer beam ahead of the engine.
  const rear = cars[cars.length - 1];
  const front = cars[0];
  const exitZone = frontExit
    ? rect(front.x + front.length, exitOpen[0], platform, exitOpen[1] - exitOpen[0], 'exit')
    : rect(rear.x - platform, exitOpen[0], platform, exitOpen[1] - exitOpen[0], 'exit');
  walls.push(rect(exitZone.x, exitZone.y - 8, exitZone.w, 8, 'rail'));
  walls.push(rect(exitZone.x, exitZone.y + exitZone.h, exitZone.w, 8, 'rail'));
  walls.push(rect(frontExit ? exitZone.x + exitZone.w : exitZone.x - 8, exitZone.y - 8, 8, exitZone.h + 16, 'rail'));
  // A rear platform for the last level's start, where the thief climbs aboard.
  let boarding = null;
  if (frontExit) {
    boarding = rect(rear.x - platform, gangwayTop, platform, gangwayBottom - gangwayTop, 'boarding');
    walls.push(rect(boarding.x, boarding.y - 8, boarding.w, 8, 'rail'));
    walls.push(rect(boarding.x, boarding.y + boarding.h, boarding.w, 8, 'rail'));
    walls.push(rect(boarding.x - 8, boarding.y - 8, 8, boarding.h + 16, 'rail'));
  }

  const roof = { x: rear.x + 4, y: trainTop + 6, w: front.x + front.length - rear.x - 8, h: trainBottom - trainTop - 12 };
  const span = { left: Math.min(rear.x - platform - 8, exitZone.x), right: Math.max(front.x + front.length, exitZone.x + exitZone.w) + 8 };
  return { cars, walls, cover, curtains, lamps, ladders, doors, exitZone, boarding, roof, span };
}
