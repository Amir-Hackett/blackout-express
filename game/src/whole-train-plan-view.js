// The plan view (on boarding, and on Tab): the whole train at once, every guard's round drawn with
// its time, the thief marked, and the tunnel's dark named where it is coming aboard.
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { worldToScreen } from './camera-follow.js';
import { darkSpansOnScreen } from './tunnel-darkness.js';
import { drawRoundTimes, roundBadgeAnchor } from './draw-patrol-routes.js';
import { labelSpotClear } from './draw-exit-and-prize-labels.js';
import { thiefWords } from './draw-moment-labels.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

/** A label in a dark box with a gold rule, at (x, y) its top centre. Returns its box. */
function planLabel(context, text, x, y, size, colour, weight = 'bold') {
  context.font = `${weight} ${size}px ${SANS}`;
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
  // Her tag says where she stands as well: in the light, in shadow, in the dark.
  const you = `YOU · ${thiefWords(world).text.replace(/ · \d+ DARTS?$/, '')}`;
  context.font = `bold 20px ${SANS}`;
  const youW = context.measureText(you).width + 24;
  const youX = Math.max(8, Math.min(VIEW.width - youW - 8, wren.x - youW / 2));
  const tagY = [wren.y - 60, wren.y + 26, wren.y + 60].find((y) => labelSpotClear(world, youX, y, youW, 34, 6)) ?? wren.y - 60;
  planLabel(context, you, wren.x, tagY, 20, '#7df0ff');

  // Every sleeper tagged large with the seconds he has left, so the darts read from the whole train.
  for (const guard of world.guards) {
    if (guard.state !== 'asleep') continue;
    const at = worldToScreen(camera, guard.x, guard.y);
    const text = guard.found ? 'FOUND ASLEEP' : `SLEEPING · ${Math.ceil(guard.sleepLeft)}s`;
    context.font = `900 26px ${SANS}`;
    const w = context.measureText(text).width + 24;
    const x = Math.max(8, Math.min(VIEW.width - w - 8, at.x - w / 2));
    const y = [at.y - 78, at.y + 30, at.y - 112].find((top) => labelSpotClear(world, x, top, w, 40, 4)) ?? at.y - 78;
    const label = planLabel(context, text, at.x, y, 26, guard.found ? '#ff5a40' : '#9fb4ff', '900');
    context.strokeStyle = '#9fb4ff';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(at.x, y < at.y ? label.y + label.h : label.y);
    context.lineTo(at.x, y < at.y ? at.y - 14 : at.y + 14);
    context.stroke();
  }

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
