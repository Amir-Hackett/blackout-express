// The one next move worth making where the thief stands, for the bottom bar: a key and what it does
// here, never a move that would end the run (no roof hint when a tunnel is about to sweep it).
import { ladderWithinReach, roofDangerSeconds, roofIsDeadlySoon } from './roof-climbing.js';
import { isDarkAt } from './tunnel-darkness.js';
import { lampWithinReach } from './lamp-snuffer.js';
import { doorWithinReach } from './latch-key-doors.js';
import { knockoutTarget } from './knockout-from-behind.js';
import { sleeperWithinReach } from './drag-a-sleeper.js';

export function contextHint(world) {
  const thief = world.thief;
  const ladder = ladderWithinReach(world);
  const roofSeconds = roofDangerSeconds(world);
  if (thief.onRoof) {
    if (ladder) return roofSeconds < 4 ? 'E · CLIMB DOWN NOW · TUNNEL COMING' : 'E · CLIMB DOWN';
    const rope = world.tools.ropes > 0;
    if (roofSeconds < 5) return `TUNNEL IN ${Math.ceil(roofSeconds)}s · ${rope ? 'G · ROPE DOWN HERE' : 'GET DOWN A LADDER'}`;
    return 'ROOF IS SAFE IN OPEN COUNTRY · DOWN BEFORE THE TUNNEL';
  }
  const dark = isDarkAt(thief.x, world.line);
  if (ladder) return roofIsDeadlySoon(world, ladder.x) ? (dark ? 'IN A TUNNEL THE ROOF IS DEADLY · STAY INSIDE' : 'TUNNEL COMING · THE ROOF IS NO PLACE NOW') : 'E · CLIMB TO THE ROOF';
  const lamp = world.tools.snuffer ? lampWithinReach(world) : null;
  if (lamp && lamp.lantern) return 'F · SNUFF HIS LANTERN';
  if (lamp) return dark ? 'F · SNUFF IT NOW · IT STAYS OUT AFTER THE TUNNEL' : 'F · SNUFF THE LAMP';
  if (world.tools.keys > 0 && doorWithinReach(world)) return 'L · LOCK THE GANGWAY DOOR';
  if (thief.dragging) return 'DRAG HIM INTO THE DARK OR A COMPARTMENT · H LETS GO';
  if (world.tools.chloroform > 0 && knockoutTarget(world)) return 'H · CHLOROFORM: HE HAS NOT SEEN YOU';
  if (sleeperWithinReach(world)) return 'H · TAKE HOLD AND DRAG HIM OUT OF SIGHT';
  if (!world.thief.hasPrize) return 'FIND THE PRIZE · TAB SHOWS EVERY ROUND';
  return 'REACH THE EXIT UNSEEN';
}
