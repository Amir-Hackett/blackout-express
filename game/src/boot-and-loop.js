// Boot and the one loop. Live: input every frame, the session advanced in fixed 1/60 s steps,
// then a frame painted. Replay: ?play=<script> (with ?seed and ?level) runs the script through the
// same steps at once, paints the moment it ends on, and holds there (window.__shotReady is then
// set, for screenshots); ?hold=0 plays on live from that moment instead.
import { STEP } from './tuning-numbers.js';
import { createSession, stepSession } from './game-session.js';
import { createRenderer } from './render-frame.js';
import { createKeyboardAndMouse } from './keyboard-and-mouse.js';
import { expandReplayScript } from './scripted-replay.js';
import { createSoundSynth } from './sound-synth.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1 + Math.floor(Math.random() * 100000);
const levelParam = Number.parseInt(params.get('level') ?? '1', 10);
const firstLevel = Math.max(0, Math.min(4, (Number.isInteger(levelParam) ? levelParam : 1) - 1));

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const session = createSession(seed, firstLevel);
const renderer = createRenderer(canvas);
const sound = createSoundSynth();

function announce(text) {
  if (status.textContent !== text) status.textContent = text;
}

function announceScreen() {
  const world = session.world;
  if (session.screen === 'caught') announce(`${world.reason}. Back aboard shortly.`);
  else if (session.screen === 'done') announce(`${world.level.name} done.`);
  else if (session.screen === 'night') announce('The night is over.');
  else if (session.screen === 'paused') announce('Paused.');
  else if (session.screen === 'play') announce(`${world.level.name}. ${world.message && world.messageTime > 0 ? world.message : ''}`);
}

/** Run a replay script to its end through the real steps; returns how many steps ran. */
function replayScript(script) {
  const steps = expandReplayScript(script);
  for (const input of steps) stepSession(session, input, STEP);
  return steps.length;
}

function runLive() {
  const input = createKeyboardAndMouse(canvas, renderer.view);
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      const stepInput = input.takeStepInput(session.screen);
      if (stepInput.mute) sound.toggleMute();
      if (stepInput.confirm || stepInput.throwAt || stepInput.moveX || stepInput.moveY) sound.wake();
      const events = stepSession(session, stepInput, STEP);
      sound.playEvents(events);
      accumulator -= STEP;
    }
    sound.updateTrainSound(session.world, (now - last) / 1000 || STEP, session.screen === 'play');
    renderer.draw(session);
    announceScreen();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && session.screen === 'play') stepSession(session, { pause: true }, 0);
  });
  requestAnimationFrame(frame);
}

const script = params.get('play');
if (script !== null) {
  const ran = replayScript(script);
  let painted = 0;
  const live = params.get('hold') === '0';
  // Hold the moment: repaint it every frame (a resize clears the canvas) until live play takes over.
  const paint = () => {
    renderer.draw(session);
    painted += 1;
    if (painted === 2) {
      window.__shotReady = { steps: ran, screen: session.screen, status: session.world.status, reason: session.world.reason };
      document.title = `ready ${session.screen}`;
      if (live) {
        runLive();
        return;
      }
    }
    requestAnimationFrame(paint);
  };
  requestAnimationFrame(paint);
} else {
  runLive();
}
