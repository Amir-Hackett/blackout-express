// Live input: held keys give movement and run; single presses and clicks (throw a coin at the
// pointer) are queued and taken once by the next fixed step, so no press is lost or doubled.
import { emptyStepInput } from './world-step.js';

const HELD = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run' };
const PRESSED = { KeyC: 'crouch', KeyE: 'climb', KeyF: 'snuff', KeyL: 'lock', KeyG: 'rope', KeyB: 'fog', KeyH: 'hand', KeyQ: 'dart', Tab: 'plan', KeyZ: 'zoom', KeyT: 'timetable', KeyP: 'pause', Escape: 'pause', KeyM: 'music', KeyK: 'mute', KeyR: 'restart', Enter: 'confirm', Space: 'confirm' };

export function createKeyboardAndMouse(canvas, view) {
  const held = new Set();
  const pressed = new Set();
  let throwAt = null;
  let pointer = null;
  const toView = (event) => {
    const ratio = window.devicePixelRatio || 1;
    return { x: (event.clientX * ratio - view.x) / view.scale, y: (event.clientY * ratio - view.y) / view.scale };
  };

  window.addEventListener('keydown', (event) => {
    if (HELD[event.code]) held.add(HELD[event.code]);
    else if (PRESSED[event.code]) {
      if (!event.repeat) pressed.add(PRESSED[event.code]);
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (HELD[event.code]) held.delete(HELD[event.code]);
  });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointermove', (event) => {
    pointer = toView(event);
  });
  // The left button throws a coin; the right button (or Q, at the pointer) fires a sleeping dart.
  canvas.addEventListener('pointerdown', (event) => {
    pointer = toView(event);
    if (event.button === 2) {
      pressed.add('dart');
      return;
    }
    throwAt = pointer;
    pressed.add('click');
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** The input for the next fixed step; single presses are used up. */
    takeStepInput(screen) {
      const input = emptyStepInput();
      input.moveX = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
      input.moveY = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
      input.run = held.has('run');
      input.crouch = pressed.has('crouch');
      input.climb = pressed.has('climb');
      input.snuff = pressed.has('snuff');
      input.lock = pressed.has('lock');
      input.rope = pressed.has('rope');
      input.fog = pressed.has('fog');
      input.hand = pressed.has('hand');
      input.dartAt = screen === 'play' && pressed.has('dart') && pointer ? pointer : null;
      input.plan = pressed.has('plan');
      input.zoom = pressed.has('zoom');
      input.pause = pressed.has('pause');
      input.restart = pressed.has('restart');
      input.mute = pressed.has('mute');
      input.music = pressed.has('music');
      input.timetable = pressed.has('timetable');
      // A click starts the game on a menu screen and throws a coin in play.
      input.confirm = pressed.has('confirm') || (screen !== 'play' && pressed.has('click'));
      input.throwAt = screen === 'play' && pressed.has('click') ? throwAt : null;
      pressed.clear();
      return input;
    },
  };
}
