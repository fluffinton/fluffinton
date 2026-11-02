'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLenis } from 'lenis/react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { createCatSounds, type CatSounds } from '@/lib/catSounds'
import Clouds from '@/components/atmosphere/Clouds'
import PawTrail, { type PawSegment } from '@/components/atmosphere/PawTrail'
import { Cushion } from '@/components/HeroArt'
import { Fluffinton, type Expression, type Pose } from '@/components/mascot'
import SectionHeading, { Em } from './SectionHeading'

/* The window is its own little world: its sky does not follow the site theme. */
const SCENES = [
  {
    label: 'Morning',
    title: 'Slow breakfast',
    text: 'Breakfast served slowly, the way they like it, then a long stretch in the first patch of sun.',
    sky: '#EFF5F9',
    sun: [22, 60],
    alt: 'Morning: the white Persian mid-stretch, yawning, beside a breakfast bowl in pale sunrise light.',
  },
  {
    label: 'Midday',
    title: 'Play o’clock',
    text: 'Feathers, yarn and a carer who knows exactly which toy wins.',
    sky: '#CCDFEC',
    sun: [50, 14],
    alt: 'Midday: the cat sitting up, eyeing a yarn ball under a high sun.',
  },
  {
    label: 'Afternoon',
    title: 'The long nap',
    text: 'Quiet halls, soft light, nobody in a hurry.',
    sky: '#E5EFF6',
    sun: [78, 38],
    alt: 'Afternoon: the cat napping in a loaf on its cushion in soft, low light.',
  },
  {
    label: 'Evening',
    title: 'Lights out',
    text: 'Lights down, a last cuddle and a goodnight from someone who knows their name.',
    sky: '#0F1C2A',
    sun: [72, 16],
    alt: 'Evening: the cat asleep on its back under a crescent moon and stars.',
  },
] as const

/** Fluffinton through the day: a pose per moment, and how much of the cushion it takes up. */
const CATS: { pose: Pose; expression?: Expression; className: string }[] = [
  { pose: 'stretch', className: 'w-full' },
  { pose: 'sit', expression: 'watching', className: 'w-[62%] translate-x-[7%]' },
  { pose: 'loaf', className: 'w-[80%]' },
  { pose: 'sleep', className: 'w-[92%]' },
]

/** Session key for the sound switch: on by default, and remembered for the visit once someone turns it off. */
const SOUND_KEY = 'fluffinton-sound'

const STARS: [number, number][] = [
  [12, 12],
  [28, 26],
  [44, 9],
  [58, 30],
  [86, 34],
  [22, 46],
  [92, 10],
]

/** Paw prints along the top margin, behind the window, and out underneath - never across the text. */
const TRAIL: PawSegment[] = [
  {
    anchor: 'top',
    points: [
      [1410, 56],
      [1280, 64],
      [1160, 80],
      [1060, 100],
    ],
  },
  {
    anchor: 'bottom',
    points: [
      [1130, 106],
      [1000, 76],
      [860, 46],
      [720, 19],
    ],
  },
]

/**
 * 03 - Daily rituals. "A day at Fluffinton" in four moments.
 * Desktop: the section pins for ~2.4 screens and the scroll walks the day (ScrollTrigger); the list jumps
 * to a moment. Smaller screens / reduced motion: no pin, the list switches moments directly.
 * The window's sky, sun→moon arc, the cat's pose and the props all ease between moments.
 */
export default function Rituals() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const lenis = useLenis()
  const [m, setM] = useState(0)
  const [sound, setSound] = useState(true)
  const audio = useRef<CatSounds | null>(null)
  const moment = useRef(0)

  /* ---- Cat sounds (lib/catSounds.ts): off by default, quiet, and only while the section is on screen ---- */
  const ensureAudio = () => {
    if (audio.current) return
    audio.current = createCatSounds()
    audio.current?.scene(moment.current)
  }

  const toggleSound = () => {
    const next = !sound
    if (next) ensureAudio() // inside the click, so the browser lets sound start
    setSound(next)
    try {
      sessionStorage.setItem(SOUND_KEY, next ? '1' : '0')
    } catch {}
  }

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage only exists after hydration
      if (sessionStorage.getItem(SOUND_KEY) === '0') setSound(false)
    } catch {}
    return () => {
      audio.current?.close()
      audio.current = null
    }
  }, [])

  useEffect(() => {
    moment.current = m
    audio.current?.scene(m)
  }, [m])

  useEffect(() => {
    if (!sound) {
      audio.current?.hear(false)
      return
    }
    let seen = false
    const sync = () => audio.current?.hear(seen && !document.hidden)
    // Browsers only allow sound after the visitor's first click or key press, so it starts then.
    // A press on the switch itself is left to the switch (it is turning sound off).
    const wake = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-sound-toggle]')) return
      ensureAudio()
      sync()
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting
        sync()
      },
      { threshold: 0.3 },
    )
    io.observe(root.current!)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('keydown', wake, { once: true })
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [sound])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        pin.current = ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: '+=240%',
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const next = Math.min(3, Math.floor(self.progress * 4))
            setM((prev) => (prev === next ? prev : next))
          },
        })
        return () => {
          pin.current = null
        }
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-panel]', {
          y: 80,
          rotation: -1.5,
          autoAlpha: 0,
          duration: 1.3,
          ease: 'fluff',
          scrollTrigger: { trigger: '[data-panel]', start: 'top 85%', once: true },
        })
        gsap.from('[data-moment]', {
          y: 24,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'fluff',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-moments]', start: 'top 85%', once: true },
        })
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  /** With the pin active, scroll to the middle of that moment's stretch; otherwise switch directly. */
  const pick = (i: number) => {
    const st = pin.current
    if (!st) {
      setM(i)
      return
    }
    const y = st.start + (st.end - st.start) * ((i + 0.5) / 4)
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }

  const scene = SCENES[m]
  const night = m === 3
  const frameLine = night ? 'rgba(242,247,251,0.1)' : 'rgba(248,250,245,0.55)'

  return (
    <section
      ref={root}
      id="rituals"
      aria-labelledby="rituals-title"
      className="relative flex min-h-svh items-center overflow-hidden bg-canvas-alt px-[clamp(16px,4.4vw,64px)] py-[clamp(80px,12vh,140px)] [--paw:var(--paw-alt)]"
    >
      <Clouds
        tone="canvas"
        clouds={['right-[8%] top-[-10%] h-[420px] w-[620px]', 'left-[-10%] bottom-[-14%] h-[420px] w-[560px]']}
      />
      <PawTrail segments={TRAIL} />

      <div className="relative z-[2] grid w-full items-center gap-[clamp(32px,5vw,80px)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <SectionHeading
            id="rituals-title"
            eyebrow="03 - Daily rituals"
            lines={[
              <>A day at</>,
              <>
                <Em>Fluffinton</Em>.
              </>,
            ]}
          />
          <div data-moments className="mt-10 border-b border-line">
            {SCENES.map((s, i) => {
              const on = i === m
              return (
                <button
                  key={s.label}
                  type="button"
                  data-moment
                  aria-pressed={on}
                  onClick={() => pick(i)}
                  data-cursor="link"
                  className={`grid w-full grid-cols-[52px_minmax(0,1fr)] gap-4 border-t border-line py-[22px] text-left transition-colors duration-500 ease-silk hover:text-ink ${on ? 'text-ink' : 'text-muted'}`}
                >
                  <span className="pt-2 font-mono text-mono">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-[30px] leading-[1.1] font-soft">
                      <small className="mr-2.5 font-sans text-label font-semibold text-primary-deep uppercase">
                        {s.label}
                      </small>
                      {s.title}
                    </span>
                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-fluff ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                    >
                      <span className="overflow-hidden">
                        <span className="mt-3 block max-w-[420px] text-[16px] leading-relaxed text-muted">
                          {s.text}
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* The window (the sound switch sits on it, outside its role="img") */}
        <div data-panel className="relative">
          <button
            type="button"
            onClick={toggleSound}
            data-sound-toggle
            aria-pressed={sound}
            data-cursor="link"
            className="absolute top-[30px] right-[34px] z-[4] inline-flex h-11 items-center gap-2 rounded-full bg-surface px-4 font-mono text-[12px] tracking-[0.12em] text-ink uppercase"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
              {sound ? (
                <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
              ) : (
                <path d="M16 9.5l5 5M21 9.5l-5 5" />
              )}
            </svg>
            {sound ? 'Sound on' : 'Sound off'}
          </button>
          <div
            role="img"
            aria-label={scene.alt}
            className="relative h-[clamp(440px,64vh,640px)] overflow-hidden rounded-[44px] border-[10px] border-surface shadow-[var(--shadow-soft)] transition-[background-color] duration-[1400ms] ease-purr"
            style={{ backgroundColor: scene.sky }}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-[26%] left-1/2 w-2 -translate-x-1/2 transition-colors duration-[1400ms]"
              style={{ background: frameLine }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-[40%] h-2 transition-colors duration-[1400ms]"
              style={{ background: frameLine }}
            />

            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-purr ${night ? 'opacity-100' : 'opacity-0'}`}
            >
              {STARS.map(([l, t], i) => (
                <span
                  key={i}
                  className="absolute size-[3px] animate-twinkle rounded-full bg-[#f2f7fb]"
                  style={{
                    left: `${l}%`,
                    top: `${t}%`,
                    animationDelay: `${-i * 0.6}s`,
                  }}
                />
              ))}
            </div>

            {/* Sun and moon travel the same arc and cross-fade */}
            <div
              aria-hidden="true"
              className="absolute size-[84px] -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-[1600ms] ease-fluff"
              style={{ left: `${scene.sun[0]}%`, top: `${scene.sun[1]}%` }}
            >
              <span
                className={`absolute inset-0 rounded-full bg-[#ffe8a6] shadow-[0_0_0_18px_rgba(255,232,166,0.45),0_0_0_44px_rgba(255,232,166,0.18)] transition-opacity duration-1000 ${night ? 'opacity-0' : 'opacity-100'}`}
              />
              <span
                className={`absolute inset-0 rounded-full bg-[#f2f7fb] shadow-[inset_-20px_-6px_0_0_#0f1c2a] transition-opacity duration-1000 ${night ? 'opacity-100' : 'opacity-0'}`}
              />
            </div>

            <span className="absolute top-6 left-6 z-[3] inline-flex h-9 items-center rounded-full bg-surface px-4 font-mono text-[12px] tracking-[0.12em] text-ink uppercase">
              {scene.label}
            </span>

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[26%] border-t transition-colors duration-[1400ms] ease-purr"
              style={{
                backgroundColor: night ? '#1b2e40' : '#f8faf5',
                borderColor: night ? 'rgba(242,247,251,0.1)' : 'rgba(15,34,54,0.12)',
              }}
            />

            <div className="absolute bottom-[9%] left-1/2 w-[min(56%,380px)] -translate-x-1/2">
              {/* Props: breakfast bowl, yarn, zzz */}
              <svg
                viewBox="0 0 70 40"
                aria-hidden="true"
                className={`absolute bottom-[6%] left-[-20%] w-[22%] transition-[opacity,translate,scale] duration-700 ease-pounce ${m === 0 ? 'opacity-100' : 'translate-y-4 scale-75 opacity-0'}`}
              >
                <circle cx="24" cy="10" r="3" fill="#b7c7d6" />
                <circle cx="33" cy="8" r="3" fill="#b7c7d6" />
                <circle cx="42" cy="10" r="3" fill="#b7c7d6" />
                <path
                  d="M4 12H66C64 28 52 36 35 36C18 36 6 28 4 12Z"
                  fill="#91bbd7"
                  stroke="#0f2236"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 60 60"
                aria-hidden="true"
                className={`absolute right-[-14%] bottom-[8%] w-[16%] transition-[opacity,translate,scale] duration-700 ease-pounce ${m === 1 ? 'opacity-100' : 'translate-y-4 scale-75 opacity-0'}`}
              >
                <circle cx="30" cy="30" r="26" fill="#91bbd7" stroke="#0f2236" strokeWidth="2" />
                <path
                  d="M5 30A25 8 0 0 0 55 30M7 22A24 12 0 0 0 53 36"
                  fill="none"
                  stroke="#e5eff6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              {/* One cat per moment, stacked on the cushion; only the one on screen moves. His zzz match the sky. */}
              <div
                className="grid"
                style={{ '--fluff-note': night ? 'var(--color-sky-300)' : 'var(--color-sky-700)' } as CSSProperties}
              >
                {CATS.map((c, i) => (
                  <div
                    key={c.pose}
                    className={`col-start-1 row-start-1 self-end justify-self-center transition-opacity duration-700 ease-purr ${c.className} ${m === i ? 'opacity-100' : 'opacity-0'}`}
                  >
                    <Fluffinton pose={c.pose} expression={c.expression} motion={m === i ? 'auto' : 'off'} />
                  </div>
                ))}
              </div>
              <Cushion />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
