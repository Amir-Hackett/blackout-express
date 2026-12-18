// Replays a written input script through the real game loop (play-tests and screenshots). Tokens:
// held keys and steps ("a*60", "ar*30", ".*45"), presses c e f l g b h n p x, t<x>_<y> to throw a
// coin and q<x>_<y> to fire a sleeping dart.
import { emptyStepInput } from './world-step.js';

const PRESSES = { c: 'crouch', e: 'climb', f: 'snuff', l: 'lock', g: 'rope', b: 'fog', h: 'hand', v: 'plan', z: 'zoom', T: 'timetable', n: 'confirm', p: 'pause', x: 'restart' };

/** Turn a script into one input per step. */
export function expandReplayScript(script) {
  const steps = [];
  for (const raw of script.split(',')) {
    const token = raw.trim();
    if (token === '') continue;
    if (token.startsWith('t') || token.startsWith('q')) {
      const [x, y] = token.slice(1).split('_').map(Number);
      const input = emptyStepInput();
      input[token.startsWith('t') ? 'throwAt' : 'dartAt'] = { x, y };
      steps.push(input);
      continue;
    }
    const star = token.indexOf('*');
    if (star === -1) {
      const input = emptyStepInput();
      for (const key of token) if (PRESSES[key]) input[PRESSES[key]] = true;
      steps.push(input);
      continue;
    }
    const keys = token.slice(0, star);
    const count = Number.parseInt(token.slice(star + 1), 10) || 0;
    for (let index = 0; index < count; index += 1) {
      const input = emptyStepInput();
      input.moveX = (keys.includes('d') ? 1 : 0) - (keys.includes('a') ? 1 : 0);
      input.moveY = (keys.includes('s') ? 1 : 0) - (keys.includes('w') ? 1 : 0);
      input.run = keys.includes('r');
      steps.push(input);
    }
  }
  return steps;
}
