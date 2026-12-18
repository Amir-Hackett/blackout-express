// First Class: the Inspector's men carry revolvers. An armed man who fully sees the thief does not
// give chase: he fires, and the train is lost. Short of that he is any inspector: a near miss with
// him drains like any other, and a dart or the handkerchief puts him to sleep.
export const SHOT_REASON = 'Shot by the Inspector\'s man';

/** After his step: an armed guard who has just fully seen her fires. True when he did. */
export function armedGuardFires(world, guard) {
  if (!guard.armed || guard.state !== 'chasing' || world.status !== 'play') return false;
  world.events.push({ type: 'shot', x: guard.x });
  world.endRun('caught', SHOT_REASON);
  return true;
}
