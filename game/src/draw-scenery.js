// The country scrolling past below: moonlit ground, the next track, poles, pines, snow, and the
// mountains the tunnels run through, with a stone portal at each mouth.
import { LAYOUT } from './tuning-numbers.js';
import { darkSpansOnScreen } from './tunnel-darkness.js';
import { box, disc } from './paint-helpers.js';

const GROUNDS = {
  sleeper: { base: '#6f7f9f', speck: '#a9b8d6', accent: '#56657f', pine: '#1d2b2a', snow: true },
  dining: { base: '#2c4034', speck: '#3e5646', accent: '#23362b', pine: '#14231a', snow: false },
  mail: { base: '#3d3848', speck: '#544c60', accent: '#312d3b', pine: '#1b2420', snow: false },
  observation: { base: '#1c3250', speck: '#2f4d73', accent: '#16283f', pine: '#15201c', snow: false, water: true },
  engine: { base: '#74839f', speck: '#b1c0db', accent: '#5a6884', pine: '#1b2827', snow: true },
};

/** A repeatable pseudo-random number for the k-th scenery item. */
function hash(k) {
  const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function groundFor(world) {
  return GROUNDS[world.level.ground ?? world.level.id] ?? GROUNDS.sleeper;
}

/** The first scenery item of a row spaced `spacing` apart that can be seen at the camera's left. */
function firstVisible(world, spacing) {
  return Math.floor((world.line.travelled - LAYOUT.frontX + world.camera.left) / spacing) - 2;
}

function drawGround(context, world, ground) {
  const camera = world.camera;
  box(context, ground.base, camera.left, camera.top, camera.width, camera.height);
  const travelled = world.line.travelled;
  // Drifts, tussocks or ripples, scrolling with the ground.
  const spacing = 46;
  const first = firstVisible(world, spacing);
  for (let k = first; k < first + Math.ceil(camera.width / spacing) + 4; k += 1) {
    const x = sceneryX(k, spacing, travelled);
    for (let row = 0; row < 8; row += 1) {
      const h = hash(k * 7 + row);
      const y = camera.top + 6 + row * 58 + h * 40;
      if (y > LAYOUT.trainTop - 6 && y < LAYOUT.trainBottom + 6) continue;
      context.fillStyle = h > 0.5 ? ground.speck : ground.accent;
      if (ground.water) context.fillRect(x + h * 30, y, 18 + h * 30, 2);
      else {
        context.beginPath();
        context.ellipse(x + h * 30, y, 10 + h * 22, 3 + h * 4, 0, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
}

/**
 * Scenery item k of a row spaced `spacing` apart, fixed to the ground: the train moves right, so
 * the ground slides left. Item k sits at track position k * spacing.
 */
function sceneryX(k, spacing, travelled) {
  return k * spacing - travelled + LAYOUT.frontX;
}

function drawRailsAndSleepers(context, world) {
  const travelled = world.line.travelled;
  const { left, right } = world.camera;
  // The neighbouring line, below the train.
  const railTop = 572;
  const railBottom = 600;
  context.fillStyle = '#4a3a30';
  const spacing = 22;
  const shift = travelled % spacing;
  const start = Math.floor(left / spacing) * spacing - spacing - shift;
  for (let x = start; x < right + spacing; x += spacing) context.fillRect(x, railTop - 8, 10, railBottom - railTop + 16);
  box(context, '#9aa3b5', left, railTop - 2, right - left, 4);
  context.fillRect(left, railBottom - 2, right - left, 4);
  // The train's own line, seen beyond the ends of the train.
  const span = world.train.span;
  for (const [from, to] of [[left, span.left], [span.right, right]]) {
    if (to <= from) continue;
    context.save();
    context.beginPath();
    context.rect(from, LAYOUT.trainTop, to - from, LAYOUT.trainBottom - LAYOUT.trainTop);
    context.clip();
    context.fillStyle = '#4a3a30';
    for (let x = start; x < right + spacing; x += spacing) context.fillRect(x, 340, 10, 96);
    box(context, '#aab3c4', from, 352, to - from, 4);
    context.fillRect(from, 420, to - from, 4);
    context.restore();
  }
}

function drawPolesAndPines(context, world, ground) {
  const travelled = world.line.travelled;
  const camera = world.camera;
  const poleSpacing = 240;
  const first = firstVisible(world, poleSpacing);
  context.strokeStyle = 'rgba(30,30,40,0.7)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(camera.left, 178);
  context.lineTo(camera.right, 178);
  context.moveTo(camera.left, 184);
  context.lineTo(camera.right, 184);
  context.stroke();
  for (let k = first; k < first + Math.ceil(camera.width / poleSpacing) + 4; k += 1) {
    const px = sceneryX(k, poleSpacing, travelled);
    box(context, '#2b2420', px - 3, 170, 6, 22);
    context.fillRect(px - 12, 176, 24, 4);
  }
  // Pines in both bands, in loose clumps.
  const pineSpacing = 70;
  const pf = firstVisible(world, pineSpacing);
  for (let k = pf; k < pf + Math.ceil(camera.width / pineSpacing) + 5; k += 1) {
    const h = hash(k * 3.1);
    if (h < 0.45) continue;
    const band = hash(k * 5.7) > 0.5;
    const y = band ? camera.top + 4 + hash(k) * 16 : camera.bottom - 6 - hash(k * 2) * 6;
    drawPine(context, sceneryX(k, pineSpacing, travelled), y, 12 + h * 12, ground);
  }
}

function drawPine(context, x, y, r, ground) {
  context.fillStyle = 'rgba(0,0,0,0.25)';
  context.beginPath();
  context.ellipse(x + r * 0.5, y + r * 0.4, r, r * 0.8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = ground.pine;
  context.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.6;
    context.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  context.closePath();
  context.fill();
  if (ground.snow) {
    disc(context, 'rgba(220,230,250,0.55)', x - r * 0.2, y - r * 0.2, r * 0.35);
  }
}

/** The ridge line of a mountain edge at track position p, repeatable as the train moves. */
function ridge(p) {
  return Math.sin(p * 0.031) * 14 + Math.sin(p * 0.083 + 1.3) * 7 + Math.sin(p * 0.17) * 3;
}

/** Each tunnel's mountain over the scenery bands, its rock, and the stone portals at both mouths. */
export function drawTunnelMountains(context, world) {
  const camera = world.camera;
  const spans = darkSpansOnScreen(world.line, camera.left - 200, camera.right + 200, world.scratchSpans ?? (world.scratchSpans = []));
  const { trainTop, trainBottom } = LAYOUT;
  const stripBottom = camera.top;
  const hudTop = camera.bottom;
  for (const span of spans) {
    const left = span.x0 - 60;
    const right = span.x1 + 60;
    for (const [top, bottom] of [[stripBottom, trainTop - 2], [trainBottom + 2, hudTop]]) {
      context.fillStyle = '#1a1c26';
      context.beginPath();
      context.moveTo(left + ridge(top + span.x0 * 0) , top);
      for (let y = top; y <= bottom; y += 8) context.lineTo(span.x0 - 40 + ridge(y + world.line.travelled * 0 + span.x1) * 1.4, y);
      for (let y = bottom; y >= top; y -= 8) context.lineTo(span.x1 + 40 - ridge(y * 1.3 + span.x0) * 1.4, y);
      context.closePath();
      context.fill();
      // Rock strata and a few ledges of snow.
      context.strokeStyle = 'rgba(120,130,160,0.16)';
      context.lineWidth = 2;
      for (let y = top + 14; y < bottom; y += 26) {
        context.beginPath();
        context.moveTo(Math.max(left, span.x0 - 20), y);
        for (let x = span.x0 - 20; x < span.x1 + 20; x += 30) context.lineTo(x, y + ridge(x * 0.7 + y) * 0.5);
        context.stroke();
      }
    }
    for (const [mouth, outward] of [[span.x0, -1], [span.x1, 1]]) {
      if (mouth < camera.left - 120 || mouth > camera.right + 120) continue;
      drawTunnelPortal(context, mouth, outward, stripBottom, hudTop);
    }
  }
}

/**
 * A built stone portal across the line at x, seen from above: a thick face wall of dressed blocks
 * in courses on both sides of the train, buttresses at its outer ends, and a coping along its top.
 * `outward` is the side facing open country.
 */
function drawTunnelPortal(context, x, outward, top, bottom) {
  const { trainTop, trainBottom } = LAYOUT;
  const depth = 30;
  const face = outward > 0 ? x : x - depth;
  for (const [y0, y1] of [[top, trainTop - 2], [trainBottom + 2, bottom]]) {
    box(context, '#615d6c', face, y0, depth, y1 - y0);
    // Coursed blocks, alternate courses offset by half a block.
    context.strokeStyle = '#2c2a35';
    context.lineWidth = 1.5;
    for (let y = y0, row = 0; y < y1; y += 12, row += 1) {
      context.strokeRect(face, y, depth, 12);
      const joint = face + (row % 2 === 0 ? depth / 2 : depth / 3);
      context.beginPath();
      context.moveTo(joint, y);
      context.lineTo(joint, Math.min(y1, y + 12));
      context.stroke();
    }
    // Coping on the outer face, catching the moon.
    box(context, '#9a96a8', outward > 0 ? face + depth - 4 : face, y0, 4, y1 - y0);
  }
  // Voussoirs: the arch ring framing the train, its keystone at the middle.
  const ring = outward > 0 ? face + depth - 6 : face;
  for (let y = trainTop - 2, k = 0; y < trainBottom + 2; y += 19, k += 1) {
    box(context, k % 2 === 0 ? 'rgba(122,117,136,0.85)' : 'rgba(98,94,110,0.85)', ring, y, 6, 18);
  }
  box(context, '#b9b2c4', ring - 2, LAYOUT.aisleY - 12, 10, 24);
}

/** The portal's arch seen over the train: a faint stone band, drawn after the train. */
export function drawPortalArchesOverTrain(context, world) {
  const camera = world.camera;
  const spans = darkSpansOnScreen(world.line, camera.left - 40, camera.right + 40, world.scratchSpans ?? (world.scratchSpans = []));
  for (const span of spans) {
    for (const x of [span.x0, span.x1]) {
      if (x < camera.left - 20 || x > camera.right + 20) continue;
      box(context, 'rgba(70,68,82,0.55)', x - 5, LAYOUT.trainTop - 4, 10, LAYOUT.trainBottom - LAYOUT.trainTop + 8);
      box(context, 'rgba(160,150,170,0.35)', x - 1, LAYOUT.trainTop - 4, 2, LAYOUT.trainBottom - LAYOUT.trainTop + 8);
    }
  }
}

/**
 * Snow blowing past (on snowy levels) or a little drifting mist: only over open country, never
 * inside a tunnel or its rock, and never inside the open carriages.
 */
export function drawBlowingSnow(context, world) {
  const ground = groundFor(world);
  const camera = world.camera;
  const t = world.time;
  const spans = darkSpansOnScreen(world.line, camera.left - 80, camera.right + 80, []);
  const train = world.train.span;
  context.fillStyle = ground.snow ? 'rgba(235,240,255,0.7)' : 'rgba(200,210,230,0.18)';
  const count = ground.snow ? 80 : 26;
  for (let k = 0; k < count; k += 1) {
    const h = hash(k + 0.5);
    const speed = 260 + h * 220;
    const x = camera.right - ((h * 5000 + t * speed) % (camera.width + 40)) + 20;
    const y = camera.top + ((hash(k * 9.3) * 700 + Math.sin(t * 0.7 + k) * 20) % camera.height);
    if (y > LAYOUT.trainTop - 4 && y < LAYOUT.trainBottom + 4 && x > train.left && x < train.right) continue;
    if (spans.some((span) => x > span.x0 - 70 && x < span.x1 + 70)) continue;
    const size = ground.snow ? 1 + h * 2 : 1.5;
    context.fillRect(x, y, size * 2.2, size);
  }
}

export function drawScenery(context, world) {
  const ground = groundFor(world);
  drawGround(context, world, ground);
  drawRailsAndSleepers(context, world);
  drawPolesAndPines(context, world, ground);
  drawTunnelMountains(context, world);
}
