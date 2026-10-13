'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

/**
 * Film grain over the whole site: the "printed" texture that stops flat white from feeling digital.
 * One oversized noise tile, jumped to a random offset ~11×/s by GSAP so it shimmers like film.
 * Sits under the cursor (z 95 < 100) and ignores the pointer. Static under reduced motion.
 */
export default function Grain() {
  const ref = useRef<SVGSVGElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const jump = () =>
        gsap.set(ref.current, {
          xPercent: gsap.utils.random(-10, 10, 0.5),
          yPercent: gsap.utils.random(-10, 10, 0.5),
        })
      const flicker = gsap.to({}, { duration: 0.09, repeat: -1, onRepeat: jump })
      return () => flicker.kill()
    })
    return () => mm.revert()
  })

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed -left-1/2 -top-1/2 z-[95] h-[200%] w-[200%] opacity-[0.05] dark:opacity-[0.06]"
    >
      <filter id="fluffinton-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#fluffinton-grain)" />
    </svg>
  )
}
