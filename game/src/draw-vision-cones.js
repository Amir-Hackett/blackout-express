// Guards' vision cones, cast against cover and drawn gold on the floor, reddening as a guard grows
// suspicious; a cone gives out where a tunnel's dark has reached, unless it is the inspector's torch.
import { darkSpansOnScreen } from './tunnel-darkness.js';
import { castVisionCone } from './vision-cones.js';
import { coneHalfAngleOf, coneIsLit, coneReachOf } from './cones-react-as-you-expect.js';
import { tracePolygon } from './paint-helpers.js';

/** The colour a guard's cone takes for his state, in three steps the key names: calm gold on his
 * round, wary orange once he has noticed or is looking, alert red when he gives chase. */
export const CONE_KEY = [['CALM', [255, 204, 90]], ['WARY', [255, 125, 35]], ['ALERT', [240, 50, 50]]];
export function coneColourFor(guard) {
  if (guard.traits.torch && guard.tunnel) return [200, 225, 255];
  switch (guard.state) {
    case 'chasing':
      return CONE_KEY[2][1];
    case 'searching':
    case 'investigating':
    case 'noticed':
      return CONE_KEY[1][1];
    default:
      return CONE_KEY[0][1];
  }
}

/** Cast every burning cone against the cover, ready to shade and draw. */
export function castGuardCones(world) {
  for (const guard of world.guards) {
    guard.cone.length = 0;
    if (coneIsLit(guard)) castVisionCone(guard, coneReachOf(guard, world.alert), coneHalfAngleOf(guard), world.sightBlockers);
  }
}

/** Clip drawing to the stretches of the train outside every tunnel: a cone gives out where the dark is. */
function clipToLitStretches(context, world) {
  const camera = world.camera;
  const left = camera.left - 10;
  const right = camera.right + 10;
  const spans = darkSpansOnScreen(world.line, left, right, []);
  context.beginPath();
  let from = left;
  for (const span of spans) {
    if (span.from > from) context.rect(from, camera.top, span.from - from, camera.height);
    from = Math.max(from, span.to);
  }
  if (from < right) context.rect(from, camera.top, right - from, camera.height);
  context.clip();
}

/** Draw every burning cone, cast by castGuardCones. */
export function drawVisionCones(context, world) {
  for (const guard of world.guards) {
    if (guard.cone.length < 4) continue;
    context.save();
    if (!guard.traits.torch) clipToLitStretches(context, world);
    drawOneCone(context, world, guard);
    context.restore();
  }
}

function drawOneCone(context, world, guard) {
  const reach = coneReachOf(guard, world.alert);
  const [r, g, b] = coneColourFor(guard);
  // Seen whole-train in the plan view, cones are drawn stronger so they still read when small.
  const boost = 1 + world.camera.plan * 0.45;
  const gradient = context.createRadialGradient(guard.x, guard.y, 6, guard.x, guard.y, reach);
  gradient.addColorStop(0, `rgba(${r},${g},${b},${0.55 * boost})`);
  gradient.addColorStop(0.7, `rgba(${r},${g},${b},${0.26 * boost})`);
  gradient.addColorStop(1, `rgba(${r},${g},${b},${0.06 * boost})`);
  context.fillStyle = gradient;
  tracePolygon(context, guard.cone);
  context.fill();
  context.strokeStyle = `rgba(${r},${g},${b},0.75)`;
  context.lineWidth = 1.5 + world.camera.plan * 1.5;
  context.stroke();
  // A cone that has the thief in it flares at its edge, pulsing, so the player knows which one to break.
  if (guard.sees) {
    const pulse = 0.55 + 0.45 * Math.sin(world.time * 14);
    context.strokeStyle = `rgba(255,${Math.round(120 + 80 * pulse)},90,${0.6 + 0.4 * pulse})`;
    context.lineWidth = 4;
    context.stroke();
  }
}
