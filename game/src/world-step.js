// One fixed step of the whole game: train and dark move, thief acts, lamps light, guards sense
// and act, coins fly, rings fade, roof and exit are checked. Live play and replays both call this.
import { updateCallouts } from './moment-callouts.js';
import { fadeRipplesAndRings, rippleGuardFootsteps } from './footsteps-tell-where-guards-are.js';
import { updateGuard } from './guard-awareness-states.js';
import { reachExitUnseen } from './exit-unseen.js';
import { advanceLine } from './tunnel-darkness.js';
import { darkenLampsInTunnel, pointIsLamplit, snuffNearestLamp } from './lamp-snuffer.js';
import { moveThief } from './thief-movement.js';
import { climbAtLadder, climbWithRope, sweepOffRoofInTunnel } from './roof-climbing.js';
import { burnFogSignals, plantFogSignal } from './fog-signal.js';
import { throwCoin, flyCoins } from './thrown-coin.js';
import { lockGangwayDoor } from './latch-key-doors.js';
import { leaveScentTrail } from './hound-follows-scent.js';
import { thiefFootstepNoise } from './guard-investigates-noise.js';
import { liftPrizeAndLoot } from './prize-and-loot.js';
import { CAMERA, followThief } from './camera-follow.js';

/** The input for one step, all at rest: what a replay or the keyboard fills in. */
export function emptyStepInput() {
  return { moveX: 0, moveY: 0, run: false, crouch: false, climb: false, snuff: false, lock: false, rope: false, fog: false, plan: false, zoom: false, timetable: false, throwAt: null };
}

export function stepWorld(world, input, dt) {
  world.events.length = 0;
  if (world.status !== 'play') return world.events;
  world.time += dt;
  advanceLine(world.line, dt);
  darkenLampsInTunnel(world);
  world.refreshTimer = (world.refreshTimer ?? 0) - dt;
  if (world.blockersMoved && world.refreshTimer <= 0) {
    world.refreshBlockers();
    world.refreshTimer = 0.2;
  }

  if (input.climb) climbAtLadder(world);
  if (input.rope) climbWithRope(world);
  if (input.fog) plantFogSignal(world);
  burnFogSignals(world, dt);
  if (input.snuff && snuffNearestLamp(world)) world.events.push({ type: 'snuff' });
  if (input.lock) lockGangwayDoor(world);
  if (input.throwAt) throwCoin(world, input.throwAt.x, input.throwAt.y);
  moveThief(world, input, dt);
  const thief = world.thief;
  thief.lit = !thief.onRoof && pointIsLamplit(world, thief.x, thief.y);
  leaveScentTrail(world, dt);
  thiefFootstepNoise(world, dt);
  liftPrizeAndLoot(world);

  for (const guard of world.guards) {
    updateGuard(guard, world, dt);
    if (world.status !== 'play') break;
  }
  rippleGuardFootsteps(world, dt);
  flyCoins(world, dt);
  fadeRipplesAndRings(world, dt);
  if (world.status === 'play') sweepOffRoofInTunnel(world);
  if (world.status === 'play') reachExitUnseen(world);
  if (world.messageTime > 0) world.messageTime -= dt;
  if (world.status === 'play') updateCallouts(world, dt);
  if (input.plan) world.planView = !world.planView;
  if (input.zoom) world.framing = (world.framing + 1) % CAMERA.framings.length;
  followThief(world.camera, world, dt);
  return world.events;
}
