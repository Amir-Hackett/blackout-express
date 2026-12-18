// Sleepers raise the alarm. A guard put to sleep by a dart or the handkerchief lies where he fell
// until he wakes, then searches, wary. Any guard who sees a sleeper raises the train's alert a step,
// goes to shake him awake and shouts: every guard in earshot comes to search the spot where the
// sleeper was last seen on his feet. So where the thief leaves (or drags) a sleeper matters.
import { SLEEPER } from './tuning-numbers.js';
import { coneIsLit, coneSightOf } from './cones-react-as-you-expect.js';
import { darkSightRadius } from './guards-in-the-dark.js';
import { pointIsLamplit } from './lighting-shows-what-is-safe.js';
import { hasLineOfSight } from './cover-blocks-sight.js';
import { raiseTrainAlert } from './train-alert-level.js';
import { sendGuardToInvestigate } from './guard-investigates-noise.js';

/** Put a guard to sleep where he stands for `seconds`; `how` is 'dart' or 'knockout'. */
export function putGuardToSleep(world, guard, seconds, how) {
  Object.assign(guard, { state: 'asleep', stateTime: 0, sleepLeft: seconds, sleepTotal: seconds, sleptBy: how, drowsy: 0, found: false });
  Object.assign(guard, { downAt: { x: guard.x, y: guard.y }, awareness: 0, sees: false, moving: false, match: false, path: [] });
  world.events.push({ type: 'asleep', x: guard.x, how });
}

function wakeWary(world, guard) {
  Object.assign(guard, { state: 'searching', stateTime: 0, path: [], target: { x: guard.x, y: guard.y }, lastSeen: null, found: false });
  guard.awareness = SLEEPER.wakeAwareness;
  guard.waryFor = SLEEPER.warySeconds;
  if (world.thief.dragging === guard) world.thief.dragging = null;
  world.events.push({ type: 'wake', x: guard.x });
}

/** Whether an awake guard makes out a sleeper: by his cone, as he would the thief, or by match and touch in the dark. */
export function seesSleeper(world, guard, sleeper) {
  if (guard.traits.nose) return false;
  if (coneIsLit(guard)) return coneSightOf(guard, world, sleeper.x, sleeper.y, pointIsLamplit(world, sleeper.x, sleeper.y)) !== null;
  const radius = darkSightRadius(guard);
  return radius > 0 && Math.hypot(sleeper.x - guard.x, sleeper.y - guard.y) <= radius && hasLineOfSight(guard.x, guard.y, sleeper.x, sleeper.y, world.sightBlockers);
}

function raiseTheAlarm(world, finder, sleeper) {
  sleeper.found = true;
  world.sleepersFound += 1;
  raiseTrainAlert(world, finder, sleeper);
  if (world.status !== 'play') return;
  sendGuardToInvestigate(world, finder, sleeper.x, sleeper.y, 'sleeper');
  for (const guard of world.guards) {
    if (guard === finder || guard.state === 'asleep' || guard.state === 'chasing') continue;
    if (Math.hypot(guard.x - finder.x, guard.y - finder.y) > SLEEPER.shoutRadius) continue;
    sendGuardToInvestigate(world, guard, sleeper.downAt.x, sleeper.downAt.y, 'alarm');
  }
}

/** One step: sleepers sleep on, are shaken awake or wake wary; an awake guard who sees one raises the alarm. */
export function stepSleepers(world, dt) {
  for (const guard of world.guards) if (guard.waryFor > 0) guard.waryFor -= dt;
  const sleepers = world.guards.filter((guard) => guard.state === 'asleep');
  for (const sleeper of sleepers) {
    sleeper.sleepLeft -= dt;
    const shaken = sleeper.found && world.guards.some((g) => g.state !== 'asleep' && Math.hypot(g.x - sleeper.x, g.y - sleeper.y) < SLEEPER.shakeReach);
    if (shaken) sleeper.sleepLeft = Math.min(sleeper.sleepLeft, 1);
    if (sleeper.sleepLeft <= 0) wakeWary(world, sleeper);
  }
  for (const guard of world.guards) {
    if (guard.state === 'asleep' || guard.state === 'chasing') continue;
    const sleeper = sleepers.find((s) => s.state === 'asleep' && !s.found && seesSleeper(world, guard, s));
    if (!sleeper) continue;
    raiseTheAlarm(world, guard, sleeper);
    if (world.status !== 'play') return;
  }
}
