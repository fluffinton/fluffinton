'use client'

import { useRef } from 'react'
import { useLenis } from 'lenis/react'
import { gsap, useGSAP } from '@/lib/gsap'
import { LogoMark } from '@/components/Logo'

const LINKS = [
  { label: 'Suites', href: '#suites' },
  { label: 'Daily rituals', href: '#rituals' },
  { label: 'Care team', href: '#care' },
  { label: 'Visit', href: '#visit' },
]
const WORD = 'Fluffinton'
const BASE = 300
const SWELL = 450

/**
 * Navy footer with a giant italic Fraunces wordmark. The letters rise in on first view, and under a
 * fine pointer they swell toward the cursor (weight 300 → 750) - the hero's "fluff up" one last time.
 */
export default function Footer() {
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()

  useGSAP(
    () => {
      const chars = gsap.utils.toArray<HTMLElement>('[data-fchar]')
      gsap.set(chars, { '--w': BASE })
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(chars, {
          yPercent: 105,
          duration: 1.4,
          ease: 'fluff',
          stagger: 0.045,
          scrollTrigger: { trigger: '[data-word]', start: 'top 92%', once: true },
        })
        // The logo badge lands last, as the full stop.
        gsap.from('[data-fdot]', {
          scale: 0,
          rotation: -120,
          duration: 1.1,
          delay: 0.55,
          ease: 'pounce',
          scrollTrigger: { trigger: '[data-word]', start: 'top 92%', once: true },
        })
      })

      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const footer = root.current!
        const weights = chars.map((c) => gsap.quickTo(c, '--w', { duration: 0.5, ease: 'silk' }))
        const onMove = (e: PointerEvent) => {
          chars.forEach((c, i) => {
            const b = c.getBoundingClientRect()
            let k = Math.max(0, 1 - Math.abs(b.left + b.width / 2 - e.clientX) / 320)
            k = k * k * (3 - 2 * k)
            weights[i](BASE + SWELL * k)
          })
        }
        const onLeave = () => weights.forEach((w) => w(BASE))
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

  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))

  return (
    <footer
      ref={root}
      className="group/footer relative overflow-hidden bg-footer px-[clamp(16px,4.4vw,64px)] pb-8 pt-[72px] text-on-footer"
    >
      <div className="relative flex flex-col gap-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-[clamp(16px,3vw,40px)]"
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                data-cursor="link"
                className="relative inline-flex min-h-11 items-center text-[15px] font-medium after:absolute after:inset-x-0 after:bottom-2.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-fluff hover:after:origin-left hover:after:scale-x-100"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={toTop}
            data-cursor="link"
            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium"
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

        <p
          data-word
          aria-label={WORD}
          className="overflow-hidden whitespace-nowrap pb-[0.08em] font-display font-wonk text-[clamp(80px,16.5vw,280px)] italic leading-[0.9] tracking-[-0.045em]"
        >
          <span aria-hidden="true">
            {Array.from(WORD).map((ch, i) => (
              <span
                key={i}
                data-fchar
                className="inline-block"
                style={{ fontWeight: "var(--w, 300)" }}
              >
                {ch}
              </span>
            ))}
            {/* The logo badge is the wordmark's full stop; it tips its head when you hover the footer. */}
            <span
              data-fdot
              className="ml-[0.05em] inline-block size-[0.42em] align-baseline transition-[rotate] duration-700 ease-pounce group-hover/footer:-rotate-[14deg]"
            >
              <LogoMark size="100%" />
            </span>
          </span>
        </p>

        <div className="flex flex-wrap justify-between gap-4 border-t border-on-footer/15 pt-6 font-mono text-[12px] tracking-[0.08em] text-ink-300">
          <span>© 2026 Fluffinton · Cat boarding</span>
          <span>Made with love by Hesh &amp; Su</span>
        </div>
      </div>
    </footer>
  );
}
