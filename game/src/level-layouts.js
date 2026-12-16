// The night's line: five trains, each a different make-up with its own tunnels, guards, prize and
// exit. Positions are given per carriage (car 0 is the front, at the right; rx is measured from the
// carriage's left edge). A route is a loop of waypoints [car, rx, y, wait seconds].

export const LEVELS = [
  {
    id: 'sleeper',
    name: 'The Sleeper',
    station: 'Harrowgate',
    cars: [
      { type: 'sleeper', closed: [true, true, false, true, false, true] },
      { type: 'sleeper', closed: [false, true, false, true, false, true] },
      { type: 'baggage' },
    ],
    tunnels: [{ at: 8, dark: 10 }, { at: 34, dark: 8 }, { at: 58, dark: 11 }],
    cycle: 80,
    start: [0, 300, 388],
    prize: { car: 1, rx: 185, y: 462, name: 'Garnet Brooch' },
    loot: [[0, 66, 306], [2, 120, 300]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'conductor', route: [[1, 40, 388, 1.6], [1, 330, 388, 1.6]] },
      { kind: 'conductor', route: [[2, 40, 388, 1.2], [2, 160, 410, 0], [2, 320, 388, 1.4], [2, 160, 410, 0]] },
    ],
    tools: { coins: 2, snuffer: false, keys: 0 },
    tips: [
      'WASD MOVE · C CROUCH · SHIFT RUN',
      'WATCH THE STRIP: WAIT FOR THE TUNNEL, THEN MOVE IN THE DARK',
      'LIFT THE PRIZE, THEN REACH THE EXIT UNSEEN',
    ],
    par: 75,
  },
  {
    id: 'dining',
    name: 'The Dining Car',
    station: 'Coldwater',
    cars: [{ type: 'galley' }, { type: 'dining' }, { type: 'dining' }],
    tunnels: [{ at: 6, dark: 9 }, { at: 30, dark: 7 }, { at: 52, dark: 12 }],
    cycle: 76,
    start: [0, 330, 388],
    prize: { car: 2, rx: 210, y: 300, name: 'Silver Tea Service' },
    loot: [[1, 110, 346], [0, 190, 470], [2, 330, 470]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    trolley: [1, 250, 388],
    guards: [
      { kind: 'porter', route: [[1, 50, 388, 0], [1, 110, 388, 2.4], [1, 262, 388, 2.4], [1, 340, 388, 0.6]] },
      { kind: 'conductor', route: [[2, 30, 388, 1.4], [2, 200, 360, 0], [2, 340, 388, 1.4], [2, 200, 416, 0]] },
    ],
    tools: { coins: 3, snuffer: false, keys: 0 },
    tips: [
      'CLICK TO THROW A COIN: GUARDS GO TO THE NOISE',
      'PUSH THE TEA TROLLEY: IT IS COVER THAT MOVES',
      'THE PORTER STOPS AT EVERY LAMP',
    ],
    par: 80,
  },
  {
    id: 'mail',
    name: 'The Mail Van',
    station: 'Ashby Junction',
    cars: [{ type: 'mail' }, { type: 'mail' }, { type: 'baggage' }],
    tunnels: [{ at: 7, dark: 8 }, { at: 28, dark: 9 }, { at: 50, dark: 8 }],
    cycle: 72,
    start: [0, 330, 388],
    prize: { car: 1, rx: 300, y: 380, name: 'Registered Pouch' },
    loot: [[0, 120, 470], [2, 140, 470], [1, 60, 470]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'lamplighter', route: [[1, 30, 388, 1], [1, 340, 388, 1]] },
      { kind: 'porter', route: [[0, 40, 388, 0], [0, 120, 388, 2.2], [0, 272, 388, 2.2], [0, 330, 388, 0]] },
      { kind: 'hound', route: [[2, 30, 388, 0.8], [2, 160, 300, 0], [2, 340, 388, 0.8], [2, 160, 470, 0]] },
    ],
    tools: { coins: 2, snuffer: true, keys: 0 },
    tips: [
      'F SNUFFS A LAMP: MAKE YOUR OWN DARK · THE LAMPLIGHTER RELIGHTS IT',
      'E AT A LADDER: THE ROOF IS SAFE BETWEEN TUNNELS, DEADLY IN THEM',
      'THE HOUND FOLLOWS YOUR SCENT, LIGHT OR DARK',
    ],
    par: 90,
  },
  {
    id: 'observation',
    name: 'The Observation Car',
    station: 'Pell Viaduct',
    cars: [{ type: 'sleeper', closed: [true, false, true, true, false, true] }, { type: 'lounge' }, { type: 'observation' }],
    tunnels: [{ at: 6, dark: 16 }, { at: 40, dark: 7 }, { at: 62, dark: 14 }],
    cycle: 90,
    start: [0, 330, 388],
    prize: { car: 1, rx: 182, y: 280, name: 'Emerald Tiara' },
    loot: [[0, 185, 306], [2, 200, 400], [1, 330, 480]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'conductor', route: [[0, 30, 388, 1.2], [0, 340, 388, 1.2]] },
      { kind: 'lamplighter', route: [[1, 30, 388, 0.8], [1, 200, 390, 0], [1, 340, 388, 0.8], [1, 200, 420, 0]] },
      { kind: 'hound', route: [[2, 40, 388, 0.6], [2, 190, 360, 0], [2, 330, 388, 0.6], [2, 190, 420, 0]] },
      { kind: 'porter', route: [[1, 100, 388, 2], [0, 120, 388, 0], [0, 260, 388, 0], [1, 272, 388, 2]] },
    ],
    tools: { coins: 2, snuffer: true, keys: 1 },
    tips: [
      'L LOCKS A GANGWAY DOOR BEHIND YOU: GUARDS TURN BACK',
      'LONG TUNNELS ARE NOT FREE: GUARDS STRIKE MATCHES',
      'THE ROAR OF A TUNNEL HIDES RUNNING',
    ],
    par: 100,
  },
  {
    id: 'engine',
    name: 'The Engine',
    station: 'Blackfell Siding',
    frontX: 1200,
    cars: [{ type: 'engine', length: 400 }, { type: 'tender', length: 280 }, { type: 'mail' }],
    tunnels: [{ at: 9, dark: 12 }, { at: 36, dark: 9 }, { at: 60, dark: 12 }],
    cycle: 84,
    start: [2, -28, 388],
    prize: { car: 2, rx: 300, y: 380, name: 'Payroll Strongbox' },
    loot: [[2, 60, 470], [1, 140, 270], [0, 60, 470]],
    exit: { side: 'front', label: 'EXIT · JUMP TO SIDING' },
    guards: [
      { kind: 'inspector', route: [[2, 40, 388, 1.2], [2, 340, 388, 1.2]] },
      { kind: 'conductor', route: [[1, 20, 270, 0.8], [1, 260, 270, 0], [1, 260, 506, 0.8], [1, 20, 506, 0]] },
      { kind: 'hound', route: [[0, 30, 388, 0.6], [0, 360, 274, 0.6], [0, 30, 388, 0.6], [0, 360, 504, 0.6]] },
    ],
    tools: { coins: 3, snuffer: true, keys: 1 },
    tips: [
      'THE INSPECTOR\'S TORCH STAYS ON IN TUNNELS',
      'THE SIDING JUMP IS AT THE FRONT OF THE ENGINE',
      'THE DARK NOW SWEEPS TOWARD YOU',
    ],
    par: 110,
  },
];

/** Totals counted from the data above, for the cover strip: nothing on screen claims more than this. */
export function countLineTotals() {
  const kinds = new Set();
  let tunnels = 0;
  let guards = 0;
  for (const level of LEVELS) {
    tunnels += level.tunnels.length;
    for (const guard of level.guards) {
      kinds.add(guard.kind);
      guards += 1;
    }
  }
  return { levels: LEVELS.length, guardKinds: kinds.size, guards, tunnels, tools: TOOL_NAMES.length };
}

export const TOOL_NAMES = ['coin', 'snuffer', 'latch key'];
