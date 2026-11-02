'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { primeBell, ringBell } from './bell'

export type MotionMode = 'full' | 'reduced' | 'off'

type Options = {
  mode: MotionMode
  /** Random blinks (eyes open). Kept under reduced motion. */
  blink: boolean
  /** Random ear flicks and swivels. */
  ears: boolean
  /** Random tail swishes. */
  tail: boolean
  /** Head and eyes follow a fine pointer. */
  follow: boolean
  /** Idle glances round the room (eyes open, awake). */
  glance: boolean
  /** Wears the collar: the bell rings on touch. */
  bell: boolean
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The head turns at most this far, in degrees. */
const MAX_TURN = 6
/** How far the face slides across the skull when he turns (head units). */
const FACE_X = 4.5
const FACE_Y = 3.5
/** Pupil travel inside the eye (head units). */
const LOOK_X = 3.5
const LOOK_Y = 2.6

type Aim = { turn: number; fx: number; fy: number; lx: number; ly: number }
const REST: Aim = { turn: 0, fx: 0, fy: 0, lx: 0, ly: 0 }

/**
 * Springs instead of tweens: the eyes get there first, the head follows with a little
 * overshoot, so nothing arrives on a timer. [stiffness, damping] per channel.
 */
const SPRING: Record<keyof Aim, [number, number]> = {
  turn: [0.045, 0.82],
  fx: [0.05, 0.8],
  fy: [0.05, 0.8],
  lx: [0.22, 0.6],
  ly: [0.22, 0.6],
}

/**
 * The mascot's life: blinks, glances, ear flicks and swivels, tail swishes, the head
 * following the pointer, a nuzzle when petted, and the collar bell.
 * Everything starts in effects (client only), so server and client markup always match.
 * Off-screen instances pause (IntersectionObserver) and stop their timers and springs.
 */
export function useMascotLife(
  root: RefObject<HTMLElement | null>,
  { mode, blink, ears, tail, follow, glance, bell: hasBell }: Options,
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
    const blinkNow = () => {
      flash('data-blink', '', 230)
      if (Math.random() < 0.2) later(330, () => flash('data-blink', '', 230))
    }

    /* Springs: head turn (plus roll), face slide, pupils. */
    const cur: Aim = { ...REST }
    const vel: Aim = { ...REST }
    let aim: Aim = { ...REST }
    let roll = 0
    let raf = 0
    let pointerAt = 0
    const keys = Object.keys(SPRING) as (keyof Aim)[]
    const write = () => {
      el.style.setProperty('--fluff-turn', `${cur.turn.toFixed(3)}deg`)
      el.style.setProperty('--fluff-face-x', `${cur.fx.toFixed(3)}px`)
      el.style.setProperty('--fluff-face-y', `${cur.fy.toFixed(3)}px`)
      el.style.setProperty('--fluff-look-x', `${cur.lx.toFixed(3)}px`)
      el.style.setProperty('--fluff-look-y', `${cur.ly.toFixed(3)}px`)
    }
    const tick = () => {
      raf = 0
      let moving = false
      for (const k of keys) {
        const [stiff, damp] = SPRING[k]
        const to = k === 'turn' ? aim.turn + roll : aim[k]
        vel[k] = (vel[k] + (to - cur[k]) * stiff) * damp
        cur[k] += vel[k]
        if (Math.abs(to - cur[k]) > 0.005 || Math.abs(vel[k]) > 0.005) moving = true
      }
      write()
      if (moving && alive) raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      if (full && alive && !raf) raf = requestAnimationFrame(tick)
    }

    // Petting: lean into the hand, then settle back (the spring does the overshoot).
    nuzzle.current = () => {
      roll = 7
      kick()
      later(1300, () => {
        roll = 0
        kick()
      })
    }

    const start = () => {
      if (alive) return
      alive = true
      if (blink) loop(2200, 6400, blinkNow)
      if (!full) return
      if (ears) {
        loop(4000, 11000, () => flash('data-flick', Math.random() < 0.5 ? 'l' : 'r', 700))
        loop(7000, 16000, () => flash('data-listen', Math.random() < 0.5 ? 'l' : 'r', rand(1800, 3600)))
      }
      if (tail) loop(6000, 14000, () => flash('data-swish', '', 1500))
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
      for (const a of ['data-blink', 'data-flick', 'data-listen', 'data-swish']) el.removeAttribute(a)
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
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      el.removeAttribute('data-paused')
      for (const v of ['--fluff-turn', '--fluff-face-x', '--fluff-face-y', '--fluff-look-x', '--fluff-look-y'])
        el.style.removeProperty(v)
    }
  }, [root, mode, blink, ears, tail, follow, glance])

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
