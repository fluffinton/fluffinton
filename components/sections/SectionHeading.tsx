'use client'

import { useRef, type ReactNode } from 'react'
import { gsap, STAGGER, useGSAP } from '@/lib/gsap'

type Props = {
  id: string
  eyebrow: string
  /** One entry per visual line; each rises out of its own mask. */
  lines: ReactNode[]
  aside?: ReactNode
}

/**
 * Section opener shared by every Phase 2 section: mono eyebrow, display h2, optional aside.
 * On first view the eyebrow fades up, each line rises out of a mask (fluff, staggered) and the aside follows.
 */
export default function SectionHeading({ id, eyebrow, lines, aside }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({
            defaults: { ease: 'fluff' },
            scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
          })
          .from('[data-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.8 })
          .from(
            '[data-line]',
            { yPercent: 115, rotation: 3, transformOrigin: '0% 100%', duration: 1.3, stagger: STAGGER.lines },
            0.1,
          )
          .from('[data-aside]', { autoAlpha: 0, y: 20, duration: 1 }, 0.35)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    // The 380px aside track exists only when there is an aside; otherwise the headline gets the full width.
    <div ref={root} className={`grid items-end gap-x-12 gap-y-8 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : ''}`}>
      <div>
        <p data-eyebrow className="mb-5 font-mono text-mono tracking-[0.12em] text-muted uppercase">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="font-display text-[clamp(44px,6.4vw,104px)] leading-[0.95] font-[350] tracking-[-0.03em] font-soft"
        >
          {lines.map((line, i) => (
            // Right padding (cancelled by the negative margin) keeps the mask from shaving italic overhang off the last glyph.
            <span key={i} className="-mr-[0.12em] -mb-[0.1em] block overflow-hidden pr-[0.12em] pb-[0.1em]">
              <span data-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>
      </div>
      {aside && <div data-aside>{aside}</div>}
    </div>
  )
}

/** The one italic, Sky Deep emphasis word a headline gets. */
export function Em({ children }: { children: ReactNode }) {
  return <em className="text-primary-deep italic font-wonk">{children}</em>
}
