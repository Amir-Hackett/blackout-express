// A coarse walkable grid over the train for guards that leave their rounds (to investigate a noise,
// chase or search): breadth-first search from the guard to the goal, then the path is pulled tight
// so a guard walks straight wherever it can.
import { GUARD, LAYOUT } from './tuning-numbers.js';
import { circleHitsRects } from './cover-blocks-sight.js';

const CELL = 12;

export function buildWalkableGrid(span, blockers) {
  const x0 = span.left;
  const y0 = LAYOUT.trainTop;
  const cols = Math.ceil((span.right - span.left) / CELL);
  const rows = Math.ceil((LAYOUT.trainBottom - LAYOUT.trainTop) / CELL);
  const blocked = new Uint8Array(cols * rows);
  const grid = { x0, y0, cols, rows, blocked, queue: new Int32Array(cols * rows), from: new Int32Array(cols * rows) };
  markBlockedCells(grid, blockers);
  return grid;
}

export function markBlockedCells(grid, blockers) {
  const clearance = GUARD.radius - 3;
  for (let row = 0; row < grid.rows; row += 1) {
    for (let col = 0; col < grid.cols; col += 1) {
      const x = grid.x0 + col * CELL + CELL / 2;
      const y = grid.y0 + row * CELL + CELL / 2;
      grid.blocked[row * grid.cols + col] = circleHitsRects(x, y, clearance, blockers) ? 1 : 0;
    }
  }
}

function cellOf(grid, x, y) {
  const col = Math.max(0, Math.min(grid.cols - 1, Math.floor((x - grid.x0) / CELL)));
  const row = Math.max(0, Math.min(grid.rows - 1, Math.floor((y - grid.y0) / CELL)));
  return row * grid.cols + col;
}

function centreOf(grid, cell) {
  return { x: grid.x0 + (cell % grid.cols) * CELL + CELL / 2, y: grid.y0 + Math.floor(cell / grid.cols) * CELL + CELL / 2 };
}

/** The nearest open cell to a point (a goal inside a seat is moved beside it). */
function nearestOpenCell(grid, cell) {
  if (!grid.blocked[cell]) return cell;
  const col = cell % grid.cols;
  const row = Math.floor(cell / grid.cols);
  for (let ring = 1; ring < 8; ring += 1) {
    for (let dy = -ring; dy <= ring; dy += 1) {
      for (let dx = -ring; dx <= ring; dx += 1) {
        const c = col + dx;
        const r = row + dy;
        if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) continue;
        const index = r * grid.cols + c;
        if (!grid.blocked[index]) return index;
      }
    }
  }
  return cell;
}

/** A list of points from (fx, fy) to (tx, ty) through open cells, or [] when there is no way. */
export function findWalkingPath(grid, fx, fy, tx, ty, lineIsClear) {
  const start = nearestOpenCell(grid, cellOf(grid, fx, fy));
  const goal = nearestOpenCell(grid, cellOf(grid, tx, ty));
  const { queue, from, cols, rows, blocked } = grid;
  from.fill(-1);
  from[start] = start;
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  while (head < tail) {
    const cell = queue[head++];
    if (cell === goal) break;
    const col = cell % cols;
    const row = (cell - col) / cols;
    if (col > 0) visit(cell - 1);
    if (col < cols - 1) visit(cell + 1);
    if (row > 0) visit(cell - cols);
    if (row < rows - 1) visit(cell + cols);
  }
  function visit(next) {
    if (from[next] !== -1 || blocked[next]) return;
    from[next] = queue[head - 1];
    queue[tail++] = next;
  }
  if (from[goal] === -1) return [];
  const cells = [];
  for (let cell = goal; cell !== start; cell = from[cell]) cells.push(cell);
  cells.reverse();
  const points = cells.map((cell) => centreOf(grid, cell));
  if (points.length > 0) points[points.length - 1] = { x: tx, y: ty };
  // Pull the path tight: skip every point the walker can already reach in a straight line.
  const tight = [];
  let ax = fx;
  let ay = fy;
  let index = 0;
  while (index < points.length) {
    let furthest = index;
    for (let probe = points.length - 1; probe > index; probe -= 1) {
      if (lineIsClear(ax, ay, points[probe].x, points[probe].y)) {
        furthest = probe;
        break;
      }
    }
    tight.push(points[furthest]);
    ax = points[furthest].x;
    ay = points[furthest].y;
    index = furthest + 1;
  }
  return tight;
}
