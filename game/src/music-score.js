// The score: a tense spy cue made in Web Audio, nothing loaded. A low pulsing bass in D minor, soft
// ticking, sparse minor stabs. It follows the play: sparse while unseen, tighter and louder as the
// train's alert rises, a sting on a near miss, near silence in a tunnel (only the rails), a calm cue
// on the title and a resolving one on the night's take. Starts on the first key or click, plays low,
// and M turns it off and on.

const TEMPO = 96;
const SIXTEENTH = 60 / TEMPO / 4;
const LOOKAHEAD = 0.12;
const VOLUME = 0.16;
// Four bars of bass roots (Hz): D, D, B-flat, A, the minor turn that keeps it uneasy.
const ROOTS = [73.42, 73.42, 58.27, 55.0];
// A stab per bar: D minor, D minor, B-flat major, A major (the pull back home).
const STABS = [[293.7, 349.2, 440.0], [293.7, 349.2, 440.0], [233.1, 293.7, 349.2], [220.0, 277.2, 329.6]];
// The bass's pulse per mood: which sixteenths of a bar it plays.
const PULSE = {
  calm: [0, 8],
  unseen: [0, 6, 8, 14],
  wary: [0, 3, 6, 8, 11, 14],
  roused: [0, 2, 3, 6, 8, 10, 11, 14],
};
const TICKS = { calm: [], unseen: [4, 12], wary: [2, 6, 10, 14], roused: [0, 2, 4, 6, 8, 10, 12, 14] };
// How hard each mood plays; a tunnel also drops the whole score to a breath, so the rails carry it.
const LOUDNESS = { calm: 0.7, unseen: 0.75, wary: 0.95, roused: 1.2, tunnel: 0.06, night: 0.8, quiet: 0.3 };

export function createMusicScore() {
  let audio = null;
  let master = null;
  let noise = null;
  let on = true;
  let step = 0;
  let nextAt = 0;
  let mood = 'calm';
  let lastScreen = '';
  let nearMissWas = false;

  function wake() {
    if (audio) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = new Context();
    master = audio.createGain();
    master.gain.value = on ? VOLUME : 0;
    master.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    nextAt = audio.currentTime + 0.1;
  }

  /** One voice: an oscillator through a low-pass filter with a quick attack and a decay. */
  function tone(type, frequency, at, length, level, cutoff) {
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(filter).connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }

  /** A tick: a sliver of high-passed noise, like a watch in the dark. */
  function tick(at, level) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random() * 0.4, 0.06);
  }

  /** The sting on a near miss: a clashing minor second over the root, and a rising hiss. */
  function sting(at) {
    for (const f of [587.3, 622.3]) tone('sawtooth', f, at, 0.7, 0.16, 2200);
    tone('triangle', 73.42, at, 0.9, 0.5, 300);
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, at);
    filter.frequency.exponentialRampToValueAtTime(5000, at + 0.45);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, 0, 0.5);
  }

  /** The night's take: the minor turn resolved, a D major arpeggio rising and held. */
  function resolve(at) {
    [146.8, 185.0, 220.0, 293.7, 370.0].forEach((f, i) => tone('triangle', f, at + i * 0.18, 2.6 - i * 0.2, 0.22, 1800));
    tone('sine', 73.42, at, 3.2, 0.4, 400);
  }

  /** Schedule the sixteenths that fall inside the look-ahead window. */
  function schedule() {
    const voice = mood === 'night' || mood === 'tunnel' || mood === 'quiet' ? 'calm' : mood;
    while (nextAt < audio.currentTime + LOOKAHEAD) {
      const inBar = step % 16;
      const bar = Math.floor(step / 16) % 4;
      const loud = LOUDNESS[mood];
      if (mood !== 'night' && PULSE[voice].includes(inBar)) {
        const accent = inBar === 0 ? 1 : 0.7;
        tone('sawtooth', ROOTS[bar], nextAt, SIXTEENTH * 1.6, 0.34 * loud * accent, mood === 'roused' ? 520 : 330);
        tone('sine', ROOTS[bar] / 2, nextAt, SIXTEENTH * 2, 0.3 * loud * accent, 200);
      }
      if (TICKS[voice].includes(inBar)) tick(nextAt, (inBar % 4 === 0 ? 0.09 : 0.05) * loud);
      // A stab only now and then: every second bar while unseen, every bar once roused.
      const stabBar = voice === 'roused' || voice === 'wary' ? true : bar % 2 === 1;
      if (stabBar && inBar === (voice === 'calm' ? 0 : 10) && mood !== 'night') {
        for (const f of STABS[bar]) tone('square', f, nextAt, voice === 'calm' ? 1.4 : 0.22, 0.05 * loud, voice === 'calm' ? 900 : 1600);
      }
      step += 1;
      nextAt += SIXTEENTH;
    }
  }

  /** The mood of the moment, from the screen, the dark at the thief's spot, the alert and the meter. */
  function moodOf(session, dark, meter) {
    if (session.screen === 'title' || session.screen === 'timetable') return 'calm';
    if (session.screen === 'night') return 'night';
    if (session.screen !== 'play') return 'quiet';
    if (dark) return 'tunnel';
    const alert = session.world.alert;
    if (alert >= 2 || meter >= 0.62) return 'roused';
    if (alert >= 1 || meter >= 0.3) return 'wary';
    return 'unseen';
  }

  return {
    wake,
    /** M: the music off or on; the sound effects are left as they are. */
    toggle() {
      on = !on;
      if (master) master.gain.setTargetAtTime(on ? VOLUME : 0, audio.currentTime, 0.05);
      return on;
    },
    /** Each frame: follow the play, and keep the next fraction of a second scheduled. */
    update(session, dark, meter) {
      if (!audio) return;
      const next = moodOf(session, dark, meter);
      if (next !== mood) {
        mood = next;
        master.gain.setTargetAtTime(on ? VOLUME * (mood === 'tunnel' ? 0.15 : 1) : 0, audio.currentTime, 0.3);
      }
      if (session.screen === 'night' && lastScreen !== 'night') resolve(audio.currentTime + 0.05);
      lastScreen = session.screen;
      const nearMiss = Boolean(session.world?.nearMissPending);
      if (nearMiss && !nearMissWas && session.screen === 'play') sting(audio.currentTime + 0.02);
      nearMissWas = nearMiss;
      schedule();
    },
  };
}
