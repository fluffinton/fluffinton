'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { primeBell, ringBell } from './bell'
import { tailShape, type TailRig } from './tail'

export type MotionMode = 'full' | 'reduced' | 'off'

/** Beats a scene can call at a moment of its choosing. Quietly ignored without full motion. */
export type MascotControls = {
  /** Twitch one ear. */
  flick: (side: 'l' | 'r') => void
  /** Look towards (x, y), each -1 to 1, for `ms`, then back. */
  glance: (x: number, y?: number, ms?: number) => void
}

type Options = {
  mode: MotionMode
  /** Random blinks (eyes open). Kept under reduced motion. */
  blink: boolean
  /** Random ear flicks and swivels. */
  ears: boolean
  /** The tail to sway, if the pose has one. */
  tail?: TailRig
  /** Head, face and pupils follow a fine pointer. */
  follow: boolean
  /** Idle glances round the room (eyes open, awake). */
  glance: boolean
  /** Wears the collar: the bell rings on touch. */
  bell: boolean
  /** Filled with the scripted beats while he is alive. */
  control?: RefObject<MascotControls | null>
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The head turns at most this far, in degrees. */
const MAX_TURN = 6
/** How far the face slides across the skull when he turns (head units). */
const FACE_X = 4.5
const FACE_Y = 3.5

/** Pupil travel inside the eye (head units). */
const LOOK_X = 3
const LOOK_Y = 2.4

type Aim = { turn: number; fx: number; fy: number; lx: number; ly: number }
const REST: Aim = { turn: 0, fx: 0, fy: 0, lx: 0, ly: 0 }

/**
 * Springs instead of tweens: the eyes get there first, the head follows with a little
 * overshoot, so nothing arrives on a timer. [stiffness, damping] per channel, per 60 Hz frame.
 */
const SPRING: Record<keyof Aim, [number, number]> = {
  turn: [0.045, 0.82],
  fx: [0.05, 0.8],
  fy: [0.05, 0.8],
  lx: [0.22, 0.6],
  ly: [0.22, 0.6],
}

/** A swell that rises and falls over `p` from 0 to 1. */
const swell = (p: number) => (p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p) ** 2)

/**
 * The mascot's life: blinks, glances, ear flicks and swivels, a tail that never stops
 * moving (with the odd swish and tip flick), the head following the pointer, a nuzzle
 * when petted, and the collar bell.
 * Everything starts in effects (client only), so server and client markup always match.
 * Off-screen instances pause (IntersectionObserver) and stop their timers and frames.
 */
export function useMascotLife(
  root: RefObject<HTMLElement | null>,
  { mode, blink, ears, tail, follow, glance, bell: hasBell, control: controlRef }: Options,
) {
  const petTimer = useRef(0)
  const nuzzle = useRef<(() => void) | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el || mode === 'off') return
    const full = mode === 'full'
    const timers = new Set<number>()
    let alive = false

    const later = (ms: number, fn: () => void) => {
      const t = window.setTimeout(() => {
        timers.delete(t)
        fn()
      }, ms)
      timers.add(t)
    }
    const flash = (attr: string, value: string, ms: number) => {
      el.removeAttribute(attr)
      void el.getBoundingClientRect() // restart the animation if it is already running
      el.setAttribute(attr, value)
      later(ms, () => el.removeAttribute(attr))
    }
    const loop = (min: number, max: number, beat: () => void) => {
      const next = () =>
        later(rand(min, max), () => {
          if (!alive) return
          beat()
          next()
        })
      next()
    }
    /* At rest his ears are part of one unclipped skull; data-ears swaps in the cut-out, moving ears
       for as long as a beat needs them (plus the ease home). See globals.css. */
    let earsUntil = 0
    const earsFor = (ms: number) => {
      el.setAttribute('data-ears', '')
      earsUntil = Math.max(earsUntil, performance.now() + ms)
      later(ms + 20, () => {
        if (performance.now() >= earsUntil) el.removeAttribute('data-ears')
      })
    }
    const blinkNow = () => {
      flash('data-blink', '', 230)
      if (Math.random() < 0.2) later(330, () => flash('data-blink', '', 230))
    }

    /* The tail: a phase that keeps advancing, its pace and swing nudged by beats. */
    const tailEls = tail
      ? {
          fill: el.querySelector<SVGPathElement>('.fluff-tail-fill'),
          shade: el.querySelector<SVGPathElement>('.fluff-tail-shade'),
          marks: el.querySelector<SVGPathElement>('.fluff-tail-marks'),
          line: el.querySelector<SVGPathElement>('.fluff-tail-line'),
        }
      : null
    // Each cat keeps its own tempo, so a row of them never swings in step.
    const tempo = rand(0.9, 1.1)
    let phase = 0
    let swishAt = -1
    let twitchAt = -1
    const drawTail = (now: number, dt: number) => {
      if (!tail || !tailEls) return
      const sw = swishAt < 0 ? 0 : swell((now - swishAt) / 1500)
      const tw = twitchAt < 0 ? 0 : Math.sin(Math.PI * clamp((now - twitchAt) / 520, 0, 1))
      if (swishAt >= 0 && now - swishAt > 1500) swishAt = -1
      if (twitchAt >= 0 && now - twitchAt > 520) twitchAt = -1
      phase += dt * ((Math.PI * 2) / tail.period) * tempo * (1 + sw * 0.9)
      const s = tailShape(tail, phase, sw, tw)
      tailEls.fill?.setAttribute('d', s.line)
      tailEls.line?.setAttribute('d', s.line)
      tailEls.shade?.setAttribute('d', s.shade)
      tailEls.marks?.setAttribute('d', s.marks)
    }

    /* Springs: head turn (plus roll), face slide, pupils. */
    const cur: Aim = { ...REST }
    const vel: Aim = { ...REST }
    let aim: Aim = { ...REST }
    let roll = 0
    let settled = true
    let raf = 0
    let last = 0
    let pointerAt = 0
    const keys = Object.keys(SPRING) as (keyof Aim)[]
    const springs = (steps: number) => {
      let moving = false
      for (let n = 0; n < steps; n++) {
        for (const k of keys) {
          const [stiff, damp] = SPRING[k]
          const to = k === 'turn' ? aim.turn + roll : aim[k]
          vel[k] = (vel[k] + (to - cur[k]) * stiff) * damp
          cur[k] += vel[k]
          if (Math.abs(to - cur[k]) > 0.005 || Math.abs(vel[k]) > 0.005) moving = true
        }
      }
      el.style.setProperty('--fluff-turn', `${cur.turn.toFixed(3)}deg`)
      el.style.setProperty('--fluff-face-x', `${cur.fx.toFixed(3)}px`)
      el.style.setProperty('--fluff-face-y', `${cur.fy.toFixed(3)}px`)
      el.style.setProperty('--fluff-look-x', `${cur.lx.toFixed(3)}px`)
      el.style.setProperty('--fluff-look-y', `${cur.ly.toFixed(3)}px`)
      settled = !moving
    }
    const tick = (now: number) => {
      raf = 0
      if (!alive) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      if (!settled) springs(Math.max(1, Math.round(dt * 60)))
      drawTail(now, dt)
      // The tail keeps the frames coming; without one, stop once the springs settle.
      if (tail || !settled) raf = requestAnimationFrame(tick)
      else last = 0
    }
    const kick = () => {
      settled = false
      if (full && alive && !raf) raf = requestAnimationFrame(tick)
    }

    // Petting: lean into the hand, then settle back (the spring does the overshoot).
    nuzzle.current = () => {
      earsFor(2000)
      roll = 7
      kick()
      later(1300, () => {
        roll = 0
        kick()
      })
    }

    if (controlRef)
      controlRef.current = {
        flick: (side) => {
          if (!full || !alive) return
          earsFor(760)
          flash('data-flick', side, 700)
        },
        glance: (gx, gy = 0, ms = 900) => {
          if (!full || !alive) return
          aim = { turn: gx * 3, fx: gx * FACE_X * 0.8, fy: gy * FACE_Y, lx: gx * LOOK_X, ly: gy * LOOK_Y }
          kick()
          later(ms, () => {
            aim = { ...REST }
            kick()
          })
        },
      }

    const start = () => {
      if (alive) return
      alive = true
      last = 0
      if (blink) loop(2200, 6400, blinkNow)
      if (!full) return
      if (tail) {
        raf = requestAnimationFrame(tick)
        loop(5000, 12000, () => {
          if (Math.random() < 0.55) twitchAt = performance.now()
          else swishAt = performance.now()
        })
      }
      if (ears) {
        loop(4000, 11000, () => {
          earsFor(760)
          flash('data-flick', Math.random() < 0.5 ? 'l' : 'r', 700)
        })
        loop(7000, 16000, () => {
          const hold = rand(1800, 3600)
          earsFor(hold + 1000)
          flash('data-listen', Math.random() < 0.5 ? 'l' : 'r', hold)
        })
      }
      if (glance)
        loop(3200, 8500, () => {
          if (performance.now() - pointerAt < 2500) return
          const gx = rand(-1, 1)
          const gy = rand(-0.7, 0.5)
          aim = { turn: gx * 3, fx: gx * FACE_X * 0.8, fy: gy * FACE_Y, lx: gx * LOOK_X, ly: gy * LOOK_Y }
          roll = Math.random() < 0.35 ? rand(-4, 4) : 0
          if (blink && Math.random() < 0.3) blinkNow()
          kick()
          later(rand(1200, 2800), () => {
            if (performance.now() - pointerAt < 2500) return
            aim = { ...REST }
            roll = 0
            kick()
          })
        })
    }
    const stop = () => {
      alive = false
      timers.forEach(clearTimeout)
      timers.clear()
      cancelAnimationFrame(raf)
      raf = 0
      for (const a of ['data-blink', 'data-flick', 'data-listen', 'data-ears']) el.removeAttribute(a)
    }

    /* Pointer follow (fine pointers only). */
    const head = el.querySelector<SVGGElement>('.fluff-head')
    const tracks = full && follow && !!head && window.matchMedia('(pointer: fine)').matches
    const onMove = (e: PointerEvent) => {
      if (!alive || !head) return
      pointerAt = performance.now()
      const r = head.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const reach = Math.max(r.width, 120) * 2
      const gx = clamp(dx / reach, -1, 1)
      const gy = clamp(dy / reach, -1, 1)
      aim = {
        turn: clamp((dx / (window.innerWidth / 2)) * MAX_TURN, -MAX_TURN, MAX_TURN),
        fx: gx * FACE_X,
        fy: gy * FACE_Y,
        lx: gx * LOOK_X,
        ly: gy * LOOK_Y,
      }
      kick()
    }
    const onLeave = () => {
      aim = { ...REST }
      kick()
    }
    if (tracks) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }

    const io = new IntersectionObserver(([entry]) => {
      el.toggleAttribute('data-paused', !entry.isIntersecting)
      if (entry.isIntersecting) start()
      else stop()
    })
    io.observe(el)
    return () => {
      io.disconnect()
      stop()
      nuzzle.current = null
      if (controlRef) controlRef.current = null
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      el.removeAttribute('data-paused')
      for (const v of ['--fluff-turn', '--fluff-face-x', '--fluff-face-y', '--fluff-look-x', '--fluff-look-y'])
        el.style.removeProperty(v)
      if (tail && tailEls) {
        tailEls.fill?.setAttribute('d', tail.still.line)
        tailEls.line?.setAttribute('d', tail.still.line)
        tailEls.shade?.setAttribute('d', tail.still.shade)
        tailEls.marks?.setAttribute('d', tail.still.marks)
      }
    }
  }, [root, mode, blink, ears, tail, follow, glance, controlRef])

  /* The collar bell rings once each time the cursor (or a finger) touches it. */
  useEffect(() => {
    const el = root.current
    const bell = hasBell ? el?.querySelector<SVGGElement>('.fluff-bell') : null
    if (!el || !bell) return
    primeBell()
    let last = 0
    let swing = 0
    const ring = () => {
      const now = performance.now()
      if (now - last < 300) return
      last = now
      ringBell()
      el.removeAttribute('data-ring')
      void el.getBoundingClientRect()
      el.setAttribute('data-ring', '')
      window.clearTimeout(swing)
      swing = window.setTimeout(() => el.removeAttribute('data-ring'), 1000)
    }
    bell.addEventListener('pointerenter', ring)
    return () => {
      bell.removeEventListener('pointerenter', ring)
      window.clearTimeout(swing)
      el.removeAttribute('data-ring')
    }
  }, [root, hasBell])

  useEffect(() => () => window.clearTimeout(petTimer.current), [])

  /** Petting: slow-blink (or a sleepy stir), ears relax, a nuzzle, hearts and a "prrr". */
  const pet = () => {
    const el = root.current
    if (!el || mode === 'off') return
    el.removeAttribute('data-pet')
    void el.getBoundingClientRect() // restart the CSS animations on repeat pets
    el.setAttribute('data-pet', '')
    nuzzle.current?.()
    window.clearTimeout(petTimer.current)
    petTimer.current = window.setTimeout(() => el.removeAttribute('data-pet'), 2000)
  }

  return { pet }
}
