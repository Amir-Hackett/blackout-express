// Boot and the one loop: input, fixed 1/60 s session steps, a painted frame. ?play=<script> (with
// ?seed, ?level) replays to a moment and holds it for screenshots; ?hold=0 plays on live from there;
// ?banner=1 holds the opening banner on screen.
import { createSession, stepSession } from './game-session.js';
import { createRenderer } from './render-frame.js';
import { STEP } from './tuning-numbers.js';
import { createKeyboardAndMouse } from './keyboard-and-mouse.js';
import { expandReplayScript } from './scripted-replay.js';
import { createSoundSynth } from './sound-synth.js';
import { screenToWorld } from './camera-follow.js';
import { LEVELS } from './level-layouts.js';
import { isDarkAt } from './tunnel-darkness.js';
import { readDetectionMeter } from './detection-you-can-recover-from.js';
// The score loads last of all, so the simulation comes first in the page's order.
import { createMusicScore } from './music-score.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1 + Math.floor(Math.random() * 100000);
const levelParam = Number.parseInt(params.get('level') ?? '1', 10);
const firstLevel = Math.max(0, Math.min(LEVELS.length - 1, (Number.isInteger(levelParam) ? levelParam : 1) - 1));

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const session = createSession(seed, firstLevel);
// ?banner=1 keeps the opening banner (hook line and the line's totals) up on any train, for a cover.
const renderer = createRenderer(canvas, { pinBanner: params.get('banner') === '1' });
const sound = createSoundSynth();
const music = createMusicScore();
// The music starts only after the player's first key press or click.
for (const type of ['keydown', 'pointerdown']) window.addEventListener(type, () => music.wake(), { once: true });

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
      // The pointer is in screen pixels; the coin lands at that spot in the world, through the camera.
      if (stepInput.throwAt) stepInput.throwAt = screenToWorld(session.world.camera, stepInput.throwAt.x, stepInput.throwAt.y);
      if (stepInput.dartAt) stepInput.dartAt = screenToWorld(session.world.camera, stepInput.dartAt.x, stepInput.dartAt.y);
      if (stepInput.mute) sound.toggleMute();
      if (stepInput.music) music.toggle();
      if (stepInput.confirm || stepInput.throwAt || stepInput.moveX || stepInput.moveY) sound.wake();
      const events = stepSession(session, stepInput, STEP);
      sound.playEvents(events);
      accumulator -= STEP;
    }
    sound.updateTrainSound(session.world, (now - last) / 1000 || STEP, session.screen === 'play');
    const world = session.world;
    music.update(session, isDarkAt(world.thief.x, world.line), readDetectionMeter(world).value);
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
