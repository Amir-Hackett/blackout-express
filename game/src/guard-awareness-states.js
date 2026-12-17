// Each guard's awareness of the thief (0 to 1) and what he does about it: patrol -> noticed ->
// investigating -> chasing (an alert step) -> searching -> back to his round. Being noticed is recoverable.
import { ALERT, AWARENESS, GUARD } from './tuning-numbers.js';
import { measureSightGain } from './cones-react-as-you-expect.js';
import { followPatrolRoute, nearestRoutePoint, walkGuardAlongPath, walkGuardToward } from './patrols-you-can-learn.js';
import { turnConeToward } from './vision-cones.js';
import { darkWalkingShare, senseTunnelDarkness } from './guards-in-the-dark.js';
import { followScentTrail, houndPicksUpTrail } from './hound-follows-scent.js';
import { findLampToRelight, relightLamp } from './lamp-snuffer.js';
import { raiseTrainAlert } from './train-alert-level.js';
import { lanternBurns, tendLantern } from './brakeman-lantern.js';

function enterState(guard, state) {
  guard.state = state;
  guard.stateTime = 0;
  guard.path = [];
}

function startReturning(world, guard) {
  enterState(guard, 'returning');
  guard.routeIndex = nearestRoutePoint(guard);
  const point = guard.route[guard.routeIndex];
  guard.path = world.findPath(guard.x, guard.y, point.x, point.y);
}

function startSearching(world, guard) {
  enterState(guard, 'searching');
  const from = guard.lastSeen ?? guard.target ?? { x: guard.x, y: guard.y };
  guard.target = { x: from.x, y: from.y };
  guard.path = world.findPath(guard.x, guard.y, from.x, from.y);
  guard.awareness = Math.min(guard.awareness, 0.58);
}

/** One step of one guard: sense, update awareness, change state, act. */
export function updateGuard(guard, world, dt) {
  const thief = world.thief;
  guard.moving = false;
  guard.stateTime += dt;
  senseTunnelDarkness(guard, world.line, dt);
  tendLantern(guard, world, dt);
  const pace = guard.traits.speed * (1 + ALERT.speedGrowth * world.alert) * darkWalkingShare(guard);

  const gain = measureSightGain(guard, world);
  if (gain > 0) {
    guard.awareness = Math.min(1, guard.awareness + gain * dt);
    guard.lastSeen = { x: thief.x, y: thief.y };
    guard.unseenFor = 0;
  } else {
    guard.unseenFor += dt;
    if (guard.state !== 'chasing') guard.awareness = Math.max(0, guard.awareness - AWARENESS.decayPerSecond * dt);
  }

  if (guard.awareness >= 1 && guard.state !== 'chasing') {
    enterState(guard, 'chasing');
    world.timesSpotted += 1;
    raiseTrainAlert(world, guard);
  } else if (guard.sees && guard.awareness >= AWARENESS.investigating && (guard.state === 'patrol' || guard.state === 'noticed' || guard.state === 'returning' || guard.state === 'tracking' || guard.state === 'relighting')) {
    enterState(guard, 'investigating');
    guard.target = { ...guard.lastSeen };
    guard.heard = 'sight';
    guard.path = world.findPath(guard.x, guard.y, guard.target.x, guard.target.y);
  } else if (guard.sees && guard.awareness >= AWARENESS.noticed && (guard.state === 'patrol' || guard.state === 'returning' || guard.state === 'relighting')) {
    enterState(guard, 'noticed');
  }

  switch (guard.state) {
    case 'patrol': {
      if (guard.traits.nose) {
        const mark = houndPicksUpTrail(guard, world);
        if (mark !== null) {
          enterState(guard, 'tracking');
          guard.target = mark;
          break;
        }
      }
      if (guard.kind === 'lamplighter' && !guard.inDark) {
        const lamp = findLampToRelight(guard, world);
        if (lamp !== null) {
          enterState(guard, 'relighting');
          guard.relightLamp = lamp;
          guard.path = world.findPath(guard.x, guard.y, lamp.x, lamp.y);
          break;
        }
      }
      // By his lantern in a tunnel, the brakeman stands his ground and watches rather than walk on.
      if (!lanternBurns(guard)) followPatrolRoute(guard, world, pace, dt);
      break;
    }
    case 'noticed': {
      if (guard.lastSeen) turnConeToward(guard, Math.atan2(guard.lastSeen.y - guard.y, guard.lastSeen.x - guard.x), dt, 3);
      if (guard.awareness < AWARENESS.noticed * 0.6 || (!guard.sees && guard.stateTime > 2.5)) startReturning(world, guard);
      break;
    }
    case 'investigating': {
      const done = walkGuardAlongPath(guard, world, pace * 0.95, dt);
      if (done || guard.stateTime > 9) startSearching(world, guard);
      break;
    }
    case 'chasing': {
      guard.pathTimer -= dt;
      if (guard.sees && guard.pathTimer <= 0) {
        guard.pathTimer = 0.25;
        guard.path = world.findPath(guard.x, guard.y, thief.x, thief.y);
      }
      walkGuardAlongPath(guard, world, GUARD.chaseSpeed * darkWalkingShare(guard), dt);
      if (!thief.onRoof && Math.hypot(thief.x - guard.x, thief.y - guard.y) < GUARD.catchDistance + (darkWalkingShare(guard) > 0 ? 0 : -8)) {
        world.catchThief(guard, `Caught by the ${guard.traits.label.toLowerCase()}`);
      } else if (guard.unseenFor > AWARENESS.loseSightSeconds) {
        startSearching(world, guard);
      }
      break;
    }
    case 'searching': {
      if (guard.path.length > 0) walkGuardAlongPath(guard, world, pace * 0.9, dt);
      else guard.facing += dt * 1.6 * Math.sin(guard.stateTime * 0.9 + 1);
      if (guard.stateTime > AWARENESS.searchSeconds + 2) startReturning(world, guard);
      break;
    }
    case 'returning': {
      if (walkGuardAlongPath(guard, world, pace, dt)) enterState(guard, 'patrol');
      break;
    }
    case 'tracking': {
      if (!followScentTrail(guard, world, pace * 1.1, dt)) startSearching(world, guard);
      break;
    }
    case 'relighting': {
      const lamp = guard.relightLamp;
      if (guard.path.length > 0) {
        walkGuardAlongPath(guard, world, pace, dt);
        if (Math.hypot(lamp.x - guard.x, lamp.y - guard.y) < 30) guard.path = [];
      } else if (Math.hypot(lamp.x - guard.x, lamp.y - guard.y) > 34) {
        walkGuardToward(guard, world, lamp.x, lamp.y, pace, dt);
      } else if (relightLamp(lamp, guard, dt)) {
        startReturning(world, guard);
      }
      if (guard.stateTime > 14) startReturning(world, guard);
      break;
    }
    default:
      enterState(guard, 'patrol');
  }
  // A blind guard's head jerks about; a brakeman by his lantern turns slowly, watching all round.
  if (guard.lantern && !guard.lantern.snuffed && guard.state !== 'chasing') guard.facing += dt * 0.75;
  else if (guard.inDark && !guard.match) guard.facing += Math.sin(world.time * 5 + guard.x) * dt * 0.8;
}
