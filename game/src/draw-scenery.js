// The country the train runs through, seen from above and scrolling past: moonlit ground, the
// neighbouring track's rails and sleepers, telegraph poles, pines, blowing snow, and the mountains
// the tunnels run through, with a stone portal at each tunnel mouth.
import { LAYOUT, VIEW } from './tuning-numbers.js';
import { darkSpansOnScreen } from './tunnel-darkness.js';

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
  return GROUNDS[world.level.id] ?? GROUNDS.sleeper;
}

function drawGround(context, world, ground) {
  const { stripBottom, hudTop } = LAYOUT;
  context.fillStyle = ground.base;
  context.fillRect(0, stripBottom, VIEW.width, hudTop - stripBottom);
  const travelled = world.line.travelled;
  // Drifts, tussocks or ripples, scrolling with the ground.
  const spacing = 46;
  const first = Math.floor((travelled - LAYOUT.frontX) / spacing) - 2;
  for (let k = first; k < first + Math.ceil(VIEW.width / spacing) + 4; k += 1) {
    const x = sceneryX(k, spacing, travelled);
    for (let row = 0; row < 7; row += 1) {
      const h = hash(k * 7 + row);
      const y = stripBottom + 10 + row * 92 + h * 60;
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
  // The neighbouring line, below the train.
  const railTop = 610;
  const railBottom = 650;
  context.fillStyle = '#4a3a30';
  const spacing = 22;
  const shift = travelled % spacing;
  for (let x = -spacing - shift; x < VIEW.width + spacing; x += spacing) context.fillRect(x, railTop - 8, 10, railBottom - railTop + 16);
  context.fillStyle = '#9aa3b5';
  context.fillRect(0, railTop - 2, VIEW.width, 4);
  context.fillRect(0, railBottom - 2, VIEW.width, 4);
  // The train's own line, seen beyond the ends of the train.
  const span = world.train.span;
  for (const [from, to] of [[0, span.left], [span.right, VIEW.width]]) {
    if (to <= from) continue;
    context.save();
    context.beginPath();
    context.rect(from, LAYOUT.trainTop, to - from, LAYOUT.trainBottom - LAYOUT.trainTop);
    context.clip();
    context.fillStyle = '#4a3a30';
    for (let x = -spacing - shift; x < VIEW.width + spacing; x += spacing) context.fillRect(x, 340, 10, 96);
    context.fillStyle = '#aab3c4';
    context.fillRect(from, 352, to - from, 4);
    context.fillRect(from, 420, to - from, 4);
    context.restore();
  }
}

function drawPolesAndPines(context, world, ground) {
  const travelled = world.line.travelled;
  const poleSpacing = 240;
  const first = Math.floor((travelled - LAYOUT.frontX) / poleSpacing) - 1;
  context.strokeStyle = 'rgba(30,30,40,0.7)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(0, 196);
  context.lineTo(VIEW.width, 196);
  context.moveTo(0, 202);
  context.lineTo(VIEW.width, 202);
  context.stroke();
  for (let k = first; k < first + 8; k += 1) {
    const px = sceneryX(k, poleSpacing, travelled);
    context.fillStyle = '#2b2420';
    context.fillRect(px - 3, 188, 6, 22);
    context.fillRect(px - 12, 194, 24, 4);
  }
  // Pines in both bands, in loose clumps.
  const pineSpacing = 70;
  const pf = Math.floor((travelled - LAYOUT.frontX) / pineSpacing) - 2;
  for (let k = pf; k < pf + Math.ceil(VIEW.width / pineSpacing) + 5; k += 1) {
    const h = hash(k * 3.1);
    if (h < 0.45) continue;
    const band = hash(k * 5.7) > 0.5;
    const y = band ? 104 + hash(k) * 70 : 668 + hash(k * 2) * 40;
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
    context.fillStyle = 'rgba(220,230,250,0.55)';
    context.beginPath();
    context.arc(x - r * 0.2, y - r * 0.2, r * 0.35, 0, Math.PI * 2);
    context.fill();
  }
}

/** The ridge line of a mountain edge at track position p, repeatable as the train moves. */
function ridge(p) {
  return Math.sin(p * 0.031) * 14 + Math.sin(p * 0.083 + 1.3) * 7 + Math.sin(p * 0.17) * 3;
}

/** Each tunnel's mountain over the scenery bands, its rock, and the stone portals at both mouths. */
export function drawTunnelMountains(context, world) {
  const spans = darkSpansOnScreen(world.line, -200, VIEW.width + 200, world.scratchSpans ?? (world.scratchSpans = []));
  const { stripBottom, hudTop, trainTop, trainBottom } = LAYOUT;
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
    for (const mouth of [span.x0, span.x1]) {
      if (mouth < -80 || mouth > VIEW.width + 80) continue;
      drawTunnelPortal(context, mouth);
    }
  }
}

/** A stone portal across the line at screen x: dressed blocks either side and a rim over the train. */
function drawTunnelPortal(context, x) {
  const { trainTop, trainBottom } = LAYOUT;
  context.fillStyle = '#5b5866';
  context.fillRect(x - 9, trainTop - 70, 18, 66);
  context.fillRect(x - 9, trainBottom + 4, 18, 66);
  context.strokeStyle = '#2a2833';
  context.lineWidth = 2;
  for (let y = trainTop - 66; y < trainTop - 4; y += 14) context.strokeRect(x - 9, y, 18, 14);
  for (let y = trainBottom + 4; y < trainBottom + 70; y += 14) context.strokeRect(x - 9, y, 18, 14);
}

/** The portal's arch seen over the train: a faint stone band, drawn after the train. */
export function drawPortalArchesOverTrain(context, world) {
  const spans = darkSpansOnScreen(world.line, -40, VIEW.width + 40, world.scratchSpans ?? (world.scratchSpans = []));
  for (const span of spans) {
    for (const x of [span.x0, span.x1]) {
      if (x < -20 || x > VIEW.width + 20) continue;
      context.fillStyle = 'rgba(70,68,82,0.55)';
      context.fillRect(x - 5, LAYOUT.trainTop - 4, 10, LAYOUT.trainBottom - LAYOUT.trainTop + 8);
      context.fillStyle = 'rgba(160,150,170,0.35)';
      context.fillRect(x - 1, LAYOUT.trainTop - 4, 2, LAYOUT.trainBottom - LAYOUT.trainTop + 8);
    }
  }
}

/** Snow blowing past (on snowy levels) or a little drifting mist, over everything outside. */
export function drawBlowingSnow(context, world) {
  const ground = groundFor(world);
  const t = world.time;
  context.fillStyle = ground.snow ? 'rgba(235,240,255,0.7)' : 'rgba(200,210,230,0.18)';
  const count = ground.snow ? 90 : 30;
  for (let k = 0; k < count; k += 1) {
    const h = hash(k + 0.5);
    const speed = 260 + h * 220;
    const x = VIEW.width - ((h * 5000 + t * speed) % (VIEW.width + 40)) + 20;
    const y = LAYOUT.stripBottom + ((hash(k * 9.3) * 700 + Math.sin(t * 0.7 + k) * 20) % (LAYOUT.hudTop - LAYOUT.stripBottom));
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
