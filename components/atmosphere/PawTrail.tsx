'use client'

import { useMemo, useRef, type CSSProperties } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

type Anchor = 'top' | 'bottom' | 'left' | 'right'

/**
 * One leg of a trail, in "anchor space" on a 1440px-wide layout:
 *   top    → [x from left, y from top]       (runs along the top margin)
 *   bottom → [x from left, y from bottom]    (runs along the bottom margin / a gap above something)
 *   left   → [x from left, y from top]       (walks down the left gutter)
 *   right  → [x from right, y from top]      (walks down the right gutter)
 * Anchoring to the nearest edge keeps prints in empty space when the section changes height.
 */
export type PawSegment = { anchor: Anchor; points: [number, number][] }

const REF_W = 1440
const STRIDE = 120 // px between prints: spaced out so a trail reads as a calm walk, not a pattern
const OFFSET = 9 // left/right step either side of the path

/** Resamples the route at a fixed stride, alternating left/right paws, toes pointing the way it walks. */
function layout(segments: PawSegment[]): CSSProperties[] {
  const out: CSSProperties[] = []
  let side = 1
  for (const { anchor, points } of segments) {
    const sx = anchor === 'right' ? -1 : 1
    const sy = anchor === 'bottom' ? -1 : 1
    const legs = points.slice(1).map((b, i) => {
      const a = points[i]
      return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }
    })
    const total = legs.reduce((sum, leg) => sum + leg.len, 0)
    for (let d = STRIDE / 2; d < total; d += STRIDE) {
      let acc = 0
      for (const { a, b, len } of legs) {
        if (acc + len < d) {
          acc += len
          continue
        }
        const t = (d - acc) / len
        const ang = Math.atan2(sy * (b[1] - a[1]), sx * (b[0] - a[0])) // direction on screen
        const x = a[0] + (b[0] - a[0]) * t - Math.sin(ang) * OFFSET * side * sx
        const y = a[1] + (b[1] - a[1]) * t + Math.cos(ang) * OFFSET * side * sy
        side = -side
        const rotate = `${Math.round(((ang * 180) / Math.PI + 450) % 360)}deg`
        if (anchor === 'top') out.push({ left: `${(x / REF_W) * 100}%`, top: y, translate: '-50% -50%', rotate })
        else if (anchor === 'bottom')
          out.push({ left: `${(x / REF_W) * 100}%`, bottom: y, translate: '-50% 50%', rotate })
        else if (anchor === 'left') out.push({ left: x, top: y, translate: '-50% -50%', rotate })
        else out.push({ right: x, top: y, translate: '50% -50%', rotate })
        break
      }
    }
  }
  return out
}

/**
 * The cat's paw prints walking through a section (replaced the v1.2 yarn thread).
 * Prints ease in one after another, slowly, across the whole time the section is on screen
 * (ScrollTrigger scrub with a 1.4s lag, so the trail pads along just behind your scroll); scrolling back
 * up un-walks them. Always behind content (z-1), routed through empty space. 30px prints in --paw.
 * Desktop only; static under reduced motion.
 * Drop it in as a direct child of a `relative` section and pass a module-level route constant.
 */
export default function PawTrail({ segments }: { segments: PawSegment[] }) {
  const root = useRef<HTMLDivElement>(null)
  const prints = useMemo(() => layout(segments), [segments])

  useGSAP(
    () => {
      const section = root.current?.parentElement
      if (!section) return
      const mm = gsap.matchMedia()
      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
        (ctx) => {
          const { motion } = ctx.conditions as {
            motion: boolean
            reduce: boolean
          }
          const els = gsap.utils.toArray<SVGSVGElement>('[data-paw-print]')
          if (!motion) {
            gsap.set(els, { autoAlpha: 0.8 })
            return
          }
          // Long, overlapping fades (stagger 0.4 / duration 1) spread from "section entering" to
          // "section mostly passed" - roughly one print per 100px of scroll, never a burst.
          gsap.fromTo(
            els,
            { autoAlpha: 0, scale: 0.6 },
            {
              autoAlpha: 1,
              scale: 1,
              duration: 1,
              ease: 'silk',
              stagger: 0.4,
              scrollTrigger: {
                trigger: section,
                start: 'top 85%',
                end: 'bottom 30%',
                scrub: 1.4,
              },
            },
          )
        },
      )
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] hidden overflow-hidden lg:block"
    >
      {prints.map((style, i) => (
        <svg
          key={i}
          data-paw-print
          viewBox="-12 -14 24 26"
          className="absolute h-8 w-[30px] opacity-0"
          style={{ ...style, fill: 'var(--paw)' }}
        >
          <ellipse cx="0" cy="4" rx="7" ry="6" />
          <circle cx="-6.5" cy="-4" r="2.7" />
          <circle cx="-2.2" cy="-8.5" r="2.7" />
          <circle cx="2.8" cy="-8.5" r="2.7" />
          <circle cx="7" cy="-4" r="2.7" />
        </svg>
      ))}
    </div>
  )
}
