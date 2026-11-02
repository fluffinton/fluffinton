/**
 * Quiet cat sounds for "A day at Fluffinton", synthesised with Web Audio - no audio files.
 * Also `meow()`: a one-off meow when the cat is petted.
 * Off until the visitor turns it on (browsers block sound before a click anyway).
 *   Morning    a sleepy mew and a bowl clink, now and then
 *   Midday     the yarn toy's little bell, a playful chirp
 *   Afternoon  a slow purr
 *   Evening    a softer purr under a music-box lullaby
 */

const VOLUME = 0.2 // master level: soft background, never loud

export type CatSounds = {
  /** Crossfades to that moment's sounds (0 morning … 3 evening). */
  scene: (i: number) => void;
  /** Fades everything in or out - e.g. the section scrolled away or the tab was hidden. */
  hear: (on: boolean) => void;
  close: () => void;
};

/** A soft "mew": the pitch rises then falls while a resonant filter opens and closes like a mouth. */
function mewVoice(ctx: AudioContext, out: AudioNode) {
  const at = ctx.currentTime;
  const len = 0.7 + Math.random() * 0.3;
  const p = 0.9 + Math.random() * 0.25;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(470 * p, at);
  o.frequency.linearRampToValueAtTime(700 * p, at + len * 0.35);
  o.frequency.exponentialRampToValueAtTime(390 * p, at + len);
  const vib = ctx.createOscillator();
  vib.frequency.value = 6;
  const vibDepth = ctx.createGain();
  vibDepth.gain.value = 8;
  vib.connect(vibDepth).connect(o.frequency);
  const mouth = ctx.createBiquadFilter();
  mouth.type = "lowpass";
  mouth.Q.value = 7;
  mouth.frequency.setValueAtTime(450, at);
  mouth.frequency.linearRampToValueAtTime(2400, at + len * 0.3);
  mouth.frequency.linearRampToValueAtTime(800, at + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.28, at + 0.09);
  g.gain.setValueAtTime(0.28, at + len * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(mouth).connect(g).connect(out);
  for (const n of [o, vib]) {
    n.start(at);
    n.stop(at + len + 0.05);
  }
}

const getAC = () =>
  window.AudioContext ??
  (window as unknown as { webkitAudioContext?: typeof AudioContext })
    .webkitAudioContext;

let petCtx: AudioContext | null = null;
let petOut: GainNode | null = null;

/**
 * One meow, for petting the cat (hero "Pet", footer nose boop). Call it inside the click handler
 * so the browser lets sound start. Independent of the Rituals sound switch: petting is a direct ask.
 */
export function meow() {
  const AC = getAC();
  if (!AC) return;
  if (!petCtx) {
    petCtx = new AC();
    petOut = petCtx.createGain();
    petOut.gain.value = 0.55;
    petOut.connect(petCtx.destination);
  }
  void petCtx.resume();
  mewVoice(petCtx, petOut!);
}

export function createCatSounds(): CatSounds | null {
  const AC = getAC();
  if (!AC) return null;
  const ctx = new AC();
  const now = () => ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // One second of white noise, looped, is the raw material of every purr.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  let audible = false;
  let bus: GainNode | null = null;
  let stops: (() => void)[] = [];
  const timers = new Set<number>();

  /* ---- Voices ---- */

  /** A struck, decaying sine - the building block of the clink, the bell and the music box. */
  const ping = (
    out: AudioNode,
    freq: number,
    at: number,
    peak: number,
    decay: number,
  ) => {
    const o = ctx.createOscillator();
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + decay + 0.05);
  };

  const mew = (out: AudioNode) => mewVoice(ctx, out);

  /** The breakfast bowl: a light ceramic clink. */
  const clink = (out: AudioNode) => {
    const at = now();
    ping(out, 1870, at, 0.1, 0.6);
    ping(out, 2960, at, 0.05, 0.4);
    ping(out, 4230, at, 0.03, 0.25);
  };

  /** The bell inside the yarn ball: three quick jingles. */
  const bell = (out: AudioNode) => {
    const at = now();
    for (let i = 0; i < 3; i++) {
      const t = at + i * 0.09 + Math.random() * 0.02;
      ping(out, 2600 + Math.random() * 120, t, 0.06, 0.35);
      ping(out, 4100 + Math.random() * 160, t, 0.03, 0.2);
    }
  };

  /** A short "brrp?" trill - the sound a cat makes when it spots a toy. */
  const chirp = (out: AudioNode) => {
    const at = now();
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(650, at);
    o.frequency.exponentialRampToValueAtTime(1150, at + 0.16);
    const flutter = ctx.createOscillator();
    flutter.frequency.value = 32;
    const flutterDepth = ctx.createGain();
    flutterDepth.gain.value = 0.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.16, at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    const tremolo = ctx.createGain();
    tremolo.gain.value = 0.5;
    flutter.connect(flutterDepth).connect(tremolo.gain);
    o.connect(tremolo).connect(g).connect(out);
    for (const n of [o, flutter]) {
      n.start(at);
      n.stop(at + 0.25);
    }
  };

  /** A purr: low noise pulsed ~24×/s, swelling and easing with each slow breath. Returns its stop. */
  const purr = (out: AudioNode, level: number, rate = 24) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 340;
    const chest = ctx.createBiquadFilter();
    chest.type = "peaking";
    chest.frequency.value = 110;
    chest.gain.value = 9;
    const pulse = ctx.createGain();
    pulse.gain.value = 0.5;
    const pulseLfo = ctx.createOscillator();
    pulseLfo.frequency.value = rate;
    const pulseDepth = ctx.createGain();
    pulseDepth.gain.value = 0.5;
    pulseLfo.connect(pulseDepth).connect(pulse.gain);
    const breath = ctx.createGain();
    breath.gain.value = level * 0.65;
    const breathLfo = ctx.createOscillator();
    breathLfo.frequency.value = 0.38; // one breath ≈ 2.6s
    const breathDepth = ctx.createGain();
    breathDepth.gain.value = level * 0.35;
    breathLfo.connect(breathDepth).connect(breath.gain);
    src.connect(low).connect(chest).connect(pulse).connect(breath).connect(out);
    const nodes = [src, pulseLfo, breathLfo];
    nodes.forEach((n) => n.start());
    return () => nodes.forEach((n) => n.stop());
  };

  /** A slow music-box phrase in C major pentatonic. */
  const LULLABY = [1318.5, 1568, 1760, 1568, 1318.5, 1174.7, 1046.5];
  const lullaby = (out: AudioNode) => {
    const at = now();
    LULLABY.forEach((f, i) => {
      const t = at + i * 0.48;
      ping(out, f, t, 0.05, 1.6);
      ping(out, f * 2.76, t, 0.012, 0.5); // the tine's bright overtone
    });
  };

  /* ---- Scheduling ---- */

  // Sounds only fire while audible, so nothing piles up and bursts out on resume.
  const after = (sec: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (audible) fn();
    }, sec * 1000);
    timers.add(id);
  };
  const every = (min: number, max: number, fn: () => void, first: number) => {
    after(first, () => {
      fn();
      every(min, max, fn, min + Math.random() * (max - min));
    });
  };

  const scene = (i: number) => {
    if (bus) {
      const [old, oldStops] = [bus, stops];
      old.gain.setTargetAtTime(0, now(), 0.3);
      window.setTimeout(() => {
        oldStops.forEach((stop) => stop());
        old.disconnect();
      }, 1600);
    }
    timers.forEach(clearTimeout);
    timers.clear();
    stops = [];
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, now());
    out.gain.setTargetAtTime(1, now(), 0.4);
    out.connect(master);
    bus = out;

    if (i === 0) {
      after(0.5, () => mew(out));
      after(1.6, () => clink(out));
      every(9, 15, () => (Math.random() < 0.6 ? mew(out) : clink(out)), 10);
    } else if (i === 1) {
      after(0.4, () => bell(out));
      every(
        4,
        7,
        () =>
          Math.random() < 0.5
            ? bell(out)
            : Math.random() < 0.75
              ? chirp(out)
              : mew(out),
        4,
      );
    } else if (i === 2) {
      stops.push(purr(out, 0.9));
    } else {
      stops.push(purr(out, 0.5, 22));
      every(7, 9, () => lullaby(out), 1.2);
    }
  };

  const hear = (on: boolean) => {
    audible = on;
    if (on) void ctx.resume();
    master.gain.setTargetAtTime(on ? VOLUME : 0, now(), 0.35);
    if (!on) {
      window.setTimeout(() => {
        if (!audible) void ctx.suspend();
      }, 1500);
    }
  };

  const close = () => {
    audible = false;
    timers.forEach(clearTimeout);
    timers.clear();
    void ctx.close();
  };

  return { scene, hear, close };
}
