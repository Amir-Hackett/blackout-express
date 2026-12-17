// The plan view (on boarding, and on Tab): the whole train at once, every guard's round drawn with
// its time, the thief marked, and the tunnel's dark named where it is coming aboard.
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { worldToScreen } from './camera-follow.js';
import { darkSpansOnScreen } from './tunnel-darkness.js';
import { drawRoundTimes, roundBadgeAnchor } from './draw-patrol-routes.js';
import { labelSpotClear } from './draw-exit-and-prize-labels.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

/** A label in a dark box with a gold rule, at (x, y) its top centre. Returns its box. */
function planLabel(context, text, x, y, size, colour) {
  context.font = `bold ${size}px ${SANS}`;
  const w = context.measureText(text).width + 24;
  const h = size + 14;
  const left = Math.max(8, Math.min(VIEW.width - w - 8, x - w / 2));
  context.fillStyle = 'rgba(6,8,18,0.86)';
  context.fillRect(left, y, w, h);
  context.fillStyle = colour;
  context.fillRect(left, y + h - 3, w, 3);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, left + w / 2, y + h / 2);
  const placed = { x: left, y, w, h };
  context.labels?.push(placed);
  return placed;
}

/** The guard whose round the headline points at: the lit guard nearest the middle of the screen. */
function headlineGuard(world) {
  let best = null;
  for (const guard of world.guards) {
    if (guard.cone.length < 4) continue;
    const at = worldToScreen(world.camera, guard.x, guard.y);
    if (!best || Math.abs(at.x - VIEW.width / 2) < Math.abs(best.at.x - VIEW.width / 2)) best = { guard, at };
  }
  return best?.guard ?? world.guards[0];
}

export function drawPlanViewLabels(context, world) {
  const camera = world.camera;
  if (camera.plan < 0.6) return;
  context.save();
  context.globalAlpha = Math.min(1, (camera.plan - 0.6) / 0.3);
  const top = worldToScreen(camera, 0, LAYOUT.trainTop).y;
  const bottom = worldToScreen(camera, 0, LAYOUT.trainBottom).y;
  // Every label placed here joins the frame's list, so later ones keep clear of it.
  world.screenLabels ??= [];
  context.labels = world.screenLabels;

  // The thief first, marked so she is found at a glance.
  const wren = worldToScreen(camera, world.thief.x, world.thief.y);
  context.strokeStyle = '#7df0ff';
  context.lineWidth = 3;
  context.beginPath();
  context.arc(wren.x, wren.y, 20, 0, Math.PI * 2);
  context.stroke();
  const tagY = [wren.y - 58, wren.y + 26].find((y) => labelSpotClear(world, wren.x - 30, y, 60, 32, 2)) ?? wren.y - 58;
  planLabel(context, 'YOU', wren.x, tagY, 18, '#7df0ff');

  // The headline over one guard's round, with a rule down to it.
  const guard = headlineGuard(world);
  if (guard) {
    const anchor = roundBadgeAnchor(world, guard);
    const label = planLabel(context, 'PATROLS YOU CAN LEARN', anchor.x, top - 62, 26, '#ffd678');
    context.strokeStyle = '#ffd678';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(Math.max(label.x + 20, Math.min(label.x + label.w - 20, anchor.x)), label.y + label.h);
    context.lineTo(anchor.x, top + 4);
    context.stroke();
  }
  // The tunnel's dark, named below the stretch of train it has reached.
  for (const span of darkSpansOnScreen(world.line, world.train.span.left, world.train.span.right, [])) {
    const from = worldToScreen(camera, span.from, 0).x;
    const to = worldToScreen(camera, span.to, 0).x;
    if (to - from < 60) continue;
    planLabel(context, 'TUNNEL · LIGHTS OUT', (Math.max(0, from) + Math.min(VIEW.width, to)) / 2, bottom + 14, 20, '#8fb4ff');
  }
  drawRoundTimes(context, world, labelSpotClear);
  context.labels = null;
  context.restore();
}
