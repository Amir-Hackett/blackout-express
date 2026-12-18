// Every tuning number in one place; a fixed 1280x800 view, the engine at the right.

export const VIEW = { width: 1280, height: 800 };

/** The simulation's fixed step: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Where things sit on screen, top to bottom: the track strip, scenery, the train, scenery, the HUD. */
export const LAYOUT = {
  stripBottom: 84,
  trainTop: 236,
  trainBottom: 540,
  wall: 10,
  aisleY: 388,
  gangwayTop: 360,
  gangwayBottom: 416,
  hudTop: 724,
  frontX: 1256,
  carLength: 370,
  carGap: 26,
  platform: 56,
};

/** The train's speed in screen pixels a second: the speed darkness sweeps along the carriages. */
export const TRAIN_SPEED = 120;

export const THIEF = {
  radius: 11,
  crouchSpeed: 62,
  walkSpeed: 112,
  runSpeed: 190,
  climbSeconds: 0.55,
  roofSpeed: 96,
  coinsRange: 280,
  reach: 30,
};

export const GUARD = {
  radius: 13,
  coneLength: 250,
  coneHalfAngle: 0.55,
  coneRays: 56,
  turnRate: 4.2,
  chaseSpeed: 150,
  catchDistance: 25,
  /** Out of lamplight a thief is seen only in the near part of a cone. */
  shadowSightShare: 0.55,
  armReach: 28,
  feelAfter: 1.2,
  matchRadius: 84,
  hearRunning: 150,
  hearWalking: 60,
  tunnelHearingShare: 0.3,
};

/** Guard kinds: speed, how long before a match is struck in a tunnel (Infinity: never), and the cone. */
export const GUARD_KINDS = {
  conductor: { label: 'Conductor', speed: 72, matchAfter: 3.2, cone: 1, torch: false, nose: false, colour: '#3d5a8a' },
  porter: { label: 'Porter', speed: 62, matchAfter: Infinity, cone: 0.9, torch: false, nose: false, colour: '#7a3b2e' },
  lamplighter: { label: 'Lamplighter', speed: 66, matchAfter: 1.4, cone: 0.95, torch: false, nose: false, colour: '#5e6b2f' },
  hound: { label: 'Hound', speed: 92, matchAfter: Infinity, cone: 0, torch: false, nose: true, colour: '#6b5440' },
  inspector: { label: 'Inspector', speed: 76, matchAfter: Infinity, cone: 1.15, torch: true, nose: false, colour: '#2b2f3a' },
  brakeman: { label: 'Brakeman', speed: 70, matchAfter: Infinity, cone: 1, torch: false, nose: false, lantern: true, colour: '#4a3a5a' },
};

/** The brakeman's answer to the dark: he sets his lantern down and keeps a lit island around it. */
export const LANTERN = { radius: 108, setDownSeconds: 0.7, fieldOfView: 1.9 };

/** The fog signal: a railway detonator on a short fuse whose bang no tunnel's roar can drown. */
export const FOG_SIGNAL = { fuse: 2.4, radius: 340 };

/** Awareness thresholds: patrol below noticed, then investigating, then spotted at 1. */
export const AWARENESS = {
  noticed: 0.3,
  investigating: 0.62,
  decayPerSecond: 0.16,
  searchSeconds: 4.5,
  loseSightSeconds: 2.2,
};

/** The cane blowpipe: dart reach and speed, a sleeper's seconds, an alert guard's seconds fighting it, a miss's noise. */
export const DART = { range: 330, speed: 1300, hitRadius: 17, sleepSeconds: 12, drowsySeconds: 3, missNoise: 150 };

/** The chloroform handkerchief: from behind (more than 110 degrees off his facing), within arm's reach, unseen. */
export const KNOCKOUT = { reach: 40, behindAngle: 1.92, sleepSeconds: 24, holdSeconds: 0.8 };

/** Sleepers: waking wary, dragged slowly, found by a guard who sees them, shaken awake, and the shout's reach. */
export const SLEEPER = { wakeAwareness: 0.45, warySeconds: 20, waryGain: 1.35, grabReach: 40, dragSpeed: 44, dragGap: 22, shakeReach: 34, shoutRadius: 340 };

export const LAMP = { radius: 128, relightSeconds: 1.8 };

export const NOISE = { coinRadius: 210, coinFlightSeconds: 0.45, ringSeconds: 1.1 };

export const SCENT = { dropEvery: 0.3, lifetime: 14, followRadius: 46, sniffRadius: 64 };

/** Alert steps: each raises cone reach and guard pace; the last one ends the run. */
export const ALERT = { max: 3, coneGrowth: 0.12, speedGrowth: 0.1 };

export const RIPPLE = { guardEvery: 0.48, lifetime: 1.15 };

export const CAUGHT_RESTART_SECONDS = 1.6;
