// Every sound made with Web Audio, nothing loaded: wheel clack, tunnel roar, guards' steps panned
// to place, coin, match, lock, and a sting when spotted. K mutes; nothing depends on sound.
import { VIEW } from './tuning-numbers.js';
import { isDarkAt } from './tunnel-darkness.js';

export function createSoundSynth() {
  let audio = null;
  let master = null;
  let roarGain = null;
  let muted = false;
  let clackTimer = 0;

  function wake() {
    if (audio) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = new Context();
    master = audio.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(audio.destination);
    // The tunnel roar: looping filtered noise whose level follows the dark.
    const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = noise.getChannelData(0);
    let last = 0;
    for (let index = 0; index < data.length; index += 1) {
      last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
      data[index] = last * 3.2;
    }
    const source = audio.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    roarGain = audio.createGain();
    roarGain.gain.value = 0.04;
    source.connect(filter).connect(roarGain).connect(master);
    source.start();
  }

  function tone(frequency, seconds, type, volume, pan = 0, slideTo = null) {
    if (!audio || muted) return;
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const panner = audio.createStereoPanner();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    osc.connect(gain).connect(panner).connect(master);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  function thud(volume, pan) {
    tone(90, 0.09, 'triangle', volume, pan, 50);
  }

  const panOf = (x) => (x / VIEW.width) * 2 - 1;

  return {
    wake,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.6;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Sounds for what happened this step. */
    playEvents(events) {
      for (const event of events) {
        switch (event.type) {
          case 'step':
            thud(event.kind === 'hound' ? 0.05 : 0.12, panOf(event.x));
            break;
          case 'coin-lands':
            tone(2400, 0.25, 'sine', 0.12, panOf(event.x), 1800);
            tone(3100, 0.18, 'sine', 0.06, panOf(event.x));
            break;
          case 'throw':
            tone(700, 0.08, 'sine', 0.05);
            break;
          case 'spotted':
            tone(220, 0.9, 'sawtooth', 0.12, 0, 233);
            tone(311, 0.9, 'sawtooth', 0.09, 0, 330);
            break;
          case 'snuff':
            tone(400, 0.3, 'sine', 0.05, 0, 120);
            break;
          case 'lock':
            tone(1200, 0.05, 'square', 0.06);
            tone(600, 0.08, 'square', 0.05);
            break;
          case 'prize':
          case 'loot':
            tone(880, 0.2, 'sine', 0.08);
            tone(1320, 0.3, 'sine', 0.06);
            break;
          case 'caught':
            tone(160, 1.2, 'sawtooth', 0.14, 0, 80);
            break;
          case 'escaped':
            tone(523, 0.3, 'triangle', 0.1);
            tone(659, 0.5, 'triangle', 0.08);
            break;
          case 'bang':
            thud(0.5, 0);
            tone(90, 0.6, 'sawtooth', 0.16, 0, 40);
            break;
          case 'fuse':
            tone(5200, 0.4, 'square', 0.015, 0, 4800);
            break;
          case 'lantern':
            tone(980, 0.12, 'triangle', 0.04);
            break;
          case 'dart':
            tone(1800, 0.06, 'triangle', 0.05, 0, 900);
            break;
          case 'dart-miss':
            tone(3400, 0.12, 'square', 0.03, panOf(event.x), 2600);
            break;
          case 'asleep':
            tone(392, 0.5, 'sine', 0.06, panOf(event.x), 262);
            break;
          case 'wake':
            tone(262, 0.3, 'triangle', 0.05, panOf(event.x), 392);
            break;
          case 'alarm':
            tone(1480, 0.5, 'square', 0.05, 0, 1520);
            tone(1975, 0.5, 'square', 0.04, 0, 2000);
            break;
          case 'grab':
            thud(0.08, 0);
            break;
          case 'shot':
            thud(0.6, 0);
            tone(120, 0.5, 'sawtooth', 0.16, 0, 50);
            break;
          case 'refused':
            tone(180, 0.15, 'square', 0.05);
            break;
          default:
        }
      }
    },
    /** The wheels' rhythm and the tunnel roar, every frame of play. */
    updateTrainSound(world, dt, playing) {
      if (!audio) return;
      const dark = playing && isDarkAt(world.thief.x, world.line);
      roarGain.gain.setTargetAtTime(muted || !playing ? 0 : dark ? 0.55 : 0.05, audio.currentTime, 0.25);
      if (!playing) return;
      clackTimer -= dt;
      if (clackTimer <= 0) {
        clackTimer = 0.62;
        thud(0.07, -0.2);
        setTimeout(() => thud(0.06, 0.2), 110);
      }
    },
  };
}
