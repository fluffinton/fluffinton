'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

const GAP = 28 // px between dots
const RADIUS = 170 // cursor influence radius

/**
 * A breathing field of fine dots behind the hero.
 * - Dots swell and fade in a slow diagonal wave (drawn on GSAP's ticker, so it shares Lenis' clock).
 * - Near the cursor they grow, turn Fluffinton Sky and part outward - like stroking fur.
 * - Pauses when off-screen; draws a single static frame under reduced motion.
 * Fills its positioned parent.
 */
export default function DotField({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useGSAP(
    () => {
      const cv = canvas.current
      const host = cv?.parentElement
      const ctx = cv?.getContext('2d')
      if (!cv || !host || !ctx) return

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const fine = window.matchMedia('(pointer: fine)').matches
      let w = 0
      let h = 0
      let dpr = 1
      let visible = true

      // A trailing pointer (quickTo on a plain object) makes the field feel heavy and soft.
      const pointer = { x: -9999, y: -9999, strength: 0 }
      const toX = gsap.quickTo(pointer, 'x', { duration: 0.6, ease: 'power3' })
      const toY = gsap.quickTo(pointer, 'y', { duration: 0.6, ease: 'power3' })

      const draw = (time = 0) => {
        if (!visible || !w) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)
        const base = document.documentElement.dataset.theme === 'dark' ? '242,247,251' : '15,34,54'
        const t = reduced ? 0 : time
        for (let y = GAP / 2; y < h; y += GAP) {
          for (let x = GAP / 2; x < w; x += GAP) {
            let k = 0
            let ox = 0
            let oy = 0
            if (pointer.strength > 0.01) {
              const dx = x - pointer.x
              const dy = y - pointer.y
              const d = Math.hypot(dx, dy)
              if (d < RADIUS) {
                k = 1 - d / RADIUS
                k = k * k * (3 - 2 * k) * pointer.strength
                ox = (dx / (d || 1)) * k * 9
                oy = (dy / (d || 1)) * k * 9
              }
            }
            const wave = Math.sin(t * 1.2 + x * 0.012 + y * 0.018) * 0.5 + 0.5
            const r = 0.9 + wave * 0.5 + k * 2.4
            const a = 0.06 + wave * 0.05 + k * 0.6
            ctx.fillStyle = k > 0.02 ? `rgba(145,187,215,${a.toFixed(3)})` : `rgba(${base},${a.toFixed(3)})`
            ctx.beginPath()
            ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      const resize = () => {
        const r = host.getBoundingClientRect()
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        w = r.width
        h = r.height
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
        draw(gsap.ticker.time)
      }
      const ro = new ResizeObserver(resize)
      ro.observe(host)
      resize()

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
      io.observe(cv)

      const onMove = (e: PointerEvent) => {
        const r = cv.getBoundingClientRect()
        toX(e.clientX - r.left)
        toY(e.clientY - r.top)
        gsap.to(pointer, { strength: 1, duration: 0.4, overwrite: 'auto' })
      }
      const onLeave = () => gsap.to(pointer, { strength: 0, duration: 0.8, overwrite: 'auto' })

      if (!reduced) {
        gsap.ticker.add(draw)
        if (fine) {
          window.addEventListener('pointermove', onMove, { passive: true })
          document.documentElement.addEventListener('mouseleave', onLeave)
        }
      }

      return () => {
        gsap.ticker.remove(draw)
        ro.disconnect()
        io.disconnect()
        window.removeEventListener('pointermove', onMove)
        document.documentElement.removeEventListener('mouseleave', onLeave)
      }
    },
    { scope: canvas },
  )

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] ${className}`}
    />
  )
}
