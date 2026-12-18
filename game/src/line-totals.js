// The line's real totals, counted from the level data, for the cover strip, the Timetable and the
// title: nothing on screen claims more than this.
import { LEVELS, LINE_LEGS } from './level-layouts.js';

export const TOOL_NAMES = ['coin', 'snuffer', 'latch key', 'rope', 'fog signal', 'sleeping dart', 'chloroform'];

export function countLineTotals() {
  const kinds = new Set();
  const sum = (pick) => LEVELS.reduce((total, level) => total + pick(level), 0);
  for (const level of LEVELS) for (const guard of level.guards) kinds.add(guard.kind);
  return {
    levels: LEVELS.length,
    classes: new Set(LEVELS.map((level) => level.ticket)).size,
    carriages: sum((level) => level.cars.length),
    tunnels: sum((level) => level.tunnels.length),
    guards: sum((level) => level.guards.length),
    guardKinds: kinds.size,
    armed: sum((level) => level.guards.filter((guard) => guard.armed).length),
    tools: TOOL_NAMES.length,
    darts: sum((level) => level.tools.darts ?? 0),
    doses: sum((level) => level.tools.chloroform ?? 0),
    loot: sum((level) => level.loot.length),
    junctions: LINE_LEGS.filter((leg) => leg.length > 1).length,
    nights: LINE_LEGS.reduce((routes, leg) => routes * leg.length, 1),
  };
}

/** The biggest totals as tiles, largest first. */
export function lineTotalTiles() {
  const t = countLineTotals();
  return [
    [t.guards, `GUARDS · ${t.guardKinds} KINDS`],
    [t.carriages, 'CARRIAGES'],
    [t.loot, 'PIECES OF LOOT'],
    [t.tunnels, 'TUNNELS'],
    [t.darts, 'SLEEPING DARTS'],
    [t.nights, 'DIFFERENT NIGHTS'],
    [t.levels, `TRAINS · ${t.classes} CLASSES`],
    [t.tools, 'TOOLS'],
  ].sort((a, b) => b[0] - a[0]);
}
