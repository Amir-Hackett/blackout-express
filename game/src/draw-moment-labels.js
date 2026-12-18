// Labels on the pieces, narrating the moment with its numbers: each guard's state ("SEES YOU · 45%",
// "LOSING SIGHT · 30%", "IN THE DARK", his round's time), the thief's ("NEAR MISS · 45%", "HIDDEN IN
// SHADOW"), the spot a guard last saw her, the footsteps of a guard she cannot see, and the tunnel's
// dark where it is coming aboard. A callout naming a system rides under the label of the piece it
// names. Every label keeps clear of people, lit cones and the other labels.
import { VIEW } from './tuning-numbers.js';
import { CAMERA, worldToScreen } from './camera-follow.js';
import { labelSpotClear } from './draw-exit-and-prize-labels.js';
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { patrolRoundSeconds } from './patrols-you-can-learn.js';
import { pointIsLamplit } from './lighting-shows-what-is-safe.js';
import { darkSpansOnScreen, isDarkAt } from './tunnel-darkness.js';
import { hasLineOfSight } from './cover-blocks-sight.js';
import { CALLOUT_SECONDS } from './moment-callouts.js';
import { findBreakSightSpot, watchingGuard } from './break-sight-spot.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';
const COLOURS = { calm: '#ffe0a0', warn: '#ffc850', hot: '#ff8a50', alarm: '#ff5a40', dark: '#9fb4ff', safe: '#7df0ff' };

/** What one guard is doing, as words with a number, and the colour to say it in. */
function guardWords(guard, world) {
  const name = `${guard.armed ? 'ARMED ' : ''}${guard.traits.label.toUpperCase()}`;
  const pct = Math.round(guard.awareness * 100);
  if (guard.state === 'asleep') return guard.found ? { text: `${name} FOUND ASLEEP`, tone: 'alarm' } : { text: `SLEEPING · ${Math.ceil(guard.sleepLeft)}s`, tone: 'dark' };
  if (guard.drowsy > 0) return { text: `${name} FIGHTS THE DART · ${Math.ceil(guard.drowsy)}s`, tone: 'hot' };
  if (guard.state === 'chasing') return { text: `${name} GIVES CHASE`, tone: 'alarm' };
  if (guard.waryFor > 0 && guard.state === 'searching') return { text: `${name} WOKE · WARY · ${pct}%`, tone: 'warn' };
  if (guard.sees && pct > 1) return { text: `${name} SEES YOU · ${pct}%`, tone: pct >= 60 ? 'alarm' : 'hot' };
  if (pct > 1 && guard.state !== 'returning') return { text: `LOSING SIGHT · ${pct}%`, tone: 'warn' };
  if (guard.state === 'investigating' || guard.state === 'tracking') return { text: `${name} SEARCHING`, tone: 'warn' };
  if (guard.inDark) return { text: `${name} · IN THE DARK`, tone: 'dark' };
  if (guard.state === 'returning') return { text: `${name} · BACK TO HIS ROUND`, tone: 'calm' };
  if (guard.traits.nose) return { text: `HOUND · ON THE SCENT`, tone: 'calm' };
  return { text: `${name} · ${Math.round(patrolRoundSeconds(guard))}s ROUND`, tone: 'calm' };
}

/** What the thief's state is right now, with the meter's number when it is filling. */
function thiefWords(world) {
  const thief = world.thief;
  const meter = readDetectionMeter(world);
  const pct = Math.round(meter.value * 100);
  if (meter.state === 'spotted') return { text: `SPOTTED · ${pct}%`, tone: 'alarm' };
  if (pct > 1 && world.guards.some((guard) => guard.sees)) return { text: `NEAR MISS · ${pct}%`, tone: pct >= 60 ? 'alarm' : 'hot' };
  if (pct > 1) return { text: `RECOVERING · ${pct}%`, tone: 'warn' };
  if (thief.dragging) return { text: 'DRAGGING A SLEEPER · SLOW', tone: 'warn' };
  if (thief.onRoof) return { text: 'ON THE ROOF · UNSEEN', tone: 'safe' };
  const darts = world.level.tools.darts > 0 ? ` · ${world.tools.darts} DART${world.tools.darts === 1 ? '' : 'S'}` : '';
  if (isDarkAt(thief.x, world.line)) return { text: `HIDDEN IN THE DARK${darts}`, tone: 'dark' };
  if (!pointIsLamplit(world, thief.x, thief.y)) return { text: `HIDDEN IN SHADOW${darts}`, tone: 'safe' };
  return { text: `${thief.crouching ? 'IN THE LIGHT · CROUCHED' : 'IN THE LIGHT'}${darts}`, tone: 'warn' };
}

/** A tag of one or two lines near (ax, ay) on screen, with a leader line back to it; null if no room. */
function placeTag(context, world, ax, ay, text, sub, tone, reach = 34) {
  // A fresh callout makes the tag a headline: heavy enough to read on a thumbnail.
  const big = Boolean(sub);
  const head = big ? `900 52px ${SANS}` : `bold 20px ${SANS}`;
  const small = `bold 20px ${SANS}`;
  context.font = head;
  let w = context.measureText(text).width + 30;
  if (sub) {
    context.font = small;
    w = Math.max(w, context.measureText(sub).width + 30);
  }
  const h = big ? 92 : 30;
  const spots = [
    [ax - w / 2, ay - reach - h], [ax - w / 2, ay + reach], [ax + reach, ay - h / 2], [ax - reach - w, ay - h / 2],
    [ax + reach * 0.6, ay - reach - h], [ax - w - reach * 0.6, ay - reach - h], [ax + reach * 0.6, ay + reach], [ax - w - reach * 0.6, ay + reach],
    [ax - w / 2, ay - reach * 2.2 - h], [ax - w / 2, ay + reach * 2.2],
    [ax - w / 2, ay - reach * 3.6 - h], [ax - w / 2, ay + reach * 3.6], [ax - w / 2, ay - reach * 5 - h], [ax - w / 2, ay + reach * 5],
  ];
  const top = CAMERA.screenTop + 4;
  const bottom = CAMERA.screenBottom - 4;
  const spot = spots
    .map(([x, y]) => [Math.max(6, Math.min(VIEW.width - w - 6, x)), y])
    .find(([x, y]) => y > top && y + h < bottom && labelSpotClear(world, x, y, w, h, 20));
  if (!spot) return null;
  const [x, y] = spot;
  world.screenLabels.push({ x, y, w, h });
  const colour = COLOURS[tone];
  // The leader: from the tag's nearest edge to the piece it names.
  const lx = Math.max(x, Math.min(x + w, ax));
  const ly = Math.max(y, Math.min(y + h, ay));
  context.strokeStyle = colour;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(lx, ly);
  context.lineTo(ax + Math.sign(lx - ax) * Math.min(14, Math.abs(lx - ax)), ay + Math.sign(ly - ay) * Math.min(14, Math.abs(ly - ay)));
  context.stroke();
  context.fillStyle = 'rgba(6,8,18,0.88)';
  context.fillRect(x, y, w, h);
  context.fillStyle = colour;
  context.fillRect(x, y, 4, h);
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = head;
  context.fillText(text, x + 14, y + (big ? 54 : 22));
  if (sub) {
    context.font = small;
    context.fillStyle = '#d8def4';
    context.fillText(sub, x + 14, y + 80);
  }
  return { x, y, w, h };
}

/** Whether a screen point is inside the play band, with a margin. */
function onScreen(p, margin = 20) {
  return p.x > margin && p.x < VIEW.width - margin && p.y > CAMERA.screenTop + margin && p.y < CAMERA.screenBottom - margin;
}

/** The callout's words, shown under the piece it names while it is fresh. */
function calloutFor(world, key) {
  const callout = world.callout;
  if (!callout || callout.age > CALLOUT_SECONDS) return null;
  return callout.key === key ? callout.text : null;
}

export function drawMomentLabels(context, world) {
  const camera = world.camera;
  if (camera.plan > 0.4) return;
  world.screenLabels ??= [];
  context.save();
  context.globalAlpha = Math.min(1, (0.4 - camera.plan) / 0.2);
  const thief = world.thief;

  // In a near miss, the nearest spot out of his sight, ringed on the floor with an arrow from her.
  const you = worldToScreen(camera, thief.x, thief.y);
  const watcher = thief.onRoof ? null : watchingGuard(world);
  const spot = watcher && watcher.state !== 'chasing' ? findBreakSightSpot(world, watcher) : null;
  if (spot) {
    const p = worldToScreen(camera, spot.x, spot.y);
    const pulse = 0.75 + 0.25 * Math.sin(world.time * 8);
    context.strokeStyle = `rgba(125,255,180,${pulse})`;
    context.lineWidth = 3;
    context.setLineDash([7, 5]);
    context.beginPath();
    context.moveTo(you.x + (p.x - you.x) * 0.25, you.y + (p.y - you.y) * 0.25);
    context.lineTo(p.x, p.y);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.arc(p.x, p.y, 16, 0, Math.PI * 2);
    context.stroke();
  }

  // The thief first: her state is the one the player reads.
  const mine = thiefWords(world);
  const thiefCall = calloutFor(world, 'nearMiss') ?? calloutFor(world, 'recovered') ?? calloutFor(world, 'roof') ?? calloutFor(world, 'tunnel');
  placeTag(context, world, you.x, you.y, mine.text, thiefCall, mine.tone, 30);
  if (spot) {
    const p = worldToScreen(camera, spot.x, spot.y);
    world.screenLabels.push({ x: p.x - 18, y: p.y - 18, w: 36, h: 36 });
    placeTag(context, world, p.x, p.y, 'BREAK SIGHT HERE', null, 'safe', 26);
  }

  // Each guard in view, nearest the thief first, with what he is doing and his number.
  const guards = world.guards
    .map((guard) => ({ guard, at: worldToScreen(camera, guard.x, guard.y) }))
    .filter(({ at }) => onScreen(at))
    .sort((a, b) => Math.hypot(a.at.x - you.x, a.at.y - you.y) - Math.hypot(b.at.x - you.x, b.at.y - you.y));
  for (const { guard, at } of guards) {
    const words = guardWords(guard, world);
    const heard = guard.moving && !hasLineOfSight(thief.x, thief.y, guard.x, guard.y, world.sightBlockers);
    const call = guard.state === 'asleep' ? calloutFor(world, guard.found ? 'alarm' : 'asleep') : heard ? calloutFor(world, 'footsteps') : null;
    placeTag(context, world, at.x, at.y, words.text, call, words.tone, 32);
  }

  // Where a searching guard last saw her: a cross on the floor, named.
  for (const guard of world.guards) {
    if (!(guard.state === 'investigating' || guard.state === 'noticed') || !guard.lastSeen) continue;
    const p = worldToScreen(camera, guard.lastSeen.x, guard.lastSeen.y);
    if (!onScreen(p) || Math.hypot(p.x - you.x, p.y - you.y) < 30) continue;
    context.strokeStyle = COLOURS.warn;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(p.x - 9, p.y - 9);
    context.lineTo(p.x + 9, p.y + 9);
    context.moveTo(p.x + 9, p.y - 9);
    context.lineTo(p.x - 9, p.y + 9);
    context.stroke();
    placeTag(context, world, p.x, p.y, 'LAST SEEN', null, 'warn', 22);
  }

  // Footsteps of a guard she cannot see: the newest ring of his, named.
  for (const guard of world.guards) {
    if (!guard.moving || hasLineOfSight(thief.x, thief.y, guard.x, guard.y, world.sightBlockers)) continue;
    const ring = [...(world.ripples ?? [])].reverse().find((r) => !r.thief && r.kind === guard.kind && Math.hypot(r.x - guard.x, r.y - guard.y) < 40);
    const p = ring && worldToScreen(camera, ring.x, ring.y);
    if (!p || !onScreen(p) || Math.hypot(p.x - you.x, p.y - you.y) > 420) continue;
    placeTag(context, world, p.x, p.y, 'FOOTSTEPS', null, 'calm', 44);
    break;
  }

  // The tunnel's dark where it has come aboard, named at the train's foot.
  const bottom = worldToScreen(camera, 0, 540).y;
  for (const span of darkSpansOnScreen(world.line, camera.left, camera.right, [])) {
    const from = Math.max(0, worldToScreen(camera, span.from, 0).x);
    const to = Math.min(VIEW.width, worldToScreen(camera, span.to, 0).x);
    if (to - from < 80) continue;
    placeTag(context, world, (from + to) / 2, bottom - 30, 'TUNNEL · LIGHTS OUT', calloutFor(world, 'tunnel') ? 'EVERY TUNNEL PUTS THEIR LIGHTS OUT' : null, 'dark', 20);
  }
  context.restore();
}
