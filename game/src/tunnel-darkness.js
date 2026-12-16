// The line's tunnels and where their darkness lies on the train. The train's front has travelled
// `travelled` pixels; a point at screen x is (frontX - x) pixels behind the front, so darkness
// enters at the engine and sweeps to the rear at the train's own speed, and leaves the same way.
import { TRAIN_SPEED } from './tuning-numbers.js';

/** The level's tunnels as track spans, repeated every `cycle` seconds far enough to outlast any run. */
export function layTunnelsAlongLine(level, repeats = 8) {
  const spans = [];
  for (let round = 0; round < repeats; round += 1) {
    for (const tunnel of level.tunnels) {
      const start = (tunnel.at + round * level.cycle) * TRAIN_SPEED;
      spans.push({ start, end: start + tunnel.dark * TRAIN_SPEED, seconds: tunnel.dark });
    }
  }
  return spans;
}

/** How far along the line the point at screen x is. */
export function trackPositionAt(x, travelled, frontX) {
  return travelled - (frontX - x);
}

/** True while the point at screen x is inside a tunnel. */
export function isDarkAt(x, line) {
  const at = trackPositionAt(x, line.travelled, line.frontX);
  for (const span of line.spans) {
    if (at >= span.start && at < span.end) return true;
    if (span.start > at) break;
  }
  return false;
}

/** The screen x ranges inside tunnels right now, between `left` and `right`. */
export function darkSpansOnScreen(line, left, right, out = []) {
  out.length = 0;
  for (const span of line.spans) {
    // Screen x where the track position equals span.start (the dark's rear edge, sweeping back
    // along the train) and span.end (where the light returns, behind the engine as it leaves).
    const x0 = span.start - line.travelled + line.frontX;
    const x1 = span.end - line.travelled + line.frontX;
    if (x1 < left) continue;
    if (x0 > right) break;
    out.push({ from: Math.max(left, x0), to: Math.min(right, x1), mouthLeft: x0 >= left, mouthRight: x1 <= right, x0, x1 });
  }
  return out;
}

/**
 * For the point at screen x: seconds until the dark reaches it and how long it lasts, or, inside a
 * tunnel, seconds until the light comes back.
 */
export function tunnelForecastAt(x, line) {
  const at = trackPositionAt(x, line.travelled, line.frontX);
  for (const span of line.spans) {
    if (at >= span.end) continue;
    if (at >= span.start) return { inside: true, seconds: (span.end - at) / TRAIN_SPEED, length: span.seconds };
    return { inside: false, seconds: (span.start - at) / TRAIN_SPEED, length: span.seconds };
  }
  return { inside: false, seconds: Infinity, length: 0 };
}

export function createLine(level, frontX) {
  return { spans: layTunnelsAlongLine(level), travelled: 0, frontX };
}

export function advanceLine(line, dt) {
  line.travelled += TRAIN_SPEED * dt;
}
