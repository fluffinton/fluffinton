'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

/**
 * Laser-pointer cursor: the red dot a cat would chase.
 *
 * - The dot is the native cursor image (drawn once below), so the OS moves it with the pointer.
 *   A dot drawn by the page can only move when the page renders a frame, so it always trails the hand.
 * - The glow follows the pointer on the page. Fast moves leave a streak that fades in ~0.12s (full-screen canvas).
 * - The glow shimmers with laser speckle, redrawn ~14×/s like the film grain.
 * - Every press brings the Persian's paw down on the dot. Like a real laser, the dot stays on top of the paw.
 *
 * Opt elements in with data attributes - no wiring per component:
 *   data-cursor="link"   glow swells and breathes
 *   data-cursor="magnet" same look as link; add data-magnetic so the element pulls toward the pointer
 *   data-cursor="text"   glow spreads wide and soft across the headline
 *   data-cursor="play"   glow breathes + a Sky tag beside the dot from data-cursor-label (e.g. "Bat!")
 *
 * Only runs for fine pointers without reduced motion; otherwise the native cursor stays.
 */

/** Laser red as an RGB triplet for canvas drawing - the same value as --color-laser-red. */
const RED = '255, 45, 70'
const HOT = '255, 196, 204' // the dot's hot ring and bright speckle grains
const DOT = 24 // px box of the cursor image; the hotspot is its centre
const TRAIL_MS = 120 // how long a streak lingers behind the dot
const SPECKLE = 44 // px across the speckle shimmer
const SPECKLE_FPS = 14

type Point = { x: number; y: number; t: number }

/** The dot as a PNG: a 10px core, white-hot in the middle and burning out to laser red, inside a tight glow. */
function dotImage(scale: number) {
  const c = document.createElement('canvas')
  c.width = c.height = DOT * scale
  const g = c.getContext('2d')
  if (!g) return ''
  g.scale(scale, scale)
  const m = DOT / 2
  const glow = g.createRadialGradient(m, m, 0, m, m, m)
  glow.addColorStop(0.3, `rgba(${RED}, 0.9)`)
  glow.addColorStop(0.55, `rgba(${RED}, 0.32)`)
  glow.addColorStop(1, `rgba(${RED}, 0)`)
  g.fillStyle = glow
  g.fillRect(0, 0, DOT, DOT)
  const core = g.createRadialGradient(m, m, 0, m, m, 5)
  core.addColorStop(0.25, '#fff')
  core.addColorStop(0.48, `rgb(${HOT})`)
  core.addColorStop(0.9, `rgb(${RED})`)
  g.fillStyle = core
  g.beginPath()
  g.arc(m, m, 5, 0, Math.PI * 2)
  g.fill()
  return c.toDataURL('image/png')
}

/** The `cursor` value for the dot, in the first syntax this browser accepts (sharp on Retina where it can be). */
function dotCursor() {
  const [one, two] = [dotImage(1), dotImage(2)]
  if (!one) return null
  const tail = `${DOT / 2} ${DOT / 2}, crosshair`
  return (
    [
      `image-set(url("${one}") 1x, url("${two}") 2x) ${tail}`,
      `-webkit-image-set(url("${one}") 1x, url("${two}") 2x) ${tail}`,
      `url("${one}") ${tail}`,
    ].find((value) => CSS.supports('cursor', value)) ?? null
  )
}

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const laser = useRef<HTMLDivElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const speckle = useRef<HTMLCanvasElement>(null)
  const trail = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const paw = useRef<HTMLDivElement>(null)
  const ripple = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const html = document.documentElement
        const laserEl = laser.current!
        const haloEl = halo.current!
        const labelEl = label.current!
        const pawEl = paw.current!
        const rippleEl = ripple.current!
        const trailEl = trail.current!
        const tctx = trailEl.getContext('2d')
        const sctx = speckle.current!.getContext('2d')
        const cursor = dotCursor()
        if (!tctx || !sctx || !cursor) return
        html.style.setProperty('--laser-cursor', cursor)
        html.classList.add('has-cursor', 'cursor-hidden')

        const setX = gsap.quickSetter(laserEl, 'x', 'px')
        const setY = gsap.quickSetter(laserEl, 'y', 'px')
        setX(-200)
        setY(-200)
        gsap.set([pawEl, rippleEl], { xPercent: -50, yPercent: -50, autoAlpha: 0 })

        /* ---- Streak: a tapered ribbon through the last ~0.12s of pointer positions ---- */
        let vw = 0
        let vh = 0
        let dpr = 1
        const resize = () => {
          dpr = Math.min(window.devicePixelRatio || 1, 2)
          vw = window.innerWidth
          vh = window.innerHeight
          trailEl.width = Math.round(vw * dpr)
          trailEl.height = Math.round(vh * dpr)
        }
        resize()

        const pts: Point[] = []
        let drawn = false // something is on the trail canvas that needs clearing

        // Each point is offset along its normal; older points are thinner, so the ribbon tapers to the tail.
        const ribbon = (width: number, now: number) => {
          const n = pts.length
          const edge = (i: number, side: 1 | -1) => {
            const a = pts[Math.max(0, i - 1)]
            const b = pts[Math.min(n - 1, i + 1)]
            const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
            const hw = (width / 2) * Math.max(0, 1 - (now - pts[i].t) / TRAIL_MS) * side
            return [pts[i].x - ((b.y - a.y) / len) * hw, pts[i].y + ((b.x - a.x) / len) * hw] as const
          }
          tctx.beginPath()
          for (let i = 0; i < n; i++) {
            const [x, y] = edge(i, 1)
            if (i) tctx.lineTo(x, y)
            else tctx.moveTo(x, y)
          }
          for (let i = n - 1; i >= 0; i--) tctx.lineTo(...edge(i, -1))
          tctx.closePath()
        }

        const drawTrail = (now: number) => {
          while (pts.length && now - pts[0].t > TRAIL_MS) pts.shift()
          if (!drawn && pts.length < 2) return
          tctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          tctx.clearRect(0, 0, vw, vh)
          drawn = pts.length > 1
          if (!drawn) return
          const tail = pts[0]
          const head = pts[pts.length - 1]
          // Two passes: a wide soft glow, then the hot thin streak.
          for (const [width, alpha] of [
            [16, 0.16],
            [5, 0.7],
          ]) {
            const grad = tctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
            grad.addColorStop(0, `rgba(${RED}, 0)`)
            grad.addColorStop(1, `rgba(${RED}, ${alpha})`)
            tctx.fillStyle = grad
            ribbon(width, now)
            tctx.fill()
          }
        }

        /* ---- Speckle: the grainy shimmer real laser light has on a matte surface ---- */
        sctx.setTransform(2, 0, 0, 2, 0, 0)
        const drawSpeckle = () => {
          const c = SPECKLE / 2
          sctx.clearRect(0, 0, SPECKLE, SPECKLE)
          for (let i = 0; i < 70; i++) {
            const ang = Math.random() * Math.PI * 2
            const r = c * Math.abs(Math.random() + Math.random() - 1) // triangular: grains crowd the centre
            const a = ((1 - r / c) * (0.2 + Math.random() * 0.7)).toFixed(2)
            const s = Math.random() < 0.25 ? 1.5 : 1
            sctx.fillStyle = Math.random() < 0.3 ? `rgba(${HOT}, ${a})` : `rgba(${RED}, ${a})`
            sctx.fillRect(c + Math.cos(ang) * r - s / 2, c + Math.sin(ang) * r - s / 2, s, s)
          }
        }

        let lastSpeckle = 0
        const tick = (time: number) => {
          drawTrail(performance.now())
          if (time - lastSpeckle > 1 / SPECKLE_FPS && !html.classList.contains('cursor-hidden')) {
            lastSpeckle = time
            drawSpeckle()
          }
        }
        gsap.ticker.add(tick)

        /* ---- Modes ---- */
        let hover: HTMLElement | null = null
        let mode = 'default'

        const setMode = (next: string, text = '') => {
          mode = next
          laserEl.dataset.mode = next
          // Keep the old text while the tag fades out.
          if (text) labelEl.textContent = text
        }

        // Magnetic release: the element springs home with the knead ease.
        const release = (el: HTMLElement | null) => {
          if (el?.hasAttribute('data-magnetic')) {
            gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'knead', overwrite: 'auto' })
          }
        }

        const onMove = (e: PointerEvent) => {
          if (e.pointerType === 'touch') return
          html.classList.remove('cursor-hidden')
          setX(e.clientX)
          setY(e.clientY)

          const now = performance.now()
          const samples = e.getCoalescedEvents?.()
          for (const p of samples?.length ? samples : [e]) pts.push({ x: p.clientX, y: p.clientY, t: now })

          if (hover && mode === 'magnet' && hover.hasAttribute('data-magnetic')) {
            const r = hover.getBoundingClientRect()
            gsap.to(hover, {
              x: gsap.utils.clamp(-18, 18, (e.clientX - (r.left + r.width / 2)) * 0.32),
              y: gsap.utils.clamp(-14, 14, (e.clientY - (r.top + r.height / 2)) * 0.32),
              duration: 0.6,
              ease: 'silk',
              overwrite: 'auto',
            })
          }
        }

        const onOver = (e: PointerEvent) => {
          const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]') ?? null
          if (target === hover) return
          release(hover)
          hover = target
          setMode(target?.dataset.cursor ?? 'default', target?.dataset.cursorLabel ?? '')
        }

        const onLeave = () => {
          html.classList.add('cursor-hidden')
          release(hover)
          hover = null
          setMode('default')
          pts.length = 0 // no streak across the screen when the pointer comes back somewhere else
        }

        /*
         * Presses. On the toys (data-cursor="play": yarn, the cat, the suites strip) a paw pounces on the dot,
         * and the dot ends up on top of it. Everywhere else the press is quiet: one faint ring of light.
         */
        let swat: gsap.core.Timeline | undefined
        const onDown = (e: PointerEvent) => {
          if (e.pointerType === 'touch' || e.button !== 0) return
          const { clientX: x, clientY: y } = e
          swat?.kill()
          const playful = (e.target as Element | null)?.closest('[data-cursor="play"]')
          if (!playful) {
            swat = gsap
              .timeline()
              .fromTo(
                rippleEl,
                { x, y, scale: 0.3, autoAlpha: 0.9 },
                { scale: 1, autoAlpha: 0, duration: 0.55, ease: 'power2.out' },
              )
              .fromTo(haloEl, { scale: 1.2 }, { scale: 1, duration: 0.45, ease: 'silk' }, 0)
            return
          }
          swat = gsap
            .timeline()
            // The paw comes down toward the page: big at first, then it lands hard…
            .fromTo(
              pawEl,
              { x, y: y + 26, scale: 1.7, rotation: gsap.utils.random(-18, 18), autoAlpha: 0 },
              { y, scale: 1, autoAlpha: 1, duration: 0.17, ease: 'power3.in' },
            )
            // …squashes on impact…
            .to(pawEl, { scaleX: 1.07, scaleY: 0.9, duration: 0.07, ease: 'power2.out' })
            .to(pawEl, { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'knead' })
            // …and lifts away empty.
            .to(pawEl, { y: y + 12, scale: 1.18, autoAlpha: 0, duration: 0.45, ease: 'purr' }, '+=0.1')
            // The light flares on the paw as it lands.
            .fromTo(haloEl, { scale: 1.7 }, { scale: 1, duration: 0.6, ease: 'pounce' }, 0.17)
        }

        window.addEventListener('pointermove', onMove, { passive: true })
        window.addEventListener('pointerdown', onDown, { passive: true })
        window.addEventListener('resize', resize)
        document.addEventListener('pointerover', onOver)
        html.addEventListener('mouseleave', onLeave)

        return () => {
          gsap.ticker.remove(tick)
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerdown', onDown)
          window.removeEventListener('resize', resize)
          document.removeEventListener('pointerover', onOver)
          html.removeEventListener('mouseleave', onLeave)
          html.classList.remove('has-cursor', 'cursor-hidden')
          html.style.removeProperty('--laser-cursor')
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden="true" className="cursor-root pointer-events-none fixed inset-0 z-[100]">
      <canvas ref={trail} className="absolute inset-0 size-full" />
      <div ref={ripple} className="laser-ripple fixed top-0 left-0" />
      <div ref={paw} className="laser-paw fixed top-0 left-0 w-14">
        <Paw />
      </div>
      <div ref={laser} data-mode="default" className="laser fixed top-0 left-0">
        <div ref={halo} className="laser-halo" />
        <canvas ref={speckle} width={SPECKLE * 2} height={SPECKLE * 2} className="laser-speckle" />
        <span ref={label} className="laser-tag" />
      </div>
    </div>
  )
}

/** The Persian's front paw seen from above: four toes, a fluffy back and the house Midnight outline. */
function Paw() {
  const shapes = (
    <>
      <circle cx="15" cy="25" r="8" />
      <circle cx="25" cy="18" r="9" />
      <circle cx="39" cy="18" r="9" />
      <circle cx="49" cy="25" r="8" />
      <ellipse cx="32" cy="39" rx="20" ry="17" />
    </>
  )
  return (
    <svg viewBox="0 0 64 64" className="block h-auto w-full overflow-visible">
      {/* Outline pass, then a fill pass on top, so only the outer edge of the toes + palm shows. */}
      <g strokeWidth="3" style={{ fill: 'var(--cat-fill)', stroke: 'var(--cat-line)' }}>
        {shapes}
      </g>
      <g style={{ fill: 'var(--cat-fill)' }}>{shapes}</g>
      {/* Toe creases and side tufts */}
      <g fill="none" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" style={{ stroke: 'var(--cat-line)' }}>
        <path d="M19.5 22Q21 26 22.5 29M32 14V23M44.5 22Q43 26 41.5 29" />
        <path d="M13 42Q16 44 16 48M51 42Q48 44 48 48" />
      </g>
    </svg>
  )
}
