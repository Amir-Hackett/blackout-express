// Builds one level's world: train, line and tunnels, guards, thief, prize, tools and grade
// bookkeeping. No drawing and no browser, so the same world runs in a page or a test.
import { LAYOUT, THIEF } from './tuning-numbers.js';
import { LEVELS } from './level-layouts.js';
import { buildTrain, carPoint } from './train-geometry.js';
import { createLine } from './tunnel-darkness.js';
import { createGuard } from './patrols-you-can-learn.js';
import { createThief } from './thief-movement.js';
import { createTeaTrolley } from './tea-trolley-push.js';
import { placePrizeAndLoot } from './prize-and-loot.js';
import { collectMovementBlockers, collectSightBlockers, hasLineOfSight } from './cover-blocks-sight.js';
import { buildWalkableGrid, findWalkingPath, markBlockedCells } from './guard-pathfinding-grid.js';
import { createRandom } from './seeded-random.js';
import { createCamera } from './camera-follow.js';
import { classOf } from './difficulty-classes.js';

export function createWorld(levelIndex, seed = 1) {
  const level = LEVELS[levelIndex];
  const train = buildTrain(level);
  const start = carPoint(train.cars, level.start[0], level.start[1], level.start[2]);
  const { prize, loot } = placePrizeAndLoot(level, train.cars);
  const world = {
    level,
    levelIndex,
    ticket: classOf(level),
    random: createRandom(seed),
    train,
    line: createLine(level, level.frontX ?? LAYOUT.frontX),
    thief: createThief(start.x, start.y),
    guards: level.guards.map((spec) => createGuard(spec, train.cars)),
    trolley: level.trolley ? createTeaTrolley(carPoint(train.cars, ...level.trolley).x, level.trolley[2]) : null,
    prize,
    loot,
    tools: { ropes: 0, fogSignals: 0, darts: 0, chloroform: 0, ...level.tools },
    coins: [],
    darts: [],
    dartsFired: 0,
    knockouts: 0,
    sleepersFound: 0,
    fogSignals: [],
    ropes: [],
    noises: [],
    ripples: [],
    scent: [],
    events: [],
    alert: 0,
    time: 0,
    timesSpotted: 0,
    lootTaken: 0,
    coinsThrown: 0,
    lampsSnuffed: 0,
    status: 'play',
    reason: '',
    message: '',
    messageTime: 0,
    exitNagged: false,
    planView: false,
    framing: 0,
    sightBlockers: [],
    moveBlockers: [],
    blockersMoved: false,
    blockersVersion: 0,
    grid: null,
  };
  world.thief.onRoof = level.start[3] === 'roof';
  collectSightBlockers(world);
  collectMovementBlockers(world);
  world.grid = buildWalkableGrid(train.span, world.moveBlockers);
  world.camera = createCamera(world);

  /** A guard's walking route to a point, around cover, never through a locked door. */
  world.findPath = (fx, fy, tx, ty) => findWalkingPath(world.grid, fx, fy, tx, ty, (ax, ay, bx, by) => walkIsClear(world, ax, ay, bx, by));
  world.say = (text, seconds) => {
    world.message = text;
    world.messageTime = seconds;
  };
  world.endRun = (status, reason) => {
    if (world.status !== 'play') return;
    world.status = status;
    world.reason = reason;
    world.events.push({ type: status });
  };
  world.catchThief = (guard, reason) => world.endRun('caught', reason);
  world.refreshBlockers = () => {
    collectSightBlockers(world);
    collectMovementBlockers(world);
    markBlockedCells(world.grid, world.moveBlockers);
    world.blockersVersion += 1;
    world.blockersMoved = false;
  };
  return world;
}

/** A guard-wide straight walk: clear along the centre line and both shoulders. */
function walkIsClear(world, ax, ay, bx, by) {
  const length = Math.hypot(bx - ax, by - ay);
  if (length < 1) return true;
  const nx = (-(by - ay) / length) * (THIEF.radius + 1);
  const ny = ((bx - ax) / length) * (THIEF.radius + 1);
  const blockers = world.moveBlockers;
  return hasLineOfSight(ax, ay, bx, by, blockers) && hasLineOfSight(ax + nx, ay + ny, bx + nx, by + ny, blockers) && hasLineOfSight(ax - nx, ay - ny, bx - nx, by - ny, blockers);
}
