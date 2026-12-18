// The big lit EXIT sign beside the exit platform and a PRIZE tag over the prize, each placed where it
// covers no one and no lit cone; other labels on screen keep clear of them in turn.
import { VIEW } from './tuning-numbers.js';
import { CAMERA, worldToScreen } from './camera-follow.js';
import { box } from './paint-helpers.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

/** Whether a label box on screen keeps clear of every person (by `clearance` px) and every lit cone. */
export function labelSpotClear(world, bx, by, bw, bh, clearance, keepOffPrize = true) {
  const camera = world.camera;
  for (const other of world.screenLabels ?? []) {
    if (bx < other.x + other.w + 4 && bx + bw + 4 > other.x && by < other.y + other.h + 4 && by + bh + 4 > other.y) return false;
  }
  const prize = world.prize.taken || !keepOffPrize ? [] : [world.prize];
  for (const who of [world.thief, ...world.guards, ...prize]) {
    const q = worldToScreen(camera, who.x, who.y);
    if (q.x > bx - clearance && q.x < bx + bw + clearance && q.y > by - clearance && q.y < by + bh + clearance) return false;
  }
  for (const guard of world.guards) {
    const cone = guard.cone;
    if (!cone || cone.length < 6) continue;
    const poly = [];
    for (let i = 0; i < cone.length; i += 2) poly.push(worldToScreen(camera, cone[i], cone[i + 1]));
    for (let sx = 0; sx <= 4; sx += 1) {
      for (let sy = 0; sy <= 2; sy += 1) {
        const px = bx + (bw * sx) / 4;
        const py = by + (bh * sy) / 2;
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
          const a = poly[i];
          const b = poly[j];
          if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) inside = !inside;
        }
        if (inside) return false;
      }
    }
  }
  return true;
}

export function drawExitAndPrizeLabels(context, world) {
  const camera = world.camera;
  world.screenLabels = [];
  const zone = world.train.exitZone;
  const at = worldToScreen(camera, zone.x + zone.w / 2, zone.y);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  const glow = 0.7 + 0.3 * Math.sin(world.time * 3);
  // Off screen, the sign waits at the screen's edge with an arrow toward the exit.
  const offLeft = at.x < 70;
  const offRight = at.x > VIEW.width - 70;
  // With the prize in hand the sign says so: the exit is all that is left.
  const word = world.thief.hasPrize ? 'EXIT · GO' : 'EXIT';
  const label = offLeft ? `‹ ${word}` : offRight ? `${word} ›` : word;
  context.font = `bold 34px ${SANS}`;
  const w = context.measureText(label).width + 28;
  const sx = Math.min(VIEW.width - w / 2 - 6, Math.max(w / 2 + 6, at.x));
  let y = Math.max(CAMERA.screenTop + 52, at.y - 14);
  // Waiting at the screen's edge, the sign slides up or down the edge to keep clear of people and cones.
  if (offLeft || offRight) {
    const free = [0, -120, 120, -220, 220]
      .map((dy) => Math.min(CAMERA.screenBottom - 16, Math.max(CAMERA.screenTop + 52, y + dy)))
      .find((cy) => labelSpotClear(world, sx - w / 2, cy - 34, w, 44, 24));
    if (free !== undefined) y = free;
  }
  world.screenLabels.push({ x: sx - w / 2, y: y - 34, w, h: 44 });
  box(context, 'rgba(0,30,10,0.78)', sx - w / 2, y - 34, w, 44);
  context.shadowColor = '#4dff9a';
  context.shadowBlur = 16 * glow;
  context.fillStyle = '#7dffb4';
  context.fillText(label, sx, y);
  context.shadowBlur = 0;
  context.strokeStyle = '#7dffb4';
  context.lineWidth = 2;
  context.strokeRect(sx - w / 2, y - 34, w, 44);
  if (!world.prize.taken) {
    const p = worldToScreen(camera, world.prize.x, world.prize.y);
    if (p.x < -40 || p.x > VIEW.width + 40) return;
    // The label goes above, below, right or left of the prize, whichever first keeps clear of Wren,
    // every guard and every cone; with no side free it fades rather than cover anyone.
    const spots = [[p.x - 34, p.y - 58], [p.x - 34, p.y + 34], [p.x + 30, p.y - 12], [p.x - 98, p.y - 12]];
    const free = spots.find(([bx, by]) => labelSpotClear(world, bx, by, 68, 24, 40, false));
    const [bx, by] = free ?? spots[0];
    context.save();
    context.globalAlpha = free ? 1 : 0.25;
    context.font = `bold 18px ${SANS}`;
    world.screenLabels.push({ x: bx, y: by, w: 68, h: 24 });
    box(context, 'rgba(5,15,25,0.7)', bx, by, 68, 24);
    context.fillStyle = '#9feaff';
    context.fillText('PRIZE', bx + 34, by + 18);
    context.restore();
  }
}
