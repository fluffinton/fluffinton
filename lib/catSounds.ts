/**
 * Quiet cat sounds for "A day at Fluffinton". The purr and both meows are recordings of our own cat
 * (public/sounds/); the bowl, the bell, the chirp and the lullaby are synthesised with Web Audio.
 * Also `meow()`: a one-off meow when the cat is petted (a sleepy one when he is asleep).
 * Off until the visitor turns it on (browsers block sound before a click anyway).
 *   Morning    a meow and a bowl clink, now and then
 *   Midday     the yarn toy's little bell, a playful chirp, the odd meow
 *   Afternoon  a slow purr, and a sleepy meow now and then
 *   Evening    a softer purr under a music-box lullaby, and a sleepy meow now and then
 */

const VOLUME = 0.2 // master level: soft background, never loud
const PURR_FADE = 0.8 // seconds each pass of the purr overlaps the next, so the loop has no seam

/** The recordings, and how loud each plays (the sleepy meow is recorded louder than the meow). */
const CLIPS = {
  purr: { url: '/sounds/purr.mp3', gain: 1 },
  meow: { url: '/sounds/meow.mp3', gain: 1 },
  sleepy: { url: '/sounds/meow-sleepy.mp3', gain: 0.7 },
} as const
type Clip = keyof typeof CLIPS

export type CatSounds = {
  /** Crossfades to that moment's sounds (0 morning … 3 evening). */
  scene: (i: number) => void
  /** Fades everything in or out - e.g. the section scrolled away or the tab was hidden. */
  hear: (on: boolean) => void
  close: () => void
}

// Each file is downloaded once per page, then decoded once per audio context.
const files = new Map<Clip, Promise<ArrayBuffer>>()
const decoded = new WeakMap<BaseAudioContext, Map<Clip, Promise<AudioBuffer | null>>>()

function loadClip(ctx: BaseAudioContext, name: Clip) {
  let mine = decoded.get(ctx)
  if (!mine) decoded.set(ctx, (mine = new Map()))
  let buf = mine.get(name)
  if (!buf) {
    let file = files.get(name)
    if (!file) {
      file = fetch(CLIPS[name].url).then((r) => r.arrayBuffer())
      files.set(name, file)
    }
    // decodeAudioData takes ownership of the bytes it is given, so each context decodes a copy.
    buf = file.then((b) => ctx.decodeAudioData(b.slice(0))).catch(() => null)
    mine.set(name, buf)
  }
  return buf
}

/** Plays a recording once, at `level` times its own gain. Returns the source once it starts. */
async function playClip(ctx: BaseAudioContext, out: AudioNode, name: Clip, level = 1) {
  const buf = await loadClip(ctx, name)
  if (!buf) return null
  const src = ctx.createBufferSource()
  src.buffer = buf
  const g = ctx.createGain()
  g.gain.value = CLIPS[name].gain * level
  src.connect(g).connect(out)
  src.onended = () => g.disconnect()
  src.start()
  return src
}

const getAC = () =>
  window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext

let petCtx: AudioContext | null = null
let petOut: GainNode | null = null
let lastMeow: AudioBufferSourceNode | null = null

/**
 * One meow, for petting the cat (hero "Pet", footer nose boop): `'sleepy'` when he is asleep
 * (night mode). Call it inside the click handler so the browser lets sound start. Independent of
 * the Rituals sound switch: petting is a direct ask. A new pet cuts off a meow still playing.
 */
export function meow(kind: 'awake' | 'sleepy' = 'awake') {
  const AC = getAC()
  if (!AC) return
  if (!petCtx) {
    petCtx = new AC()
    petOut = petCtx.createGain()
    petOut.gain.value = 0.55
    petOut.connect(petCtx.destination)
  }
  void petCtx.resume()
  void playClip(petCtx, petOut!, kind === 'sleepy' ? 'sleepy' : 'meow').then((src) => {
    if (!src) return
    lastMeow?.stop()
    lastMeow = src
  })
}

export function createCatSounds(): CatSounds | null {
  const AC = getAC()
  if (!AC) return null
  const ctx = new AC()
  const now = () => ctx.currentTime
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  let audible = false
  let bus: GainNode | null = null
  let stops: (() => void)[] = []
  const timers = new Set<number>()

  /* ---- Voices ---- */

  /** A struck, decaying sine - the building block of the clink, the bell and the music box. */
  const ping = (out: AudioNode, freq: number, at: number, peak: number, decay: number) => {
    const o = ctx.createOscillator()
    o.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(peak, at + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    o.connect(g).connect(out)
    o.start(at)
    o.stop(at + decay + 0.05)
  }

  const mew = (out: AudioNode) => void playClip(ctx, out, 'meow', 0.6)
  const sleepyMew = (out: AudioNode) => void playClip(ctx, out, 'sleepy', 0.45)

  /** The breakfast bowl: a light ceramic clink. */
  const clink = (out: AudioNode) => {
    const at = now()
    ping(out, 1870, at, 0.1, 0.6)
    ping(out, 2960, at, 0.05, 0.4)
    ping(out, 4230, at, 0.03, 0.25)
  }

  /** The bell inside the yarn ball: three quick jingles. */
  const bell = (out: AudioNode) => {
    const at = now()
    for (let i = 0; i < 3; i++) {
      const t = at + i * 0.09 + Math.random() * 0.02
      ping(out, 2600 + Math.random() * 120, t, 0.06, 0.35)
      ping(out, 4100 + Math.random() * 160, t, 0.03, 0.2)
    }
  }

  /** A short "brrp?" trill - the sound a cat makes when it spots a toy. */
  const chirp = (out: AudioNode) => {
    const at = now()
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.setValueAtTime(650, at)
    o.frequency.exponentialRampToValueAtTime(1150, at + 0.16)
    const flutter = ctx.createOscillator()
    flutter.frequency.value = 32
    const flutterDepth = ctx.createGain()
    flutterDepth.gain.value = 0.5
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.16, at + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
    const tremolo = ctx.createGain()
    tremolo.gain.value = 0.5
    flutter.connect(flutterDepth).connect(tremolo.gain)
    o.connect(tremolo).connect(g).connect(out)
    for (const n of [o, flutter]) {
      n.start(at)
      n.stop(at + 0.25)
    }
  }

  /**
   * The cat's purr: the recording on repeat. Each pass fades in over the end of the one before,
   * so the 5-second clip loops without a click. Returns its stop.
   */
  const purr = (out: AudioNode, level: number) => {
    const g = ctx.createGain()
    g.gain.value = CLIPS.purr.gain * level
    g.connect(out)
    let stopped = false
    let timer = 0
    const live = new Set<AudioBufferSourceNode>()

    const pass = (buf: AudioBuffer, at: number) => {
      at = Math.max(at, now())
      const end = at + buf.duration
      const src = ctx.createBufferSource()
      src.buffer = buf
      const fade = ctx.createGain()
      fade.gain.setValueAtTime(0, at)
      fade.gain.linearRampToValueAtTime(1, at + PURR_FADE)
      fade.gain.setValueAtTime(1, end - PURR_FADE)
      fade.gain.linearRampToValueAtTime(0, end)
      src.connect(fade).connect(g)
      src.onended = () => {
        live.delete(src)
        fade.disconnect()
      }
      src.start(at)
      src.stop(end)
      live.add(src)
      queue(buf, end - PURR_FADE)
    }
    // Starts the next pass about a second before it is due. While the context is suspended its
    // clock stands still, so this just waits rather than piling passes up.
    const queue = (buf: AudioBuffer, at: number) => {
      if (stopped) return
      const wait = at - now() - 1
      if (wait > 0) timer = window.setTimeout(() => queue(buf, at), wait * 1000)
      else pass(buf, at)
    }

    void loadClip(ctx, 'purr').then((buf) => buf && queue(buf, now() + 0.05))
    return () => {
      stopped = true
      clearTimeout(timer)
      live.forEach((src) => src.stop())
      window.setTimeout(() => g.disconnect(), 100)
    }
  }

  /** A slow music-box phrase in C major pentatonic. */
  const LULLABY = [1318.5, 1568, 1760, 1568, 1318.5, 1174.7, 1046.5]
  const lullaby = (out: AudioNode) => {
    const at = now()
    LULLABY.forEach((f, i) => {
      const t = at + i * 0.48
      ping(out, f, t, 0.05, 1.6)
      ping(out, f * 2.76, t, 0.012, 0.5) // the tine's bright overtone
    })
  }

  /* ---- Scheduling ---- */

  // Sounds only fire while audible, so nothing piles up and bursts out on resume.
  const after = (sec: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      if (audible) fn()
    }, sec * 1000)
    timers.add(id)
  }
  const every = (min: number, max: number, fn: () => void, first: number) => {
    after(first, () => {
      fn()
      every(min, max, fn, min + Math.random() * (max - min))
    })
  }

  const scene = (i: number) => {
    if (bus) {
      const [old, oldStops] = [bus, stops]
      old.gain.setTargetAtTime(0, now(), 0.3)
      window.setTimeout(() => {
        oldStops.forEach((stop) => stop())
        old.disconnect()
      }, 1600)
    }
    timers.forEach(clearTimeout)
    timers.clear()
    stops = []
    const out = ctx.createGain()
    out.gain.setValueAtTime(0, now())
    out.gain.setTargetAtTime(1, now(), 0.4)
    out.connect(master)
    bus = out

    if (i === 0) {
      after(0.5, () => mew(out))
      after(1.6, () => clink(out))
      every(9, 15, () => (Math.random() < 0.6 ? mew(out) : clink(out)), 10)
    } else if (i === 1) {
      after(0.4, () => bell(out))
      every(4, 7, () => (Math.random() < 0.5 ? bell(out) : Math.random() < 0.75 ? chirp(out) : mew(out)), 4)
    } else if (i === 2) {
      stops.push(purr(out, 0.9))
      every(12, 20, () => sleepyMew(out), 6)
    } else {
      stops.push(purr(out, 0.5))
      every(7, 9, () => lullaby(out), 1.2)
      every(14, 22, () => sleepyMew(out), 9)
    }
  }

  const hear = (on: boolean) => {
    audible = on
    if (on) void ctx.resume()
    master.gain.setTargetAtTime(on ? VOLUME : 0, now(), 0.35)
    if (!on) {
      window.setTimeout(() => {
        if (!audible) void ctx.suspend()
      }, 1500)
    }
  }

  const close = () => {
    audible = false
    timers.forEach(clearTimeout)
    timers.clear()
    void ctx.close()
  }

  return { scene, hear, close }
}
