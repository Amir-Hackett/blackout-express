// The train's alert: each time a guard fully spots the thief it rises a step. Every step turns the
// lamps back up (snuffed ones are relit) and lengthens every cone; the last step rouses the whole
// train and ends the run. A near miss that never fills the meter costs nothing.
import { ALERT } from './tuning-numbers.js';

export function raiseTrainAlert(world, guard) {
  world.alert = Math.min(ALERT.max, world.alert + 1);
  world.events.push({ type: 'spotted', guard: guard.kind });
  for (const lamp of world.train.lamps) lamp.snuffed = false;
  if (world.alert >= ALERT.max) {
    world.endRun('caught', 'Full alert: the whole train is roused');
    return;
  }
  world.say(`SPOTTED BY THE ${guard.traits.label.toUpperCase()} · ALERT ${world.alert} OF ${ALERT.max}`, 3);
}

/** Words for the alert pips in the HUD. */
export function describeAlert(alert) {
  return ['QUIET', 'WARY', 'ROUSED', 'FULL ALERT'][Math.min(alert, 3)];
}
