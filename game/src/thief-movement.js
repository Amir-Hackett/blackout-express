// Wren, the thief: walking, running (fast and loud), crouching (slow, silent and hard to see), and
// sliding along anything solid. On the roof she moves freely over the whole train's length.
import { SLEEPER, THIEF } from './tuning-numbers.js';
import { pushCircleOutOfRects } from './cover-blocks-sight.js';
import { pushTeaTrolley } from './tea-trolley-push.js';

export function createThief(x, y) {
  return {
    x,
    y,
    facing: Math.PI,
    crouching: false,
    running: false,
    moving: false,
    onRoof: false,
    climbing: 0,
    lit: false,
    noiseTimer: 0,
    scentTimer: 0,
    hasPrize: false,
    stride: 0,
  };
}

/** One step of the thief's own movement from the held keys. */
export function moveThief(world, input, dt) {
  const thief = world.thief;
  if (input.crouch) thief.crouching = !thief.crouching;
  thief.moving = false;
  thief.running = false;
  if (thief.climbing > 0) {
    thief.climbing = Math.max(0, thief.climbing - dt);
    return;
  }
  // Holding the handkerchief over a guard's face, she stands still.
  if (thief.busy > 0) {
    thief.busy -= dt;
    return;
  }
  let mx = input.moveX;
  let my = input.moveY;
  const length = Math.hypot(mx, my);
  if (length < 0.01) return;
  mx /= length;
  my /= length;
  thief.moving = true;
  thief.running = input.run;
  let speed;
  if (thief.onRoof) speed = THIEF.roofSpeed * (thief.running ? 1.45 : thief.crouching ? 0.6 : 1);
  else if (thief.running) speed = THIEF.runSpeed;
  else if (thief.crouching) speed = THIEF.crouchSpeed;
  else speed = THIEF.walkSpeed;
  // Dragging a sleeper she can only walk, and slowly.
  if (thief.dragging) {
    speed = SLEEPER.dragSpeed;
    thief.running = false;
  }
  const dx = mx * speed * dt;
  const dy = my * speed * dt;
  thief.x += dx;
  thief.y += dy;
  thief.facing = Math.atan2(my, mx);
  thief.stride += speed * dt;
  if (thief.onRoof) {
    const roof = world.train.roof;
    thief.x = Math.max(roof.x + THIEF.radius, Math.min(roof.x + roof.w - THIEF.radius, thief.x));
    thief.y = Math.max(roof.y + THIEF.radius, Math.min(roof.y + roof.h - THIEF.radius, thief.y));
    return;
  }
  if (world.trolley) pushTeaTrolley(world, thief, dx, dy);
  pushCircleOutOfRects(thief, THIEF.radius, world.moveBlockers);
}
