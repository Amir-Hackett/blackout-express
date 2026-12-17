// While Wren is up top, the roofs are drawn over the train, ribbed with a clerestory to walk, and
// edged in blinking red as a tunnel nears.
import { LAYOUT } from './tuning-numbers.js';
import { roofDangerSeconds } from './roof-climbing.js';
import { LIVERIES } from './carriage-interiors.js';
import { roundedRect } from './paint-helpers.js';

export function drawRoofsWhileUp(context, world) {
  if (!world.thief.onRoof) return;
  const danger = roofDangerSeconds(world);
  for (const car of world.train.cars) {
    const x = car.x;
    const y = LAYOUT.trainTop;
    const w = car.length;
    const h = LAYOUT.trainBottom - LAYOUT.trainTop;
    context.fillStyle = LIVERIES[car.type].body;
    context.globalAlpha = 0.42;
    roundedRect(context, x, y, w, h, 30);
    context.fill();
    context.globalAlpha = 1;
    // Roof ribs, and a raised clerestory along the middle where she walks.
    context.strokeStyle = 'rgba(220,200,160,0.22)';
    context.lineWidth = 1;
    context.beginPath();
    for (let rx = x + 20; rx < x + w - 10; rx += 24) {
      context.moveTo(rx, y + 6);
      context.lineTo(rx, y + h - 6);
    }
    context.stroke();
    context.strokeStyle = 'rgba(230,210,170,0.45)';
    context.lineWidth = 2;
    context.strokeRect(x + 12, LAYOUT.aisleY - 34, w - 24, 68);
  }
  if (danger < 4) {
    const blink = Math.sin(world.time * 14) > 0 ? 0.9 : 0.4;
    context.strokeStyle = `rgba(255,70,60,${blink})`;
    context.lineWidth = 4;
    context.strokeRect(world.train.roof.x - 2, LAYOUT.trainTop - 2, world.train.roof.w + 4, LAYOUT.trainBottom - LAYOUT.trainTop + 4);
    // The ways down light up green: every gangway ladder, so a near miss with the tunnel can be survived.
    context.strokeStyle = `rgba(125,255,180,${0.5 + blink * 0.5})`;
    context.lineWidth = 3;
    for (const ladder of world.train.ladders) {
      context.beginPath();
      context.arc(ladder.x, ladder.y, 16, 0, Math.PI * 2);
      context.stroke();
    }
  }
}
