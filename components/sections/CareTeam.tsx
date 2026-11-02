'use client'

import { useRef, type ReactNode } from 'react'
import Image, { type StaticImageData } from 'next/image'
import { gsap, STAGGER, useGSAP } from '@/lib/gsap'
import Clouds from '@/components/atmosphere/Clouds'
import PawTrail, { type PawSegment } from '@/components/atmosphere/PawTrail'
import { PortraitHeshan, PortraitSaumya } from '@/components/art/Portraits'
import SectionHeading, { Em } from './SectionHeading'
import saumyaPhoto from '@/public/team/saumya.png'

/**
 * Along the top margin, down the right gutter beside the cards, back along the bottom margin. The last print
 * lands at ~620px (43%), right above where the Visit trail picks up.
 */
const TRAIL: PawSegment[] = [
  {
    anchor: 'top',
    points: [
      [600, 92],
      [860, 82],
      [1100, 70],
      [1340, 62],
    ],
  },
  {
    anchor: 'right',
    points: [
      [34, 150],
      [28, 500],
      [34, 850],
      [30, 1150],
    ],
  },
  {
    anchor: 'bottom',
    points: [
      [1400, 72],
      [900, 64],
      [600, 68],
    ],
  },
]

/** The whole team: the two founders. A `photo` replaces the illustrated placeholder portrait. */
const TEAM: {
  name: string
  role: string
  bio: string
  facts: string[]
  Portrait: () => ReactNode
  photo?: StaticImageData
}[] = [
  {
    name: 'Heshan',
    role: 'Co-founder · Chief Treat Officer',
    bio: 'Fluent in slow-blink and a professional loser of staring contests. Builds cardboard castles on request and remembers every guest’s favourite chin-scratch spot. When the cats nap, he tinkers with this website - the cursor following you around is his doing.',
    facts: ['Slow-blink: fluent', 'Staring contests won: 0', 'Treat stash: classified'],
    Portrait: PortraitHeshan,
  },
  {
    name: 'Saumya',
    role: 'Co-founder · Head of Cuddles & Calm',
    bio: 'Can tell a hungry meow from a merely dramatic one at forty paces. Runs nap time like clockwork, hums lullabies that work on cats and humans alike, and has yet to meet a cat who didn’t pick her lap first.',
    facts: ['Laps claimed: all of them', 'Lullaby success rate: 100%', 'Drama detector: on'],
    Portrait: PortraitSaumya,
    photo: saumyaPhoto,
  },
]

const icon = (d: ReactNode) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {d}
  </svg>
)

const VALUES = [
  {
    title: 'Known by name',
    text: 'Every guest has a carer who learns their quirks, not just their feeding times.',
    icon: icon(
      <>
        <path d="M4 20V9l4 3h8l4-3v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
        <path d="M9.5 16.5h.01M14.5 16.5h.01" />
      </>,
    ),
  },
  {
    title: 'Calm by design',
    text: 'Soft light, quiet suites and nothing rushed - a hotel, never a kennel.',
    icon: icon(<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />),
  },
  {
    title: 'Never left wondering',
    text: 'You’ll always know how their day went - and who they spent it with.',
    icon: icon(
      <>
        <path d="M4 6h16v12H4z" />
        <path d="M4 7l8 6 8-6" />
      </>,
    ),
  },
]

/**
 * 04 - Care team: Heshan and Saumya. Two portrait cards (portrait + name, role, quirky bio and fun-fact
 * chips) rise in on entry; each portrait drifts slowly inside its frame as you scroll. Values row below.
 */
export default function CareTeam() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-member]', {
          y: 90,
          autoAlpha: 0,
          duration: 1.3,
          ease: 'fluff',
          stagger: STAGGER.cards * 1.5,
          scrollTrigger: { trigger: '[data-team]', start: 'top 85%', once: true },
        })
        gsap.from('[data-fact]', {
          scale: 0.6,
          autoAlpha: 0,
          duration: 0.7,
          ease: 'pounce',
          stagger: 0.06,
          scrollTrigger: { trigger: '[data-team]', start: 'top 70%', once: true },
        })
        gsap.utils.toArray<HTMLElement>('[data-portrait]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 5 },
            {
              yPercent: -5,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
        gsap.from('[data-value-icon]', {
          scale: 0.4,
          rotation: -20,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'pounce',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-values]', start: 'top 88%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="care"
      aria-labelledby="care-title"
      className="relative overflow-hidden px-[clamp(16px,4.4vw,64px)] py-[clamp(80px,12vh,140px)]"
    >
      <Clouds clouds={['left-[30%] top-[-14%] h-[420px] w-[700px]', 'right-[-12%] bottom-[10%] h-[420px] w-[520px]']} />
      <PawTrail segments={TRAIL} />

      <div className="relative z-[2] flex flex-col gap-14">
        <SectionHeading
          id="care-title"
          eyebrow="04 - Care team"
          lines={[
            <>Every whisker,</>,
            <>
              <Em>noticed</Em>.
            </>,
          ]}
          aside={
            <p className="text-body text-muted">
              Fluffinton is two cat people, not a call centre. Meet the humans your cat will be bossing around.
            </p>
          }
        />

        <div data-team className="grid gap-6 lg:grid-cols-2">
          {TEAM.map(({ name, role, bio, facts, Portrait, photo }) => (
            <article
              key={name}
              data-member
              className="group grid items-start gap-7 rounded-card border border-line bg-surface p-3.5 transition-[translate,box-shadow] duration-[600ms] ease-fluff hover:-translate-y-2 hover:shadow-[var(--shadow-soft)] sm:grid-cols-[240px_minmax(0,1fr)] sm:pr-7"
            >
              <div className="relative aspect-[1/1.18] overflow-hidden rounded-[20px] bg-canvas-alt">
                <div data-portrait className="absolute -inset-[6%]">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={`${name}, pixel-art portrait`}
                      fill
                      sizes="(min-width: 640px) 270px, 100vw"
                      placeholder="blur"
                      className="object-cover object-top"
                    />
                  ) : (
                    <Portrait />
                  )}
                </div>
                {!photo && <span className="absolute top-3.5 right-3.5 font-mono text-[11px] text-muted">[Photo]</span>}
              </div>
              <div className="flex flex-col gap-3 py-3">
                <p className="font-mono text-[12px] tracking-[0.1em] text-primary-deep uppercase">{role}</p>
                <h3 className="font-display text-[44px] leading-none tracking-[-0.01em] font-soft">{name}</h3>
                <p className="text-[15.5px] leading-relaxed text-muted">{bio}</p>
                <ul className="mt-1 flex flex-wrap gap-2" aria-label={`Fun facts about ${name}`}>
                  {facts.map((fact) => (
                    <li
                      key={fact}
                      data-fact
                      className="inline-flex h-8 items-center rounded-full bg-primary-soft px-3 font-mono text-[12px] text-primary-deep"
                    >
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div data-values className="grid gap-6 border-t border-line pt-10 lg:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="group flex items-start gap-[18px]">
              <span
                data-value-icon
                className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-deep transition-[scale,rotate] duration-[600ms] ease-pounce group-hover:scale-110 group-hover:-rotate-6"
              >
                {v.icon}
              </span>
              <div>
                <h3 className="mt-1 mb-1.5 font-display text-[24px] font-soft">{v.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
