'use client'

/**
 * The collar bell's jingle, synthesised (no audio file): a few inharmonic partials with a
 * fast decay, struck twice like the ball inside rattling. One shared AudioContext.
 *
 * Browsers keep audio locked until the visitor first clicks, taps or presses a key, so
 * the first touches before that stay silent. primeBell() unlocks on that first gesture.
 */
let ctx: AudioContext | null = null
let primed = false

function context() {
  if (!ctx && typeof window !== 'undefined' && 'AudioContext' in window) ctx = new AudioContext()
  return ctx
}

/** Unlock audio on the visitor's first gesture, so a later cursor touch can ring. */
export function primeBell() {
  if (primed || typeof window === 'undefined') return
  primed = true
  const unlock = () => {
    void context()?.resume()
    window.removeEventListener('pointerdown', unlock, true)
    window.removeEventListener('keydown', unlock, true)
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
}

function strike(ac: AudioContext, at: number, pitch: number, level: number) {
  const out = ac.createGain()
  out.gain.setValueAtTime(0, at)
  out.gain.linearRampToValueAtTime(level, at + 0.004)
  out.gain.exponentialRampToValueAtTime(0.0001, at + 0.55)
  out.connect(ac.destination)
  for (const [ratio, amp] of [
    [1, 1],
    [2.76, 0.45],
    [5.4, 0.22],
    [8.93, 0.1],
  ]) {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = 'sine'
    osc.frequency.value = pitch * ratio
    g.gain.value = amp
    osc.connect(g).connect(out)
    osc.start(at)
    osc.stop(at + 0.6)
  }
}

/** One jingle. Silent until audio is unlocked. */
export function ringBell() {
  const ac = context()
  if (!ac || ac.state !== 'running') return
  const now = ac.currentTime
  strike(ac, now, 1960, 0.07)
  strike(ac, now + 0.075, 2140, 0.035)
}
