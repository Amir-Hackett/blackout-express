// The night's line: ten trains, each a different make-up with its own tunnels, guards, prize and
// exit, met as legs with a choice at each junction. Positions are given per carriage (car 0 is the front, at the right; rx is measured from the
// carriage's left edge). A route is a loop of waypoints [car, rx, y, wait seconds]. Each train rides
// in a class (the ticket); an armed guard (First Class inspectors) fires instead of giving chase.

/** First Class's own carriage, on the back of every First Class train: a sleeping car a quarter again as long. */
const FIRST_CLASS_SLEEPER = { type: 'sleeper', length: 470, closed: [true, false, true, true, false, true] };

export const LEVELS = [
  {
    id: 'sleeper',
    ticket: 'third',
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
    ticket: 'third',
    name: 'The Dining Car',
    station: 'Coldwater',
    cars: [{ type: 'galley' }, { type: 'dining' }, { type: 'dining' }],
    tunnels: [{ at: 6, dark: 9 }, { at: 30, dark: 7 }, { at: 52, dark: 12 }],
    cycle: 76,
    start: [0, 330, 388],
    prize: { car: 2, rx: 129, y: 296, name: 'Silver Tea Service' },
    loot: [[1, 110, 346], [0, 192, 470], [2, 128, 484]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    trolley: [1, 190, 428],
    guards: [
      { kind: 'porter', route: [[1, 340, 388, 0.6], [1, 262, 388, 2.4], [1, 110, 388, 2.4], [1, 50, 388, 0]] },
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
    ticket: 'second',
    name: 'The Mail Van',
    station: 'Ashby Junction',
    cars: [{ type: 'mail' }, { type: 'mail' }, { type: 'baggage' }],
    tunnels: [{ at: 7, dark: 8 }, { at: 28, dark: 9 }, { at: 50, dark: 8 }],
    cycle: 72,
    start: [0, 300, 300, 'roof'],
    prize: { car: 1, rx: 300, y: 380, name: 'Registered Pouch' },
    loot: [[0, 120, 470], [2, 140, 470], [1, 60, 470]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'hound', route: [[0, 40, 388, 0.6], [0, 180, 330, 0], [0, 330, 388, 0.6], [0, 180, 410, 0]] },
      { kind: 'lamplighter', route: [[1, 30, 388, 1], [1, 340, 388, 1]] },
      { kind: 'porter', route: [[2, 30, 388, 0], [2, 110, 388, 2.4], [2, 290, 388, 2.4], [2, 345, 388, 0]] },
      { kind: 'conductor', route: [[0, 150, 330, 1.5], [0, 330, 330, 1.5]] },
    ],
    tools: { coins: 2, snuffer: true, keys: 0, darts: 2, chloroform: 1 },
    tips: [
      'F SNUFFS A LAMP: MAKE YOUR OWN DARK · THE LAMPLIGHTER RELIGHTS IT',
      'E AT A LADDER: THE ROOF IS SAFE BETWEEN TUNNELS, DEADLY IN THEM',
      'THE HOUND FOLLOWS YOUR SCENT, LIGHT OR DARK',
    ],
    par: 90,
  },
  {
    id: 'observation',
    ticket: 'second',
    name: 'The Observation Car',
    station: 'Pell Viaduct',
    cars: [{ type: 'sleeper', closed: [true, false, true, true, false, true] }, { type: 'lounge' }, { type: 'observation' }],
    tunnels: [{ at: 6, dark: 16 }, { at: 40, dark: 7 }, { at: 62, dark: 14 }],
    cycle: 90,
    start: [0, 302, 312],
    prize: { car: 1, rx: 182, y: 280, name: 'Emerald Tiara' },
    loot: [[0, 185, 306], [2, 200, 400], [1, 330, 480]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'conductor', route: [[0, 30, 388, 1.2], [0, 340, 388, 1.2]] },
      { kind: 'lamplighter', route: [[1, 340, 388, 0.8], [1, 200, 420, 0], [1, 30, 388, 0.8], [1, 200, 390, 0]] },
      { kind: 'hound', route: [[2, 40, 388, 0.6], [2, 190, 360, 0], [2, 330, 388, 0.6], [2, 190, 420, 0]] },
      { kind: 'porter', route: [[1, 100, 388, 2], [0, 120, 388, 0], [0, 260, 388, 0], [1, 272, 388, 2]] },
      { kind: 'brakeman', route: [[2, 60, 330, 2], [2, 300, 330, 2]] },
    ],
    tools: { coins: 2, snuffer: true, keys: 1, darts: 2, chloroform: 1 },
    tips: [
      'L LOCKS A GANGWAY DOOR BEHIND YOU: GUARDS TURN BACK',
      'LONG TUNNELS ARE NOT FREE: GUARDS STRIKE MATCHES',
      'THE ROAR OF A TUNNEL HIDES RUNNING',
    ],
    par: 100,
  },
  {
    id: 'engine',
    ticket: 'first',
    name: 'The Engine',
    station: 'Blackfell Siding',
    frontX: 1200,
    cars: [{ type: 'engine', length: 400 }, { type: 'tender', length: 280 }, { type: 'mail' }, FIRST_CLASS_SLEEPER],
    tunnels: [{ at: 9, dark: 12 }, { at: 36, dark: 9 }, { at: 60, dark: 12 }],
    cycle: 84,
    start: [2, 40, 300, 'roof'],
    prize: { car: 2, rx: 300, y: 380, name: 'Payroll Strongbox' },
    loot: [[2, 60, 470], [1, 140, 270], [0, 60, 470], [3, 80, 306]],
    exit: { side: 'front', label: 'EXIT · JUMP TO SIDING' },
    guards: [
      { kind: 'inspector', armed: true, route: [[2, 40, 388, 1.2], [2, 340, 388, 1.2]] },
      { kind: 'conductor', route: [[1, 20, 270, 0.8], [1, 255, 270, 0], [1, 255, 506, 0.8], [1, 20, 506, 0]] },
      { kind: 'hound', route: [[0, 92, 280, 0.5], [0, 370, 276, 0.6], [0, 92, 280, 0], [0, 92, 500, 0.5], [0, 370, 500, 0.6], [0, 92, 500, 0]] },
      { kind: 'conductor', route: [[3, 40, 388, 1.5], [3, 430, 388, 1.5]] },
    ],
    tools: { coins: 3, snuffer: true, keys: 1, darts: 3, chloroform: 2 },
    tips: [
      'THE INSPECTOR\'S TORCH STAYS ON IN TUNNELS',
      'THE SIDING JUMP IS AT THE FRONT OF THE ENGINE',
      'THE DARK NOW SWEEPS TOWARD YOU',
    ],
    par: 110,
  },
  {
    id: 'brake',
    ticket: 'third',
    ground: 'mail',
    name: 'The Brake Van',
    station: 'Thornbury Halt',
    cars: [{ type: 'sleeper', closed: [true, true, true, false, true, true] }, { type: 'baggage' }, { type: 'lounge' }],
    tunnels: [{ at: 7, dark: 11 }, { at: 30, dark: 9 }, { at: 52, dark: 12 }],
    cycle: 78,
    start: [0, 300, 388],
    prize: { car: 1, rx: 250, y: 316, name: 'Railway Payroll' },
    loot: [[0, 185, 300], [2, 180, 352], [2, 330, 480]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'brakeman', route: [[1, 40, 388, 1.5], [1, 330, 388, 1.5]] },
      { kind: 'conductor', route: [[2, 30, 388, 1], [2, 190, 420, 0], [2, 345, 388, 1], [2, 190, 420, 0]] },
    ],
    tools: { coins: 2, snuffer: false, keys: 0, fogSignals: 1 },
    tips: [
      'THE BRAKEMAN SETS HIS LANTERN DOWN IN A TUNNEL: AN ISLAND OF LIGHT',
      'B SETS A FOG SIGNAL: ITS BANG CARRIES EVEN IN A TUNNEL',
      'HIS LANTERN LIGHTS ONLY THE WAY HE FACES',
    ],
    par: 80,
  },
  {
    id: 'royal-mail',
    ticket: 'second',
    ground: 'mail',
    name: 'The Royal Mail',
    station: 'Kettlewick',
    cars: [{ type: 'mail' }, { type: 'mail' }, { type: 'mail' }, { type: 'baggage' }],
    tunnels: [{ at: 8, dark: 10 }, { at: 30, dark: 8 }, { at: 50, dark: 12 }, { at: 74, dark: 9 }],
    cycle: 96,
    start: [0, 330, 330],
    prize: { car: 2, rx: 120, y: 470, name: 'Bank Notes in Bond' },
    loot: [[1, 190, 300], [2, 330, 300], [3, 240, 300], [0, 120, 470]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'lamplighter', route: [[1, 30, 388, 1], [1, 340, 388, 1]] },
      { kind: 'porter', route: [[0, 60, 388, 2], [1, 300, 388, 0], [1, 60, 388, 2], [1, 300, 388, 0]] },
      { kind: 'hound', route: [[2, 40, 388, 0.6], [2, 180, 400, 0], [2, 330, 388, 0.6], [2, 180, 376, 0]] },
      { kind: 'conductor', route: [[3, 200, 388, 2], [3, 340, 388, 2]] },
      { kind: 'conductor', route: [[2, 40, 330, 1.5], [2, 330, 330, 1.5]] },
    ],
    tools: { coins: 2, snuffer: true, keys: 0, ropes: 3, darts: 2, chloroform: 1 },
    tips: [
      'G TIES A ROPE: UP OR DOWN ANYWHERE ALONG A CARRIAGE',
      'FOUR VANS · TWO GUARDS SHARE THE FRONT TWO',
      'THE HOUND LOSES YOUR TRAIL WHEN YOU TAKE TO THE ROOF',
    ],
    par: 110,
  },
  {
    id: 'pullman',
    ticket: 'second',
    ground: 'dining',
    name: 'The Pullman',
    station: 'Marlow Cross',
    cars: [{ type: 'galley' }, { type: 'dining' }, { type: 'lounge' }, { type: 'observation' }],
    tunnels: [{ at: 7, dark: 12 }, { at: 32, dark: 8 }, { at: 54, dark: 13 }, { at: 80, dark: 8 }],
    cycle: 100,
    start: [0, 330, 388],
    prize: { car: 3, rx: 190, y: 470, name: 'Duchess\'s Pearls' },
    loot: [[0, 192, 470], [1, 110, 346], [2, 180, 352], [3, 320, 388]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    trolley: [1, 190, 428],
    guards: [
      { kind: 'conductor', route: [[0, 140, 388, 1.2], [1, 300, 388, 0], [1, 120, 388, 1.2], [1, 300, 388, 0]] },
      { kind: 'porter', route: [[1, 340, 388, 0.6], [1, 262, 388, 2], [1, 110, 388, 2], [1, 50, 388, 0]] },
      { kind: 'conductor', route: [[2, 30, 388, 1], [2, 190, 420, 0], [2, 345, 388, 1], [2, 190, 420, 0]] },
      { kind: 'brakeman', route: [[3, 60, 388, 4], [3, 250, 388, 2]] },
      { kind: 'lamplighter', route: [[0, 30, 330, 1.5], [0, 200, 330, 1.5]] },
    ],
    tools: { coins: 3, snuffer: true, keys: 1, fogSignals: 1, darts: 2, chloroform: 1 },
    tips: [
      'FOUR CARRIAGES · THE CAMERA FOLLOWS YOU',
      'THE CONDUCTORS\' ROUNDS OVERLAP AT THE GANGWAY: LEARN THE GAP',
      'A LOCKED DOOR TURNS A GUARD BACK INTO HIS OWN CARRIAGE',
    ],
    par: 120,
  },
  {
    id: 'express',
    ticket: 'first',
    ground: 'sleeper',
    name: 'The Sleeping Car Express',
    station: 'Hollin Moor',
    cars: [
      { type: 'sleeper', closed: [true, false, true, true, true, false] },
      { type: 'sleeper', closed: [false, true, true, true, false, true] },
      { type: 'sleeper', closed: [true, true, false, false, true, true] },
      { type: 'baggage' },
      FIRST_CLASS_SLEEPER,
    ],
    tunnels: [{ at: 8, dark: 9 }, { at: 28, dark: 11 }, { at: 50, dark: 8 }, { at: 72, dark: 12 }],
    cycle: 96,
    start: [0, 300, 388, 'roof'],
    prize: { car: 2, rx: 300, y: 290, name: 'Ambassador\'s Dispatches' },
    loot: [[0, 68, 290], [1, 185, 490], [2, 68, 490], [3, 240, 300], [4, 80, 306]],
    exit: { side: 'rear', label: 'EXIT · UNCOUPLE' },
    guards: [
      { kind: 'conductor', route: [[0, 40, 388, 1.2], [0, 340, 388, 1.2]] },
      { kind: 'lamplighter', route: [[1, 340, 388, 1], [1, 30, 388, 1]] },
      { kind: 'inspector', armed: true, route: [[2, 40, 388, 1.6], [2, 340, 388, 1.6]] },
      { kind: 'hound', route: [[3, 40, 388, 0.6], [3, 250, 388, 0], [3, 330, 360, 0.6], [3, 250, 388, 0]] },
    ],
    tools: { coins: 2, snuffer: false, keys: 1, ropes: 2, darts: 3, chloroform: 2 },
    tips: [
      'THE INSPECTOR\'S TORCH CUTS THE TUNNEL: GO OVER HIM',
      'A DRAWN CURTAIN HIDES YOU · AN OPEN ONE DOES NOT',
      'ROPES LET YOU DROP INTO THE MIDDLE OF A CARRIAGE',
    ],
    par: 120,
  },
  {
    id: 'bullion',
    ticket: 'first',
    ground: 'engine',
    name: 'The Bullion Special',
    station: 'Greyhaven Terminus',
    frontX: 1200,
    cars: [{ type: 'engine', length: 400 }, { type: 'tender', length: 280 }, { type: 'mail' }, { type: 'lounge' }, { type: 'sleeper', closed: [true, true, false, true, false, true] }, FIRST_CLASS_SLEEPER],
    tunnels: [{ at: 8, dark: 14 }, { at: 34, dark: 10 }, { at: 58, dark: 16 }, { at: 90, dark: 10 }],
    cycle: 116,
    start: [4, -28, 388],
    prize: { car: 2, rx: 190, y: 388, name: 'The Bullion Chest' },
    loot: [[4, 185, 290], [3, 180, 352], [3, 330, 480], [2, 60, 470], [1, 140, 270], [0, 60, 470], [5, 80, 306]],
    exit: { side: 'front', label: 'EXIT · JUMP TO SIDING' },
    guards: [
      { kind: 'conductor', route: [[4, 40, 388, 1.2], [4, 340, 388, 1.2]] },
      { kind: 'porter', route: [[3, 30, 388, 1.6], [3, 345, 388, 1.6]] },
      { kind: 'brakeman', route: [[3, 340, 420, 0.8], [2, 40, 388, 1.2], [2, 330, 388, 0], [2, 40, 388, 0]] },
      { kind: 'inspector', armed: true, route: [[2, 330, 388, 1.4], [2, 60, 388, 1.4]] },
      { kind: 'hound', route: [[1, 20, 270, 0.6], [1, 255, 270, 0], [1, 255, 506, 0.6], [1, 20, 506, 0]] },
      { kind: 'lamplighter', route: [[0, 92, 280, 0.8], [0, 370, 276, 0.8], [0, 92, 280, 0], [0, 92, 500, 0.8], [0, 370, 500, 0.8], [0, 92, 500, 0]] },
    ],
    tools: { coins: 3, snuffer: true, keys: 1, ropes: 2, fogSignals: 1, darts: 3, chloroform: 2 },
    tips: [
      'THE LAST TRAIN · EVERY KIND OF GUARD IS ABOARD',
      'THE BULLION IS IN THE VAN BEHIND THE TENDER',
      'JUMP TO THE SIDING AHEAD OF THE ENGINE',
    ],
    par: 150,
  },
];

/** The night's legs as indices into LEVELS: a choice of two at each junction. */
export const LINE_LEGS = [[0], [1, 5], [2, 6], [3, 7], [4, 8], [9]];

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

export const TOOL_NAMES = ['coin', 'snuffer', 'latch key', 'rope', 'fog signal', 'sleeping dart', 'chloroform'];
