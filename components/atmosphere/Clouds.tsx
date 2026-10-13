'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

/**
 * Large, heavily blurred cloud shapes that drift behind a section (GSAP, drift ease, yoyo).
 * `tone="soft"` uses Sky 100 for white sections; `tone="canvas"` uses the page colour for Mist bands.
 * Pass each cloud's position/size as Tailwind classes, e.g. "left-[-6%] top-[6%] h-[360px] w-[520px]".
 */
export default function Clouds({ clouds, tone = 'soft' }: { clouds: string[]; tone?: 'soft' | 'canvas' }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-cloud]').forEach((el) => {
          gsap.to(el, {
            xPercent: gsap.utils.random(-8, 10),
            yPercent: gsap.utils.random(-12, 6),
            scale: gsap.utils.random(1.04, 1.16),
            duration: gsap.utils.random(16, 28),
            ease: 'drift',
            yoyo: true,
            repeat: -1,
          })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {clouds.map((position, i) => (
        <div
          key={i}
          data-cloud
          className={`absolute rounded-full blur-[64px] ${tone === 'soft' ? 'bg-primary-soft opacity-80' : 'bg-canvas opacity-90'} ${position}`}
        />
      ))}
    </div>
  )
}
