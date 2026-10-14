/**
 * GSAP setup - the single place plugins and the Fluffinton ease set are registered.
 * Import gsap from here (never straight from 'gsap') so the custom eases always exist.
 *
 * Every ease is mirrored as a CSS custom property in app/globals.css (--ease-*),
 * so CSS transitions and GSAP tweens move with identical curves.
 */
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, CustomEase, ScrollTrigger, Draggable, InertiaPlugin)

  // Signature "out": reveals, page entrances, headline characters rising from masks.
  CustomEase.create('fluff', 'M0,0 C0.16,1 0.3,1 1,1')
  // UI micro: hovers, cursor morphs, underline draws.
  CustomEase.create('silk', 'M0,0 C0.25,1 0.5,1 1,1')
  // Big symmetric in-out: theme wipe, page transitions, scroll-scrubbed timelines.
  CustomEase.create('purr', 'M0,0 C0.65,0 0.35,1 1,1')
  // Playful pop with a 1.04 overshoot. Max one per view.
  CustomEase.create('pounce', 'M0,0 C0.34,1.35 0.64,1 1,1')
  // Ambient loops (always yoyo): idle floating, blob morphs, twinkles.
  CustomEase.create('drift', 'M0,0 C0.37,0 0.63,1 1,1')
  // Spring settle (peaks at 1.23): magnetic release, batted yarn coming home.
  gsap.registerEase('knead', gsap.parseEase('elastic.out(1, 0.45)'))

  gsap.defaults({ ease: 'fluff', duration: 0.6 })
}

/** Duration tokens (seconds) - mirrored by the Motion board on the canvas. */
export const DUR = {
  micro: 0.25,
  ui: 0.45,
  base: 0.6,
  reveal: 1.2,
  epic: 1.8,
} as const

/** Stagger tokens (seconds). Cap any stagger at 0.6s total. */
export const STAGGER = {
  chars: 0.032,
  words: 0.06,
  cards: 0.08,
  lines: 0.12,
} as const

export { gsap, CustomEase, Draggable, ScrollTrigger, useGSAP }
