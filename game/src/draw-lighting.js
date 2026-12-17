// Light and dark: a night shade, deeper in a tunnel, with warm pools cut out by lit lamps (shadowed
// by cover), matches and torches; then each guard's gold cone, reddening as he grows suspicious.
import { LAMP, LAYOUT } from './tuning-numbers.js';
import { darkSpansOnScreen, isDarkAt } from './tunnel-darkness.js';
import { castSightRay } from './cover-blocks-sight.js';
import { lampIsLit } from './lamp-snuffer.js';
import { castVisionCone } from './vision-cones.js';
import { coneHalfAngleOf, coneIsLit, coneReachOf } from './guard-awareness-states.js';
import { box, disc } from './paint-helpers.js';

const LAMP_RAYS = 120;

/** The lamp's lit area as a polygon, recast only when something solid has moved. */
function lampLightPolygon(lamp, world) {
  if (lamp.poly && lamp.polyVersion === world.blockersVersion) return lamp.poly;
  const points = [];
  for (let index = 0; index < LAMP_RAYS; index += 1) {
    const angle = (index / LAMP_RAYS) * Math.PI * 2;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const radius = lamp.radius ?? LAMP.radius;
    const reach = castSightRay(lamp.x, lamp.y, dx, dy, radius, world.sightBlockers);
    points.push(lamp.x + dx * Math.min(radius, reach + 3), lamp.y + dy * Math.min(radius, reach + 3));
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
  const camera = world.camera;
  const stripBottom = camera.top;
  const hudTop = camera.bottom;
  shade.globalCompositeOperation = 'source-over';
  shade.save();
  shade.setTransform(1, 0, 0, 1, 0, 0);
  shade.clearRect(0, 0, shade.canvas.width, shade.canvas.height);
  shade.restore();
  shade.fillStyle = 'rgba(8,14,40,0.40)';
  shade.fillRect(camera.left, stripBottom, camera.width, hudTop - stripBottom);
  for (const span of darkSpansOnScreen(world.line, camera.left, camera.right, [])) {
    const gradientWidth = 24;
    shade.fillStyle = 'rgba(3,5,16,0.52)';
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
    const g = shade.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, lamp.radius ?? LAMP.radius);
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
  shade.fillStyle = 'rgba(0,0,0,0.5)';
  for (const x of litWindows(world)) {
    traceWindowSpill(shade, x);
    shade.fill();
  }
  shade.globalCompositeOperation = 'source-over';
}

/** The left edge of every window whose carriage stretch is out of the tunnel. */
function litWindows(world) {
  const out = [];
  for (const car of world.train.cars) {
    const count = Math.floor((car.length - 60) / 52);
    const step = (car.length - 60) / count;
    for (let index = 0; index < count; index += 1) {
      const x = car.x + 30 + index * step + step / 2 - 16;
      if (!isDarkAt(x + 16, world.line)) out.push(x);
    }
  }
  return out;
}

/** The trapezoid of light a window throws on the ground, on both sides of the train. */
function traceWindowSpill(context, x) {
  const { trainTop, trainBottom } = LAYOUT;
  context.beginPath();
  context.moveTo(x, trainTop);
  context.lineTo(x + 32, trainTop);
  context.lineTo(x + 50, trainTop - 58);
  context.lineTo(x - 18, trainTop - 58);
  context.closePath();
  context.moveTo(x, trainBottom);
  context.lineTo(x + 32, trainBottom);
  context.lineTo(x + 50, trainBottom + 58);
  context.lineTo(x - 18, trainBottom + 58);
  context.closePath();
}

/**
 * The dark made readable rather than empty: inside a tunnel the cover and walls catch a cool blue
 * edge of light, sparks fly at the wheels, and the tunnel's stone courses slide past the windows.
 */
export function drawDarkEdgesAndSparks(context, world) {
  const camera = world.camera;
  const spans = darkSpansOnScreen(world.line, camera.left, camera.right, []);
  if (spans.length === 0) return;
  const { trainTop, trainBottom } = LAYOUT;
  const travelled = world.line.travelled;
  context.save();
  context.beginPath();
  for (const span of spans) context.rect(span.from, camera.top, span.to - span.from, camera.height);
  context.clip();
  // Tunnel lining: stone courses close beside the train, sliding past at the train's speed.
  for (const [top, bottom] of [[trainTop - 34, trainTop - 4], [trainBottom + 4, trainBottom + 34]]) {
    box(context, '#10131f', camera.left, top, camera.width, bottom - top);
    context.strokeStyle = 'rgba(120,150,220,0.28)';
    context.lineWidth = 1.5;
    context.beginPath();
    for (let y = top; y <= bottom; y += 10) {
      context.moveTo(camera.left, y);
      context.lineTo(camera.right, y);
    }
    const spacing = 34;
    const shift = travelled % spacing;
    for (let x = camera.left - shift - spacing; x < camera.right + spacing; x += spacing) {
      for (let y = top, row = 0; y < bottom; y += 10, row += 1) {
        const jx = x + (row % 2) * spacing / 2;
        context.moveTo(jx, y);
        context.lineTo(jx, Math.min(bottom, y + 10));
      }
    }
    context.stroke();
  }
  // Cool edge light on everything solid, so the room stays legible in the dark.
  context.strokeStyle = 'rgba(130,170,255,0.5)';
  context.lineWidth = 1.5;
  for (const r of world.train.cover) context.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  context.strokeStyle = 'rgba(130,170,255,0.3)';
  for (const r of world.train.walls) if (r.kind !== 'rail') context.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  // Sparks under the wheels: each bogie throws a few, flickering with the time.
  for (const car of world.train.cars) {
    for (const bx of [car.x + 46, car.x + car.length - 46]) {
      for (const y of [trainTop - 3, trainBottom + 3]) {
        for (let k = 0; k < 3; k += 1) {
          const n = Math.sin(world.time * 37 + bx * 0.7 + y + k * 2.1);
          if (n < 0.2) continue;
          disc(context, `rgba(255,${170 + Math.round(n * 60)},90,${0.5 + n * 0.4})`, bx - 6 - k * 9 - n * 8, y + (y < 388 ? -n * 5 : n * 5), 1.4 + n);
        }
      }
    }
  }
  context.restore();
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
    const g = context.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, lamp.radius ?? LAMP.radius);
    g.addColorStop(0, 'rgba(255,190,90,0.30)');
    g.addColorStop(1, 'rgba(255,170,60,0)');
    context.fillStyle = g;
    tracePolygon(context, lampLightPolygon(lamp, world));
    context.fill();
  }
  context.fillStyle = 'rgba(255,184,90,0.16)';
  for (const x of litWindows(world)) {
    traceWindowSpill(context, x);
    context.fill();
  }
  for (const guard of world.guards) {
    if (!guard.match) continue;
    const flicker = 0.85 + 0.15 * Math.sin(world.time * 23 + guard.x);
    const g = context.createRadialGradient(guard.x, guard.y, 1, guard.x, guard.y, 84 * flicker);
    g.addColorStop(0, 'rgba(255,170,70,0.45)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    disc(context, g, guard.x, guard.y, 84);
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
  {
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
  }
}
