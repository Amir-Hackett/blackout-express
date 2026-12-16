// Light and dark, drawn so the player can see what is safe. A night shade lies over everything,
// much deeper inside a tunnel; each burning lamp cuts a warm pool out of it, shaped by real cast
// shadows; matches and the inspector's torch cut their own. Then the guards' cones are laid on top
// in gold, turning orange and red as a guard grows suspicious, each one cut off by cover.
import { LAMP, LAYOUT, VIEW } from './tuning-numbers.js';
import { darkSpansOnScreen, isDarkAt } from './tunnel-darkness.js';
import { castSightRay } from './cover-blocks-sight.js';
import { lampIsLit } from './lamp-snuffer.js';
import { castVisionCone } from './vision-cones.js';
import { coneHalfAngleOf, coneIsLit, coneReachOf } from './guard-awareness-states.js';

const LAMP_RAYS = 120;

/** The lamp's lit area as a polygon, recast only when something solid has moved. */
function lampLightPolygon(lamp, world) {
  if (lamp.poly && lamp.polyVersion === world.blockersVersion) return lamp.poly;
  const points = [];
  for (let index = 0; index < LAMP_RAYS; index += 1) {
    const angle = (index / LAMP_RAYS) * Math.PI * 2;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const reach = castSightRay(lamp.x, lamp.y, dx, dy, LAMP.radius, world.sightBlockers);
    points.push(lamp.x + dx * Math.min(LAMP.radius, reach + 3), lamp.y + dy * Math.min(LAMP.radius, reach + 3));
  }
  lamp.poly = points;
  lamp.polyVersion = world.blockersVersion;
  return points;
}

function tracePolygon(context, points) {
  context.beginPath();
  context.moveTo(points[0], points[1]);
  for (let index = 2; index < points.length; index += 2) context.lineTo(points[index], points[index + 1]);
  context.closePath();
}

/** The colour a guard's cone takes for his state: gold on his round, to red when he gives chase. */
export function coneColourFor(guard) {
  if (guard.traits.torch && guard.tunnel) return [200, 225, 255];
  switch (guard.state) {
    case 'chasing':
      return [240, 60, 50];
    case 'searching':
      return [245, 110, 40];
    case 'investigating':
      return [250, 140, 40];
    case 'noticed':
      return [255, 170, 50];
    default:
      return [255, 204, 90];
  }
}

/** Paint the shade layer: night, tunnels, and the holes every light source cuts. */
function paintShade(shade, world) {
  const { stripBottom, hudTop } = LAYOUT;
  shade.globalCompositeOperation = 'source-over';
  shade.clearRect(0, 0, VIEW.width, VIEW.height);
  shade.fillStyle = 'rgba(8,14,40,0.40)';
  shade.fillRect(0, stripBottom, VIEW.width, hudTop - stripBottom);
  for (const span of darkSpansOnScreen(world.line, 0, VIEW.width, [])) {
    const gradientWidth = 24;
    shade.fillStyle = 'rgba(3,5,16,0.64)';
    shade.fillRect(span.from, stripBottom, span.to - span.from, hudTop - stripBottom);
    // A soft edge where the dark meets the light, sweeping along the train.
    for (const [edge, dir] of [[span.from, -1], [span.to, 1]]) {
      const g = shade.createLinearGradient(edge, 0, edge + dir * gradientWidth, 0);
      g.addColorStop(0, 'rgba(3,5,16,0.5)');
      g.addColorStop(1, 'rgba(3,5,16,0)');
      shade.fillStyle = g;
      shade.fillRect(Math.min(edge, edge + dir * gradientWidth), stripBottom, gradientWidth, hudTop - stripBottom);
    }
  }
  shade.globalCompositeOperation = 'destination-out';
  for (const lamp of world.train.lamps) {
    if (!lampIsLit(lamp)) continue;
    const g = shade.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, LAMP.radius);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    shade.fillStyle = g;
    tracePolygon(shade, lampLightPolygon(lamp, world));
    shade.fill();
  }
  for (const guard of world.guards) {
    if (guard.match) {
      const g = shade.createRadialGradient(guard.x, guard.y, 2, guard.x, guard.y, 84);
      g.addColorStop(0, 'rgba(0,0,0,0.9)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      shade.fillStyle = g;
      shade.beginPath();
      shade.arc(guard.x, guard.y, 84, 0, Math.PI * 2);
      shade.fill();
    }
    if (guard.traits.torch && guard.cone.length > 2 && guard.tunnel) {
      shade.fillStyle = 'rgba(0,0,0,0.75)';
      tracePolygon(shade, guard.cone);
      shade.fill();
    }
  }
  // Light from the windows of lit carriages falls on the ground outside.
  for (const car of world.train.cars) {
    if (isDarkAt(car.x + car.length / 2, world.line)) continue;
    shade.fillStyle = 'rgba(0,0,0,0.35)';
    const count = Math.floor((car.length - 60) / 52);
    const step = (car.length - 60) / count;
    for (let index = 0; index < count; index += 1) {
      const x = car.x + 30 + index * step + step / 2 - 16;
      if (isDarkAt(x, world.line)) continue;
      shade.beginPath();
      shade.moveTo(x, LAYOUT.trainTop);
      shade.lineTo(x + 32, LAYOUT.trainTop);
      shade.lineTo(x + 46, LAYOUT.trainTop - 46);
      shade.lineTo(x - 14, LAYOUT.trainTop - 46);
      shade.closePath();
      shade.moveTo(x, LAYOUT.trainBottom);
      shade.lineTo(x + 32, LAYOUT.trainBottom);
      shade.lineTo(x + 46, LAYOUT.trainBottom + 46);
      shade.lineTo(x - 14, LAYOUT.trainBottom + 46);
      shade.closePath();
      shade.fill();
    }
  }
  shade.globalCompositeOperation = 'source-over';
}

/** Lay the shade over the scene, then warm the lamplit pools and the window spill. */
export function drawDarknessAndLamplight(context, shadeCanvas, shade, world, view) {
  paintShade(shade, world);
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.drawImage(shadeCanvas, 0, 0);
  context.restore();
  context.save();
  context.globalCompositeOperation = 'lighter';
  for (const lamp of world.train.lamps) {
    if (!lampIsLit(lamp)) continue;
    const g = context.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, LAMP.radius);
    g.addColorStop(0, 'rgba(255,190,90,0.30)');
    g.addColorStop(1, 'rgba(255,170,60,0)');
    context.fillStyle = g;
    tracePolygon(context, lampLightPolygon(lamp, world));
    context.fill();
  }
  for (const guard of world.guards) {
    if (!guard.match) continue;
    const flicker = 0.85 + 0.15 * Math.sin(world.time * 23 + guard.x);
    const g = context.createRadialGradient(guard.x, guard.y, 1, guard.x, guard.y, 84 * flicker);
    g.addColorStop(0, 'rgba(255,170,70,0.45)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    context.fillStyle = g;
    context.beginPath();
    context.arc(guard.x, guard.y, 84, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  void view;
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
  const spans = darkSpansOnScreen(world.line, -10, VIEW.width + 10, []);
  context.beginPath();
  let from = -10;
  for (const span of spans) {
    if (span.from > from) context.rect(from, 0, span.from - from, VIEW.height);
    from = Math.max(from, span.to);
  }
  if (from < VIEW.width + 10) context.rect(from, 0, VIEW.width + 10 - from, VIEW.height);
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
  {
    const reach = coneReachOf(guard, world.alert);
    const [r, g, b] = coneColourFor(guard);
    const gradient = context.createRadialGradient(guard.x, guard.y, 6, guard.x, guard.y, reach);
    gradient.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
    gradient.addColorStop(0.7, `rgba(${r},${g},${b},0.26)`);
    gradient.addColorStop(1, `rgba(${r},${g},${b},0.06)`);
    context.fillStyle = gradient;
    tracePolygon(context, guard.cone);
    context.fill();
    context.strokeStyle = `rgba(${r},${g},${b},0.75)`;
    context.lineWidth = 1.5;
    context.stroke();
  }
}
