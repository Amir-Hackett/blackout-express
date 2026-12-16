// The thrown coin: aimed with the mouse, it flies over cover, stops at a wall, and lands with a
// ring of noise. Every guard inside the ring who is not chasing turns and walks over to look.
import { NOISE, THIEF } from './tuning-numbers.js';
import { castSightRay } from './cover-blocks-sight.js';
import { makeNoise } from './guard-investigates-noise.js';

/** Throw a coin toward (tx, ty). Returns false when there are none left. */
export function throwCoin(world, tx, ty) {
  const thief = world.thief;
  if (world.tools.coins <= 0 || thief.climbing > 0) return false;
  const dx = tx - thief.x;
  const dy = ty - thief.y;
  const length = Math.hypot(dx, dy);
  if (length < 4) return false;
  const reach = Math.min(length, THIEF.coinsRange);
  // Coins clear seats and tables but not carriage walls or end walls.
  const walls = world.train.walls;
  const travel = Math.max(0, castSightRay(thief.x, thief.y, dx / length, dy / length, reach, walls) - 6);
  world.tools.coins -= 1;
  world.coinsThrown += 1;
  world.coins.push({
    fromX: thief.x,
    fromY: thief.y,
    x: thief.x,
    y: thief.y,
    toX: thief.x + (dx / length) * travel,
    toY: thief.y + (dy / length) * travel,
    age: 0,
  });
  world.events.push({ type: 'throw' });
  return true;
}

/** Fly the coins; each one that lands makes its noise and stays on the floor. */
export function flyCoins(world, dt) {
  for (const coin of world.coins) {
    if (coin.landed) continue;
    coin.age += dt;
    const t = Math.min(1, coin.age / NOISE.coinFlightSeconds);
    coin.x = coin.fromX + (coin.toX - coin.fromX) * t;
    coin.y = coin.fromY + (coin.toY - coin.fromY) * t;
    coin.height = Math.sin(t * Math.PI) * 26;
    if (t >= 1) {
      coin.landed = true;
      coin.height = 0;
      makeNoise(world, coin.x, coin.y, NOISE.coinRadius, 'coin');
      world.events.push({ type: 'coin-lands', x: coin.x });
    }
  }
}
