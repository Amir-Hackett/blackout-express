// One fixed step of the whole game: train and dark move, thief acts, lamps light, guards sense
// and act, coins fly, rings fade, roof and exit are checked. Live play and replays both call this.
import { updateCallouts } from './moment-callouts.js';
import { fadeRipplesAndRings, rippleGuardFootsteps } from './footsteps-tell-where-guards-are.js';
import { updateGuard } from './guard-awareness-states.js';
import { reachExitUnseen } from './exit-unseen.js';
import { advanceLine } from './tunnel-darkness.js';
import { darkenLampsInTunnel, snuffNearestLamp } from './lamp-snuffer.js';
import { pointIsLamplit } from './lighting-shows-what-is-safe.js';
import { moveThief } from './thief-movement.js';
import { climbAtLadder, climbWithRope, sweepOffRoofInTunnel } from './roof-climbing.js';
import { burnFogSignals, plantFogSignal } from './fog-signal.js';
import { throwCoin, flyCoins } from './thrown-coin.js';
import { lockGangwayDoor } from './latch-key-doors.js';
import { leaveScentTrail } from './hound-follows-scent.js';
import { thiefFootstepNoise } from './guard-investigates-noise.js';
import { liftPrizeAndLoot } from './prize-and-loot.js';
import { CAMERA, followThief } from './camera-follow.js';
import { fireDart, flyDarts } from './sleeping-darts.js';
import { useHands } from './knockout-from-behind.js';
import { dragSleeper } from './drag-a-sleeper.js';
import { stepSleepers } from './sleepers-raise-the-alarm.js';
import { armedGuardFires } from './armed-inspectors.js';

/** The input for one step, all at rest: what a replay or the keyboard fills in. */
export function emptyStepInput() {
  return { moveX: 0, moveY: 0, run: false, crouch: false, climb: false, snuff: false, lock: false, rope: false, fog: false, hand: false, plan: false, zoom: false, timetable: false, throwAt: null, dartAt: null };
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

  const dragging = Boolean(world.thief.dragging);
  if (input.climb && !dragging) climbAtLadder(world);
  if (input.rope && !dragging) climbWithRope(world);
  if (input.fog) plantFogSignal(world);
  burnFogSignals(world, dt);
  if (input.snuff && snuffNearestLamp(world)) world.events.push({ type: 'snuff' });
  if (input.lock) lockGangwayDoor(world);
  if (input.throwAt) throwCoin(world, input.throwAt.x, input.throwAt.y);
  if (input.dartAt) fireDart(world, input.dartAt.x, input.dartAt.y);
  if (input.hand) useHands(world);
  moveThief(world, input, dt);
  dragSleeper(world);
  const thief = world.thief;
  thief.lit = !thief.onRoof && pointIsLamplit(world, thief.x, thief.y);
  leaveScentTrail(world, dt);
  thiefFootstepNoise(world, dt);
  liftPrizeAndLoot(world);

  for (const guard of world.guards) {
    if (guard.state === 'asleep') continue;
    updateGuard(guard, world, dt);
    armedGuardFires(world, guard);
    if (world.status !== 'play') break;
  }
  if (world.status === 'play') stepSleepers(world, dt);
  rippleGuardFootsteps(world, dt);
  flyCoins(world, dt);
  if (world.status === 'play') flyDarts(world, dt);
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
