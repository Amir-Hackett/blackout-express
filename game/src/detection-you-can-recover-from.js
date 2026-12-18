// The detection meter the player watches: the most aware guard's level, which guard it is, and in
// plain words why the meter is filling and what would shake him off.
import { AWARENESS } from './tuning-numbers.js';

/** The meter's value (0..1), the guard behind it, and a cause and a remedy to print. */
export function readDetectionMeter(world) {
  let top = null;
  for (const guard of world.guards) {
    if (guard.state === 'asleep') continue;
    if (top === null || guard.awareness > top.awareness || (guard.state === 'chasing' && top.state !== 'chasing')) top = guard;
  }
  if (top === null || (top.awareness < 0.02 && top.state === 'patrol')) {
    return { value: 0, guard: null, state: 'hidden', cause: '', remedy: '' };
  }
  const thief = world.thief;
  const name = top.traits.label.toUpperCase();
  let cause = '';
  let remedy = '';
  if (top.state === 'chasing') {
    cause = `${name} GIVES CHASE`;
    remedy = top.sees ? 'BREAK HIS LINE OF SIGHT' : 'STAY OUT OF SIGHT · HE WILL GIVE UP';
  } else if (top.sees && top.cause) {
    const how = top.cause.how;
    const words = [];
    if (how === 'scent') words.push('HOUND SMELLS YOU');
    else if (how === 'touch') words.push(`${name} FEELS YOU`);
    else if (how === 'match') words.push(`${name}'S MATCH`);
    else if (how === 'torch') words.push(`${name}'S TORCH`);
    else if (how === 'lantern') words.push(`${name}'S LANTERN`);
    else words.push(`${name} SEES YOU`);
    if (top.cause.lit && how === 'cone') words.push('LAMPLIT');
    if (thief.running) words.push('RUNNING');
    else if (!thief.crouching) words.push('STANDING');
    if (top.cause.near < 0.35) words.push('CLOSE');
    if (top.armed) words.push('ARMED');
    cause = words.join(' · ');
    if (top.armed) remedy = 'HE FIRES WHEN THE METER FILLS · BREAK SIGHT NOW';
    else if (how === 'scent') remedy = 'CLIMB TO THE ROOF TO BREAK THE TRAIL';
    else if (top.cause.lit) remedy = 'GET OUT OF THE LIGHT · CROUCH BEHIND COVER';
    else remedy = thief.crouching ? 'BACK AWAY BEHIND COVER' : 'CROUCH (C) AND BREAK SIGHT';
  } else if (top.state === 'investigating') {
    const seenBy = { cone: 'SEEN IN HIS CONE', match: 'SEEN BY MATCHLIGHT', touch: 'BRUSHED IN THE DARK', torch: 'CAUGHT BY TORCH', lantern: 'SEEN BY LANTERN', scent: 'SMELT', bang: 'HE HEARD THE BANG' }[top.cause?.how];
    const goes = top.heard === 'coin' ? 'CHECKS THE COIN' : top.heard === 'footsteps' ? 'HEARD STEPS' : 'COMES TO LOOK';
    cause = seenBy && top.awareness > 0.05 ? `${seenBy} · HE ${goes}` : `${name} ${goes}`;
    remedy = 'STAY HIDDEN · HE WILL GIVE UP';
  } else if (top.state === 'searching') {
    cause = `${name} IS SEARCHING`;
    remedy = 'KEEP STILL IN THE SHADOWS';
  } else {
    cause = `${name} IS SUSPICIOUS`;
    remedy = 'STAY OUT OF SIGHT · IT FADES';
  }
  const state = top.state === 'chasing' ? 'spotted' : top.awareness >= AWARENESS.investigating ? 'investigating' : top.awareness >= AWARENESS.noticed ? 'noticed' : 'suspicious';
  return { value: top.state === 'chasing' ? 1 : top.awareness, guard: top, state, cause, remedy };
}
