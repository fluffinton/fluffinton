'use client'

import { useEffect, useRef } from 'react'
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useReducedMotion } from '@/lib/useReducedMotion'

/** Keeps ScrollTrigger in step with Lenis' virtual scroll position. */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update)
  return null
}

/**
 * App-wide smooth scroll. Lenis is driven by GSAP's ticker (autoRaf off) so scroll,
 * ScrollTrigger and every tween share one clock - no double rAF, no jitter.
 * Reduced motion: smooth wheel is switched off and native scrolling takes over.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(update)
  }, [])

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: !reduced, anchors: true }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  )
}
