// The camera: follows the thief close up, or pulls out to the whole train on boarding and on Tab.
// It moves in the fixed step, so a replay lands on exactly the picture live play would show.
import { LAYOUT, VIEW } from './tuning-numbers.js';

export const CAMERA = {
  zoom: 1.42,
  /** The close-up framings Z steps through: near on the thief, then wide enough for a carriage and a half each side. */
  framings: [1.42, 1.2],
  /** The play band on screen, between the track strip and the bottom bar. */
  screenTop: LAYOUT.stripBottom,
  screenBottom: LAYOUT.hudTop,
  /** How quickly the camera catches up with the thief (per second). */
  follow: 3.2,
  /** How far ahead of the thief it looks, in the direction she is going. */
  lead: 90,
  /** On boarding, the whole train is shown this long before the camera closes in on the thief. */
  boardingLookSeconds: 2.6,
  /** How quickly the camera pulls out to the whole train and back (per second). */
  planEase: 4,
};

/** The zoom at which the whole train, its exit platform included, fits the screen. */
function wholeTrainZoom(world) {
  const span = world.train.span;
  const across = VIEW.width / (span.right - span.left + 60);
  const down = (CAMERA.screenBottom - CAMERA.screenTop) / (LAYOUT.trainBottom - LAYOUT.trainTop + 150);
  return Math.min(CAMERA.zoom, across, down);
}

/** Size the camera's window on the world for its current zoom, centred on the train's aisle. */
function sizeCamera(camera) {
  camera.width = VIEW.width / camera.zoom;
  camera.height = (CAMERA.screenBottom - CAMERA.screenTop) / camera.zoom;
  camera.top = LAYOUT.aisleY - camera.height / 2;
  camera.bottom = camera.top + camera.height;
}

/** The camera for a fresh world: it opens on the whole train, then closes in on the thief. */
export function createCamera(world) {
  const wholeZoom = wholeTrainZoom(world);
  const camera = { zoom: wholeZoom, wholeZoom, plan: 1, left: 0, lookX: world.thief.x };
  sizeCamera(camera);
  placeCamera(camera, world, world.thief.x);
  return camera;
}

/** Whether the player is looking at the whole train: on boarding, or with the plan view held on. */
export function wantsWholeTrain(world) {
  return world.planView || world.time < CAMERA.boardingLookSeconds;
}

/** Set the camera's left edge to centre on x, kept within the train and its platforms. */
function placeCamera(camera, world, x) {
  const span = world.train.span;
  const low = span.left - 40;
  const high = span.right + 40;
  let left = x - camera.width / 2;
  if (high - low <= camera.width) left = (low + high) / 2 - camera.width / 2;
  else left = Math.max(low, Math.min(high - camera.width, left));
  camera.left = left;
  camera.right = left + camera.width;
}

/** One step: ease toward the thief, looking a little ahead of where she walks; pull out to the whole
 * train while the plan view is on. */
export function followThief(camera, world, dt) {
  const thief = world.thief;
  const heading = thief.moving ? Math.cos(thief.facing ?? 0) : 0;
  const goal = thief.x + heading * CAMERA.lead;
  camera.lookX += (goal - camera.lookX) * Math.min(1, dt * CAMERA.follow);
  const planGoal = wantsWholeTrain(world) ? 1 : 0;
  camera.plan += Math.sign(planGoal - camera.plan) * Math.min(Math.abs(planGoal - camera.plan), dt * CAMERA.planEase);
  const eased = camera.plan * camera.plan * (3 - 2 * camera.plan);
  const close = CAMERA.framings[world.framing ?? 0];
  camera.close = (camera.close ?? close) + (close - (camera.close ?? close)) * Math.min(1, dt * CAMERA.planEase * 1.5);
  camera.zoom = camera.close + (camera.wholeZoom - camera.close) * eased;
  sizeCamera(camera);
  placeCamera(camera, world, camera.lookX);
}

/** Screen point (in the 1280x800 view) to world point. */
export function screenToWorld(camera, x, y) {
  return { x: camera.left + x / camera.zoom, y: camera.top + (y - CAMERA.screenTop) / camera.zoom };
}

/** World point to screen point. */
export function worldToScreen(camera, x, y) {
  return { x: (x - camera.left) * camera.zoom, y: CAMERA.screenTop + (y - camera.top) * camera.zoom };
}

/** The 2D transform (a, b, c, d, e, f) that draws world coordinates on the 1280x800 view. */
export function cameraTransform(camera) {
  const z = camera.zoom;
  return [z, 0, 0, z, -camera.left * z, CAMERA.screenTop - camera.top * z];
}
