'use client'

import { useRef, useState } from 'react'
import { Draggable, gsap, STAGGER, useGSAP } from '@/lib/gsap'
import Clouds from '@/components/atmosphere/Clouds'
import PawTrail, { type PawSegment } from '@/components/atmosphere/PawTrail'
import { CloudLoftArt, PenthousePerchArt, ReadingNookArt, WindowSeatArt } from '@/components/art/SuiteArt'
import SectionHeading, { Em } from './SectionHeading'

/**
 * Picks up on the right, where the hero trail ends: across the top margin right→left, then back left→right
 * along the bottom margin, below the progress line, handing off to Daily rituals (which starts top-right).
 */
const TRAIL: PawSegment[] = [
  {
    anchor: 'top',
    points: [
      [1400, 70],
      [1120, 74],
      [840, 84],
      [560, 96],
    ],
  },
  {
    anchor: 'bottom',
    points: [
      [400, 58],
      [620, 62],
      [1000, 56],
      [1380, 62],
    ],
  },
]

/* Illustrative suite names - replace with the real line-up. Prices stay placeholders until confirmed. */
const SUITES = [
  {
    slug: 'window-seat',
    name: 'The Window Seat',
    line: 'A sunlit sill for professional bird-watchers.',
    tag: 'Sunlit',
    Art: WindowSeatArt,
  },
  {
    slug: 'cloud-loft',
    name: 'The Cloud Loft',
    line: 'Stacked cushions, high and snug - for the climbers.',
    tag: 'Cosy',
    Art: CloudLoftArt,
  },
  {
    slug: 'reading-nook',
    name: 'The Reading Nook',
    line: 'Low light and a deep armchair for the quiet ones.',
    tag: 'Quiet',
    Art: ReadingNookArt,
  },
  {
    slug: 'penthouse-perch',
    name: 'The Penthouse Perch',
    line: 'The tallest perch, for cats who like to supervise.',
    tag: 'Lofty',
    Art: PenthousePerchArt,
  },
]

const Arrow = ({ flip = false }: { flip?: boolean }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={flip ? 'rotate-180' : ''}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * 02 - Suites. A draggable, flickable rail of suite cards (GSAP Draggable + Inertia, snapping card by card),
 * with previous/next buttons, a counter and a progress line. The rail bleeds off the right edge.
 */
export default function Suites() {
  const root = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Draggable | null>(null)
  const [index, setIndex] = useState(0)
  const [maxIndex, setMaxIndex] = useState(SUITES.length - 1)

  const measure = () => {
    const trackEl = track.current!
    const cards = trackEl.querySelectorAll<HTMLElement>('[data-card]')
    const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : trackEl.offsetWidth
    const minX = Math.min(0, viewport.current!.clientWidth - trackEl.scrollWidth)
    return { step, minX }
  }

  const { contextSafe } = useGSAP(
    () => {
      const trackEl = track.current!
      let drag: Draggable | null = null
      const sync = () => {
        if (!drag) return
        const { step } = measure()
        setIndex(Math.round(-drag.x / step))
      }

      ;[drag] = Draggable.create(trackEl, {
        type: 'x',
        inertia: true,
        dragClickables: true,
        edgeResistance: 0.85,
        bounds: { minX: measure().minX, maxX: 0 },
        snap: (value: number) => {
          const { step, minX } = measure()
          return gsap.utils.clamp(minX, 0, Math.round(value / step) * step)
        },
        onDrag: sync,
        onThrowUpdate: sync,
        onThrowComplete: sync,
      })
      dragRef.current = drag

      const fit = () => {
        const { step, minX } = measure()
        drag?.applyBounds({ minX, maxX: 0 })
        setMaxIndex(Math.max(0, Math.round(-minX / step)))
      }
      fit()
      window.addEventListener('resize', fit)

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-card]', {
          y: 80,
          rotation: 2,
          autoAlpha: 0,
          duration: 1.2,
          ease: 'fluff',
          stagger: STAGGER.cards,
          scrollTrigger: { trigger: trackEl, start: 'top 85%', once: true },
        })
      })

      return () => {
        window.removeEventListener('resize', fit)
        drag?.kill()
        dragRef.current = null
        mm.revert()
      }
    },
    { scope: root },
  )

  /** Tabbing onto a card that is off the rail slides the rail to it (keyboard users can't drag). */
  // eslint-disable-next-line react-hooks/refs -- contextSafe wraps an event handler; it never runs during render
  const show = contextSafe((i: number) => {
    const drag = dragRef.current
    const trackEl = track.current
    if (!drag || !trackEl) return
    const { step, minX } = measure()
    const target = gsap.utils.clamp(minX, 0, -i * step)
    if (Math.abs(target - drag.x) < 1) return
    gsap.to(trackEl, {
      x: target,
      duration: 0.9,
      ease: 'fluff',
      onUpdate: () => {
        drag.update()
      },
      onComplete: () => setIndex(Math.round(-target / step)),
    })
  })

  // eslint-disable-next-line react-hooks/refs -- contextSafe wraps an event handler; it never runs during render
  const go = contextSafe((dir: number) => {
    const drag = dragRef.current
    const trackEl = track.current
    if (!drag || !trackEl) return
    const { step, minX } = measure()
    const target = gsap.utils.clamp(minX, 0, (Math.round(-drag.x / step) + dir) * -step)
    gsap.to(trackEl, {
      x: target,
      duration: 0.9,
      ease: 'fluff',
      onUpdate: () => {
        drag.update()
      },
      onComplete: () => setIndex(Math.round(-target / step)),
    })
  })

  return (
    <section
      ref={root}
      id="suites"
      aria-labelledby="suites-title"
      className="relative overflow-clip px-[clamp(16px,4.4vw,64px)] py-[clamp(80px,12vh,140px)]"
    >
      <Clouds clouds={['left-[-6%] top-[6%] h-[360px] w-[520px]', 'right-[-8%] bottom-[-12%] h-[460px] w-[660px]']} />
      <PawTrail segments={TRAIL} />

      <div className="relative z-[2] flex flex-col gap-14">
        <SectionHeading
          id="suites-title"
          eyebrow="02 - Suites"
          lines={[
            <>Suites they’ll pretend</>,
            <>
              not to <Em>love</Em>.
            </>,
          ]}
          aside={
            <div className="flex flex-col gap-6">
              <p className="text-body text-muted">
                Calm, light-filled rooms, each with its own personality. Drag through them and pick the one that suits
                theirs.
              </p>
              <div className="flex items-center gap-3">
                {[-1, 1].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    aria-label={dir < 0 ? 'Previous suite' : 'Next suite'}
                    disabled={dir < 0 ? index <= 0 : index >= maxIndex}
                    onClick={() => go(dir)}
                    data-cursor="magnet"
                    data-magnetic
                    className="grid size-[52px] place-items-center rounded-full border-[1.5px] border-line-strong bg-surface transition-[scale,background-color,border-color,color,opacity] duration-500 ease-pounce enabled:hover:scale-110 enabled:hover:border-primary enabled:hover:bg-primary enabled:hover:text-on-primary disabled:opacity-35"
                  >
                    <Arrow flip={dir < 0} />
                  </button>
                ))}
                <span className="ml-2 font-mono text-mono text-muted" aria-live="polite">
                  0{index + 1} / 0{SUITES.length}
                </span>
              </div>
            </div>
          }
        />

        {/* The rail bleeds past the right gutter */}
        <div ref={viewport} className="-mr-[clamp(16px,4.4vw,64px)]">
          <div ref={track} className="flex w-max cursor-grab touch-pan-y gap-6 select-none active:cursor-grabbing">
            {SUITES.map(({ slug, name, line, tag, Art }, i) => (
              <a
                key={slug}
                href={`#${slug}`}
                draggable={false}
                data-card
                onFocus={() => show(i)}
                data-cursor="play"
                data-cursor-label="Drag"
                className="group flex w-[clamp(280px,30vw,440px)] shrink-0 flex-col gap-[18px] rounded-card border border-line bg-surface p-3 pb-[22px] transition-[translate,box-shadow] duration-[600ms] ease-fluff hover:-translate-y-1.5 hover:shadow-[var(--shadow-soft)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-canvas-alt">
                  <Art />
                  <span className="absolute top-3.5 left-3.5 inline-flex h-8 items-center rounded-full border border-line bg-surface px-3.5 text-[13px] font-medium">
                    {tag}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-4 px-2">
                  <div>
                    <p className="mb-1.5 font-mono text-[12px] tracking-[0.08em] text-muted">0{i + 1}</p>
                    <h3 className="mb-2 font-display text-[30px] leading-[1.05] font-soft">{name}</h3>
                    <p className="text-[15px] leading-normal text-muted">{line}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition-[rotate] duration-[600ms] ease-pounce group-hover:-rotate-45"
                  >
                    <Arrow />
                  </span>
                </div>
                <p className="px-2 font-mono text-mono text-muted">From [PRICE] / night</p>
              </a>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative h-0.5 flex-1 rounded bg-line">
            <span
              className="absolute inset-y-0 left-0 rounded bg-ink transition-[width] duration-[900ms] ease-fluff"
              style={{ width: `${((index + 1) / (maxIndex + 1)) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[12px] tracking-[0.12em] text-muted uppercase">Drag to explore</span>
        </div>
      </div>
    </section>
  )
}
