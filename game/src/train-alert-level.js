// The train's alert rises a step each time a guard fully spots the thief: lamps relit, cones
// lengthened; the last step ends the run. A near miss that never fills the meter costs nothing.
import { ALERT } from './tuning-numbers.js';

export function raiseTrainAlert(world, guard, found = null) {
  world.alert = Math.min(ALERT.max, world.alert + 1);
  world.events.push({ type: found ? 'alarm' : 'spotted', guard: guard.kind });
  for (const lamp of world.train.lamps) lamp.snuffed = false;
  if (world.alert >= ALERT.max) {
    world.endRun('caught', 'Full alert: the whole train is roused');
    return;
  }
  const what = found ? `THE ${guard.traits.label.toUpperCase()} FOUND THE ${found.traits.label.toUpperCase()} ASLEEP` : `SPOTTED BY THE ${guard.traits.label.toUpperCase()}`;
  world.say(`${what} · ALERT ${world.alert} OF ${ALERT.max}`, 3);
}

/** Words for the alert pips in the HUD. */
export function describeAlert(alert) {
  return ['QUIET', 'WARY', 'ROUSED', 'FULL ALERT'][Math.min(alert, 3)];
}
