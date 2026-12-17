// Tools out in the world: coins in flight with their shadows, fog signals burning down on the floor,
// and the ropes Wren has tied to the roof.
import { FOG_SIGNAL } from './tuning-numbers.js';
import { disc } from './paint-helpers.js';

function drawFogSignalsAndRopes(context, world) {
  for (const signal of world.fogSignals) {
    disc(context, '#c8352a', signal.x, signal.y, 6);
    context.fillStyle = '#e8d8b0';
    context.fillRect(signal.x - 7, signal.y - 1.5, 14, 3);
    const spark = 2 + Math.abs(Math.sin(world.time * 40)) * 3;
    disc(context, '#ffe27a', signal.x + 6, signal.y - 6, spark);
    // The fuse burning down as a shrinking arc: the bang comes when it closes.
    context.strokeStyle = 'rgba(255,170,90,0.85)';
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(signal.x, signal.y, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, signal.fuse / FOG_SIGNAL.fuse));
    context.stroke();
  }
  for (const rope of world.ropes) {
    context.strokeStyle = '#d8c090';
    context.lineWidth = 2;
    for (const r of [6, 3]) {
      context.beginPath();
      context.arc(rope.x, rope.y, r, 0, Math.PI * 2);
      context.stroke();
    }
  }
}

export function drawThrownCoins(context, world) {
  drawFogSignalsAndRopes(context, world);
  for (const coin of world.coins) {
    const lift = coin.height ?? 0;
    context.fillStyle = 'rgba(0,0,0,0.4)';
    context.beginPath();
    context.ellipse(coin.x + 2, coin.y + 3, 5, 3, 0, 0, Math.PI * 2);
    context.fill();
    disc(context, '#ffd866', coin.x, coin.y - lift, 5);
    context.strokeStyle = '#8a6418';
    context.lineWidth = 1;
    context.stroke();
  }
}
