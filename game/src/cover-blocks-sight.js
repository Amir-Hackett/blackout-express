// Sight against solid shapes: a ray from a guard (or a lamp) stops at the first rectangle it meets.
// The same rectangles block movement, so what hides the thief from view is exactly what the thief
// cannot walk through, plus berth curtains, which hide without blocking.

/** Distance along the unit ray (dx, dy) from (ox, oy) to rectangle `r`, or Infinity if it misses within `max`. */
export function rayHitsRect(ox, oy, dx, dy, r, max) {
  let near = 0;
  let far = max;
  if (Math.abs(dx) < 1e-9) {
    if (ox < r.x || ox > r.x + r.w) return Infinity;
  } else {
    let t1 = (r.x - ox) / dx;
    let t2 = (r.x + r.w - ox) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    near = Math.max(near, t1);
    far = Math.min(far, t2);
    if (near > far) return Infinity;
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < r.y || oy > r.y + r.h) return Infinity;
  } else {
    let t1 = (r.y - oy) / dy;
    let t2 = (r.y + r.h - oy) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    near = Math.max(near, t1);
    far = Math.min(far, t2);
    if (near > far) return Infinity;
  }
  return near;
}

/** How far a ray travels before a blocker stops it (at most `max`). */
export function castSightRay(ox, oy, dx, dy, max, blockers) {
  let best = max;
  for (let index = 0; index < blockers.length; index += 1) {
    const t = rayHitsRect(ox, oy, dx, dy, blockers[index], best);
    if (t < best) best = t;
  }
  return best;
}

/** True when nothing in `blockers` stands between the two points. */
export function hasLineOfSight(ax, ay, bx, by, blockers) {
  const length = Math.hypot(bx - ax, by - ay);
  if (length < 1e-6) return true;
  const dx = (bx - ax) / length;
  const dy = (by - ay) / length;
  return castSightRay(ax, ay, dx, dy, length, blockers) >= length - 0.5;
}

/** Everything that blocks sight right now: walls, cover, drawn curtains, locked doors and the trolley. */
export function collectSightBlockers(world) {
  const list = world.sightBlockers;
  list.length = 0;
  const train = world.train;
  for (const r of train.walls) list.push(r);
  for (const r of train.cover) list.push(r);
  for (const curtain of train.curtains) if (curtain.closed) list.push(curtain);
  for (const door of train.doors) if (door.locked) list.push(door);
  if (world.trolley) list.push(world.trolley);
  return list;
}

/** Everything that blocks feet: the sight blockers less the curtains. */
export function collectMovementBlockers(world) {
  const list = world.moveBlockers;
  list.length = 0;
  const train = world.train;
  for (const r of train.walls) list.push(r);
  for (const r of train.cover) list.push(r);
  for (const door of train.doors) if (door.locked) list.push(door);
  if (world.trolley) list.push(world.trolley);
  return list;
}

/** Push a circle out of every rectangle it overlaps; returns true if it touched any. */
export function pushCircleOutOfRects(body, radius, rects) {
  let touched = false;
  for (let pass = 0; pass < 2; pass += 1) {
    for (const r of rects) {
      const nx = Math.max(r.x, Math.min(body.x, r.x + r.w));
      const ny = Math.max(r.y, Math.min(body.y, r.y + r.h));
      const dx = body.x - nx;
      const dy = body.y - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 >= radius * radius) continue;
      touched = true;
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        body.x += (dx / d) * (radius - d);
        body.y += (dy / d) * (radius - d);
      } else {
        // The centre is inside the rectangle: leave by the nearest side.
        const left = body.x - r.x;
        const right = r.x + r.w - body.x;
        const top = body.y - r.y;
        const bottom = r.y + r.h - body.y;
        const least = Math.min(left, right, top, bottom);
        if (least === left) body.x = r.x - radius;
        else if (least === right) body.x = r.x + r.w + radius;
        else if (least === top) body.y = r.y - radius;
        else body.y = r.y + r.h + radius;
      }
    }
  }
  return touched;
}

/** True when a circle at (x, y) overlaps any rectangle. */
export function circleHitsRects(x, y, radius, rects) {
  for (const r of rects) {
    const nx = Math.max(r.x, Math.min(x, r.x + r.w));
    const ny = Math.max(r.y, Math.min(y, r.y + r.h));
    if ((x - nx) ** 2 + (y - ny) ** 2 < radius * radius) return true;
  }
  return false;
}
