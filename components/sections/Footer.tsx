'use client'

import { Fragment, useRef, useState } from 'react'
import { useLenis } from 'lenis/react'
import { gsap, useGSAP } from '@/lib/gsap'
import { meow } from '@/lib/catSounds'
import { LogoMark } from '@/components/Logo'
import { Heart } from '@/components/HeroArt'
import PeekCat, { LedgePaw, PEEK_LEDGE, PEEK_VIEWBOX } from '@/components/art/PeekCat'

const LINKS = [
  { label: 'Suites', href: '#suites' },
  { label: 'Daily rituals', href: '#rituals' },
  { label: 'Care team', href: '#care' },
  { label: 'Visit', href: '#visit' },
]
const PHONES = [
  ['070 145 4255', 'tel:+94701454255'],
  ['071 995 6936', 'tel:+94719956936'],
]
const EMAIL = 'cfluffinton@gmail.com'
const SOCIALS = [
  {
    label: 'Instagram',
    handle: '@c_fluffinton',
    href: 'https://www.instagram.com/c_fluffinton',
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
  },
]
// TODO: swap in the real portfolio links.
const MAKERS = [
  { name: 'Hesh', href: 'https://hesh.example.com' },
  { name: 'Su', href: 'https://su.example.com' },
]
const LINES = ['A lap for', 'every cat']
const BASE = 300
const SWELL = 450
/** How far the pupils may travel toward the pointer, in drawing units. */
const LOOK = 2.6

const { x: VX, y: VY, w: VW, h: VH } = PEEK_VIEWBOX
/** A point in the cat drawing as a share of the drawing box. */
const at = (x: number, y: number) => ({ left: `${((x - VX) / VW) * 100}%`, top: `${((y - VY) / VH) * 100}%` })
const NOSE = at(80, 72)
const CAT_WIDTH = 'w-[clamp(240px,34vw,500px)]'

const heading = 'font-mono text-[12px] uppercase tracking-[0.14em] text-ink-300'
const link =
  'relative inline-flex min-h-11 items-center after:absolute after:inset-x-0 after:bottom-2.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-fluff hover:after:origin-left hover:after:scale-x-100'

/**
 * A scene and a glass panel. The scene: "A lap for every cat." in giant italic Fraunces (the logo badge
 * is its full stop; letters swell toward the cursor). Scrolling in, a frosted panel with the links,
 * contact and signature rises, and the house Persian rises behind it, peeks over its edge and hooks its
 * paws on. Fully up, it flicks its ears, glances around and says "mrrp?" (by night it dozes). Boop its
 * nose: it meows, squints happily and gives a heart. Its eyes follow the pointer.
 */
export default function Footer() {
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()
  const [hearts, setHearts] = useState<number[]>([])

  const { contextSafe } = useGSAP(
    () => {
      const chars = gsap.utils.toArray<HTMLElement>('[data-fchar]')
      gsap.set(chars, { '--w': BASE })
      // SVG parts pivot in drawing units: ears from their base, the nose from its tip.
      const ears = gsap.utils.toArray<SVGGElement>('[data-ear]')
      gsap.set(ears[0], { svgOrigin: '56 44' })
      gsap.set(ears[1], { svgOrigin: '104 44' })
      gsap.set('[data-nose]', { svgOrigin: '80 72' })
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-fline]').forEach((line) => {
          gsap.from(line.querySelectorAll('[data-fchar]'), {
            yPercent: 105,
            duration: 1.4,
            ease: 'fluff',
            stagger: 0.04,
            scrollTrigger: { trigger: line, start: 'top 92%', once: true },
          })
        })
        // The logo badge lands last, as the full stop.
        gsap.from('[data-fdot]', {
          scale: 0,
          rotation: -120,
          duration: 1.1,
          delay: 0.6,
          ease: 'pounce',
          scrollTrigger: { trigger: '[data-word]', start: 'top 80%', once: true },
        })

        // Paws wait below the edge until the cat is up.
        const paws = gsap.utils.toArray<HTMLElement>('[data-paw-hook]')
        gsap.set(paws, { yPercent: 70, autoAlpha: 0 })

        // Fully up: paws hook on, ears flick, a look left and right, "mrrp?".
        const peek = gsap
          .timeline({ paused: true })
          .to(paws, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'pounce', stagger: 0.12 })
          .to(
            '[data-ear]',
            { rotation: (i) => (i ? 12 : -12), duration: 0.16, ease: 'silk', yoyo: true, repeat: 3 },
            0.25,
          )
          .fromTo(
            '[data-bubble]',
            { autoAlpha: 0, scale: 0.3, rotation: -10 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'pounce' },
            0.45,
          )
          .to('[data-glance]', { x: -3, duration: 0.35, ease: 'silk' }, 0.55)
          .to('[data-glance]', { x: 3, duration: 0.5, ease: 'purr' }, '+=0.35')
          .to('[data-glance]', { x: 0, duration: 0.45, ease: 'silk' }, '+=0.3')
          .to('[data-bubble]', { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: 'silk' }, '+=1.6')

        // Panel and cat rise together; the cat starts deeper, so it catches up and pops over the edge.
        // Done once the panel's edge is a quarter up the screen, so the peek is seen even on tall phones.
        let up = false
        gsap
          .timeline({
            scrollTrigger: {
              trigger: '[data-peek-window]',
              start: 'top bottom',
              end: 'bottom 75%',
              scrub: 0.8,
              onUpdate: ({ progress }) => {
                if (!up && progress > 0.97) {
                  up = true
                  // Wait for the scrub to catch up so the cat is actually there when it reacts.
                  peek.delay(0.4).restart(true)
                } else if (up && progress < 0.6) {
                  up = false
                  peek.pause()
                  gsap.to(paws, { yPercent: 70, autoAlpha: 0, duration: 0.3, ease: 'silk', overwrite: true })
                }
              },
            },
          })
          .fromTo('[data-panel]', { y: 140, scale: 0.94 }, { y: 0, scale: 1, ease: 'none' }, 0)
          .fromTo('[data-peek]', { yPercent: 46 }, { yPercent: 0, ease: 'power2.inOut' }, 0)

        // Idle: the right ear twitches now and then.
        gsap
          .timeline({ repeat: -1, repeatDelay: 5, delay: 3 })
          .to(ears[1], { rotation: 10, duration: 0.12, ease: 'silk', yoyo: true, repeat: 3 })
      })

      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const footer = root.current!
        const weights = chars.map((c) => gsap.quickTo(c, '--w', { duration: 0.5, ease: 'silk' }))
        const eyes = footer.querySelector<SVGGElement>('[data-look]')!
        const lookX = gsap.quickTo(eyes, 'x', { duration: 0.5, ease: 'silk' })
        const lookY = gsap.quickTo(eyes, 'y', { duration: 0.5, ease: 'silk' })
        const onMove = (e: PointerEvent) => {
          chars.forEach((c, i) => {
            const b = c.getBoundingClientRect()
            let k = Math.max(0, 1 - Math.abs(b.left + b.width / 2 - e.clientX) / 320)
            k = k * k * (3 - 2 * k)
            weights[i](BASE + SWELL * k)
          })
          const b = eyes.getBoundingClientRect()
          const dx = e.clientX - (b.left + b.width / 2)
          const dy = e.clientY - (b.top + b.height / 2)
          const d = Math.hypot(dx, dy) || 1
          const k = Math.min(1, d / 260) * LOOK
          lookX((dx / d) * k)
          lookY((dy / d) * k)
        }
        const onLeave = () => {
          weights.forEach((w) => w(BASE))
          lookX(0)
          lookY(0)
        }
        footer.addEventListener('pointermove', onMove)
        footer.addEventListener('pointerleave', onLeave)
        return () => {
          footer.removeEventListener('pointermove', onMove)
          footer.removeEventListener('pointerleave', onLeave)
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  const boop = contextSafe(() => {
    meow()
    setHearts((h) => [...h.slice(-5), Date.now()])
    gsap
      .timeline()
      .to('[data-nose]', { scale: 0.6, duration: 0.12, ease: 'silk' })
      .to('[data-nose]', { scale: 1, duration: 0.8, ease: 'knead' })
      .to('[data-eyes]', { autoAlpha: 0, duration: 0.15 }, 0)
      .to('[data-happy]', { opacity: 1, duration: 0.15 }, 0)
      .to('[data-eyes]', { autoAlpha: 1, duration: 0.3 }, 1.1)
      .to('[data-happy]', { opacity: 0, duration: 0.3 }, 1.1)
  })

  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))

  return (
    <footer ref={root} className="group/footer relative overflow-hidden bg-footer text-on-footer">
      {/* Soft shapes drifting behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-[30%] -left-[12%] aspect-square w-[46vw] animate-blob bg-on-footer/[0.035]" />
        <div className="absolute top-[48%] -right-[10%] aspect-square w-[38vw] animate-blob bg-on-footer/[0.035] [animation-delay:-6s]" />
        <div className="absolute top-[14%] right-[9%] aspect-square w-[min(120px,12vw)] animate-blob bg-primary/[0.12] [animation-delay:-3s]" />
        <div className="absolute top-[24%] left-[7%] aspect-square w-[min(72px,8vw)] animate-blob bg-primary/[0.1] [animation-delay:-9s]" />
      </div>

      {/* The scene */}
      <div className="relative px-[clamp(16px,4.4vw,64px)] pt-[clamp(88px,12vw,160px)] text-center">
        <p className={heading}>Cat boarding · Maharagama</p>
        <p
          data-word
          className="mt-5 font-display text-[clamp(52px,14vw,96px)] leading-[0.92] tracking-[-0.04em] italic font-wonk md:text-[clamp(96px,10vw,172px)]"
        >
          <span className="sr-only">A lap for every cat.</span>
          <span aria-hidden="true">
            {LINES.map((line, li) => (
              <span key={line} data-fline className="block overflow-hidden pb-[0.1em]">
                {line.split(' ').map((word, wi) => (
                  <Fragment key={wi}>
                    {wi > 0 && ' '}
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(word).map((ch, i) => (
                        <span key={i} data-fchar className="inline-block" style={{ fontWeight: 'var(--w, 300)' }}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  </Fragment>
                ))}
                {/* The logo badge is the full stop; it tips its head when you hover the footer. */}
                {li === LINES.length - 1 && (
                  <span
                    data-fdot
                    className="ml-[0.06em] inline-block size-[0.4em] align-baseline transition-[rotate] duration-700 ease-pounce group-hover/footer:-rotate-[14deg]"
                  >
                    <LogoMark size="100%" />
                  </span>
                )}
              </span>
            ))}
          </span>
        </p>
      </div>

      <div className="relative mt-[clamp(40px,6vw,88px)] px-[clamp(10px,1.6vw,24px)] pb-[clamp(10px,1.6vw,24px)] [clip-path:inset(-100vh_-100vw_clamp(10px,1.6vw,24px)_-100vw)]">
        {/* (clip-path: the cat's body ends at the panel's bottom edge, not in the gutter below it) */}
        {/* The part of the cat above the panel's edge; the rest of the drawing hangs down behind the glass. */}
        <div
          data-peek-window
          className={`relative mx-auto ${CAT_WIDTH}`}
          style={{ aspectRatio: `${VW} / ${PEEK_LEDGE - VY}` }}
        >
          <div data-peek className="absolute inset-x-0 top-0" style={{ aspectRatio: `${VW} / ${VH}` }}>
            <PeekCat />

            {/* By day: a "mrrp?" on arrival. By night: the cat dozes. */}
            <span
              data-bubble
              aria-hidden="true"
              className="invisible absolute origin-bottom-left rounded-full rounded-bl-[6px] bg-primary px-4 py-2 font-mono text-[clamp(12px,1.1vw,15px)] font-medium tracking-[0.06em] text-on-primary shadow-[0_10px_24px_-10px_rgb(0_0_0/0.5)] dark:hidden"
              style={at(118, 8)}
            >
              mrrp?
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute hidden font-display text-[clamp(18px,2vw,30px)] text-sky-300 italic font-wonk dark:block"
              style={at(120, 16)}
            >
              {['z', 'z', 'Z'].map((z, i) => (
                <span
                  key={i}
                  className="absolute animate-zzz opacity-0"
                  style={{ left: `${i * 0.7}em`, top: `${-i * 0.6}em`, animationDelay: `${i * 0.9}s` }}
                >
                  {z}
                </span>
              ))}
            </span>

            {hearts.map((id) => (
              <span
                key={id}
                aria-hidden="true"
                className="pointer-events-none absolute -mt-10 -ml-3.5 size-7"
                style={{ ...NOSE, translate: `${((id % 7) - 3) * 9}px 0` }}
              >
                <span className="block size-full animate-heart text-primary">
                  <Heart />
                </span>
              </span>
            ))}

            <button
              type="button"
              onClick={boop}
              aria-label="Boop the cat's nose"
              data-cursor="play"
              data-cursor-label="Boop"
              className="absolute aspect-square w-[14%] min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={NOSE}
            />
          </div>
        </div>

        {/* The glass panel */}
        <div
          data-panel
          className="relative rounded-panel border border-on-footer/10 bg-footer/70 px-[clamp(20px,3.6vw,56px)] pt-[clamp(40px,4.4vw,64px)] pb-6 shadow-[0_-24px_60px_-40px_rgb(0_0_0/0.6)] backdrop-blur-2xl backdrop-saturate-150"
        >
          {/* The cat's front paws, hooked over the edge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 ${CAT_WIDTH}`}
          >
            {[64, 96].map((x) => (
              <span
                key={x}
                data-paw-hook
                className="absolute aspect-[4/3] w-[17%] -translate-x-1/2 -translate-y-[62%]"
                style={{ left: at(x, 0).left }}
              >
                <LedgePaw />
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr] lg:gap-x-8">
            <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-4 lg:col-span-1 lg:flex-col lg:items-start">
              <LogoMark size={64} title="Fluffinton" />
              <p className="max-w-[24ch] text-[15px] leading-relaxed text-on-footer/75">
                A soft place to land while you&rsquo;re away.
              </p>
              <button
                type="button"
                onClick={toTop}
                data-cursor="link"
                className={`${link} gap-2 text-[15px] font-medium`}
              >
                Back to top
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
            </div>

            <nav aria-labelledby="footer-explore">
              <p id="footer-explore" className={heading}>
                Explore
              </p>
              <ul className="mt-3">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} data-cursor="link" className={`${link} text-[17px] font-medium`}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className={heading}>Find us</p>
              <address className="mt-4 text-[17px] leading-relaxed not-italic">
                25/32G Gramburg Place,
                <br />
                Maharagama
              </address>
              <p className={`${heading} mt-7`}>Hours</p>
              <p className="mt-3 text-[17px]">9am – 6pm</p>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <p className={heading}>Say hello</p>
              <a
                href={`mailto:${EMAIL}`}
                data-cursor="link"
                className={`${link} mt-1 font-display text-[clamp(22px,2.2vw,32px)] leading-tight break-all font-soft`}
              >
                {EMAIL}
              </a>
              <div className="mt-4 flex flex-col">
                {PHONES.map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    data-cursor="link"
                    className={`${link} self-start text-[17px] whitespace-nowrap`}
                  >
                    {label}
                  </a>
                ))}
              </div>
              <p className={`${heading} mt-7`}>Follow</p>
              <ul className="mt-1">
                {SOCIALS.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      className={`${link} gap-2.5 text-[17px]`}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {s.icon}
                      </svg>
                      <span className="sr-only">{s.label}: </span>
                      {s.handle}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-[clamp(36px,4vw,56px)] flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-on-footer/15 pt-5 font-mono text-[12px] tracking-[0.08em] text-ink-300">
            <span>© 2026 Fluffinton · Cat boarding</span>
            <span>
              Made with love by{' '}
              {MAKERS.map((m, i) => (
                <Fragment key={m.name}>
                  {i > 0 && ' & '}
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="-my-3 inline-block py-3 text-on-footer underline decoration-on-footer/30 underline-offset-4 transition-colors duration-500 ease-silk hover:decoration-current"
                  >
                    {m.name}
                  </a>
                </Fragment>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
