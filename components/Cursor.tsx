'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

/**
 * Magnetic custom cursor.
 *
 * Opt elements in with data attributes — no wiring per component:
 *   data-cursor="link"   ring grows to 60px, Sky Deep outline
 *   data-cursor="text"   136px white disc, mix-blend-mode: difference (headline lens)
 *   data-cursor="play"   86px Sky disc + label from data-cursor-label (e.g. "Bat!")
 *   data-cursor="magnet" ring hugs the element; add data-magnetic so it pulls toward the pointer
 *
 * Only runs for fine pointers without reduced motion; otherwise the native cursor stays.
 */
const SIZES: Record<string, number> = { default: 38, link: 60, text: 136, play: 86 }

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const html = document.documentElement
        const ringEl = ring.current!
        const dotEl = dot.current!
        const labelEl = label.current!
        html.classList.add('has-cursor', 'cursor-hidden')

        gsap.set([ringEl, dotEl], { xPercent: -50, yPercent: -50, x: -200, y: -200 })

        // Dot tracks tight, ring trails — two time constants read as weight.
        const dotX = gsap.quickTo(dotEl, 'x', { duration: 0.12, ease: 'power3' })
        const dotY = gsap.quickTo(dotEl, 'y', { duration: 0.12, ease: 'power3' })
        const ringX = gsap.quickTo(ringEl, 'x', { duration: 0.5, ease: 'power3' })
        const ringY = gsap.quickTo(ringEl, 'y', { duration: 0.5, ease: 'power3' })
        const ringW = gsap.quickTo(ringEl, 'width', { duration: 0.45, ease: 'silk' })
        const ringH = gsap.quickTo(ringEl, 'height', { duration: 0.45, ease: 'silk' })

        let hover: HTMLElement | null = null
        let mode = 'default'

        const setMode = (next: string, text = '') => {
          mode = next
          ringEl.dataset.mode = next
          labelEl.textContent = text
          if (next !== 'magnet') {
            const size = SIZES[next] ?? SIZES.default
            ringW(size)
            ringH(size)
          }
        }

        // Magnetic release: the element springs home with the knead ease.
        const release = (el: HTMLElement | null) => {
          if (el?.hasAttribute('data-magnetic')) {
            gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'knead', overwrite: 'auto' })
          }
        }

        const onMove = (e: PointerEvent) => {
          html.classList.remove('cursor-hidden')
          dotX(e.clientX)
          dotY(e.clientY)

          if (hover && mode === 'magnet') {
            const r = hover.getBoundingClientRect()
            const cx = r.left + r.width / 2
            const cy = r.top + r.height / 2
            const dx = e.clientX - cx
            const dy = e.clientY - cy
            if (hover.hasAttribute('data-magnetic')) {
              gsap.to(hover, {
                x: gsap.utils.clamp(-18, 18, dx * 0.32),
                y: gsap.utils.clamp(-14, 14, dy * 0.32),
                duration: 0.6,
                ease: 'silk',
                overwrite: 'auto',
              })
            }
            // The ring hugs the element and leans slightly toward the pointer.
            ringX(cx + dx * 0.12)
            ringY(cy + dy * 0.12)
            ringW(r.width + 16)
            ringH(r.height + 16)
          } else {
            ringX(e.clientX)
            ringY(e.clientY)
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
        }

        window.addEventListener('pointermove', onMove, { passive: true })
        document.addEventListener('pointerover', onOver)
        html.addEventListener('mouseleave', onLeave)

        return () => {
          window.removeEventListener('pointermove', onMove)
          document.removeEventListener('pointerover', onOver)
          html.removeEventListener('mouseleave', onLeave)
          html.classList.remove('has-cursor', 'cursor-hidden')
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden="true" className="cursor-root pointer-events-none fixed inset-0 z-[100]">
      <div
        ref={ring}
        data-mode="default"
        className="cursor-ring fixed left-0 top-0 grid h-[38px] w-[38px] place-items-center rounded-full border-[1.5px] border-ink"
      >
        <span
          ref={label}
          className="cursor-label whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.12em] text-on-primary"
        />
      </div>
      <div ref={dot} className="cursor-dot fixed left-0 top-0 size-2 rounded-full bg-ink" />
    </div>
  )
}
