'use client'

import { useEffect, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'

type Theme = 'light' | 'dark'

/** Must match the key read by the boot script in app/layout.tsx. */
export const THEME_STORAGE_KEY = 'fluffinton-theme'

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> }
}

/**
 * Day / Night switch.
 * - Real <button role="switch"> with aria-checked, 44px tall.
 * - Night falls as a circle growing out of the switch (View Transitions API, purr ease).
 * - Falls back to a token crossfade (html.theme-fade) where the API is missing or
 *   when reduced motion is on.
 * - Icon/knob state is pure CSS (dark: variant), so SSR markup never mismatches.
 */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme is only known on the client, after hydration
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  }, [])

  const apply = (next: Theme) => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      /* private mode - the choice simply isn't remembered */
    }
    setTheme(next)
  }

  const toggle = async (e: MouseEvent<HTMLButtonElement>) => {
    const html = document.documentElement
    const next: Theme = html.dataset.theme === 'dark' ? 'light' : 'dark'
    const doc = document as DocumentWithVT
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!doc.startViewTransition || reduced) {
      html.classList.add('theme-fade')
      apply(next)
      window.setTimeout(() => html.classList.remove('theme-fade'), 950)
      return
    }

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    const vt = doc.startViewTransition(() => {
      flushSync(() => apply(next))
    })
    await vt.ready
    html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label="Night mode"
      data-cursor="magnet"
      data-magnetic
      onClick={toggle}
      className={`relative inline-flex h-11 w-[76px] items-center rounded-full border-[1.5px] border-line-strong bg-surface p-1 text-ink ${className}`}
    >
      <span className="relative grid size-[34px] place-items-center rounded-full bg-primary text-on-primary transition-[transform,background-color] duration-700 ease-pounce dark:translate-x-[31px] dark:bg-ink">
        {/* Sun */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="absolute transition-[opacity,transform] duration-700 ease-pounce dark:scale-[0.4] dark:rotate-90 dark:opacity-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </svg>
        {/* Moon */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="absolute scale-[0.4] -rotate-[70deg] opacity-0 transition-[opacity,transform] duration-700 ease-pounce dark:scale-100 dark:rotate-0 dark:opacity-100"
          fill="currentColor"
        >
          <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />
        </svg>
      </span>
    </button>
  )
}
