// The dark made readable rather than empty: inside a tunnel the cover and walls catch a cool blue
// edge of light, sparks fly at the wheels, and the tunnel's stone courses slide past the windows.
// Art only; what is lit or dark is decided in lighting-shows-what-is-safe.js.
import { LAYOUT } from './tuning-numbers.js';
import { darkSpansOnScreen } from './tunnel-darkness.js';
import { box, disc } from './paint-helpers.js';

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
