// A near miss: a guard has noticed the thief in plain sight but not yet given chase. It raises the
// alarm (his "?" and the meter); once every guard is back on his round with the meter drained, she
// has recovered and the near miss counts as survived.
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { AWARENESS } from './tuning-numbers.js';

/** One step: 'nearMiss' as one begins, 'recovered' as it ends survived, otherwise null. */
export function watchNearMiss(world) {
  // The meter the player watches decides: past "noticed", with a guard looking right at her, short of a chase.
  const meter = readDetectionMeter(world);
  if (meter.state !== 'spotted' && meter.value >= AWARENESS.noticed && world.guards.some((guard) => guard.sees)) {
    const starting = !world.nearMissPending;
    world.nearMissPending = true;
    return starting ? 'nearMiss' : null;
  }
  if (world.nearMissPending && meter.value < 0.02 && world.guards.every((guard) => guard.state === 'patrol' || guard.state === 'returning' || guard.state === 'asleep')) {
    world.nearMissPending = false;
    world.nearMissesSurvived = (world.nearMissesSurvived ?? 0) + 1;
    return 'recovered';
  }
  return null;
}
