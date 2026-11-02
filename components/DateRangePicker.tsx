'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useLenis } from 'lenis/react'
import { gsap, useGSAP } from '@/lib/gsap'
import { useReducedMotion } from '@/lib/useReducedMotion'

type Mode = 'in' | 'out'

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/* Dates travel as local "YYYY-MM-DD" strings (what <input type="date"> used), so they compare as strings. */
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromIso = (s: string) => new Date(`${s}T00:00`)
const addDays = (s: string, n: number) => {
  const d = fromIso(s)
  d.setDate(d.getDate() + n)
  return toIso(d)
}
/** Months as one running number (year × 12 + month) so "next month" is just +1. */
const monthOf = (s: string) => {
  const d = fromIso(s)
  return d.getFullYear() * 12 + d.getMonth()
}
const short = (s: string) =>
  fromIso(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const nightsBetween = (a: string, b: string) => Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86_400_000)

const CalendarIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-primary-deep"
  >
    <path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />
  </svg>
)

const Chevron = ({ flip = false }: { flip?: boolean }) => (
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
  >
    <path d={flip ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
  </svg>
)

const Paw = ({ className }: { className: string }) => (
  <svg viewBox="-12 -14 24 26" aria-hidden="true" className={className}>
    <ellipse cx="0" cy="4" rx="7" ry="6" />
    <circle cx="-6.5" cy="-4" r="2.7" />
    <circle cx="-2.2" cy="-8.5" r="2.7" />
    <circle cx="2.8" cy="-8.5" r="2.7" />
    <circle cx="7" cy="-4" r="2.7" />
  </svg>
)

type Props = {
  checkIn: string
  checkOut: string
  onChange: (checkIn: string, checkOut: string) => void
  /** The form's text-field classes, so the two date fields match the rest of the form. */
  fieldClassName: string
}

/**
 * Check-in / check-out fields that open one range calendar (Visit form).
 *
 * - Two months side by side when there's room (≥ 600px), one otherwise; weeks start on Monday.
 * - First pick sets check-in, the next sets check-out; a date on or before check-in starts over.
 *   While choosing check-out, a lighter band previews the stay under the cursor / keyboard focus.
 * - Sky circles for the two dates, a Sky Soft band for the nights, a small paw under today; past dates disabled.
 * - Keyboard: arrows move a day/week, Home/End the week, PageUp/PageDown a month, Esc closes and returns focus.
 *   A press outside, or tabbing out, closes it.
 * - Motion (GSAP): opens with a fade + 8px drop (fluff), months slide 24px (silk), picked dates pop (pounce).
 *   None of it under reduced motion.
 */
export default function DateRangePicker({ checkIn, checkOut, onChange, fieldClassName }: Props) {
  const id = useId()
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const wrap = useRef<HTMLDivElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const monthsRef = useRef<HTMLDivElement>(null)
  const triggers = useRef<Record<Mode, HTMLButtonElement | null>>({ in: null, out: null })
  const slideDir = useRef(0)
  const popIso = useRef('')
  const moveFocus = useRef(false)

  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('in')
  const [view, setView] = useState(0)
  const [hover, setHover] = useState('')
  const [focusIso, setFocusIso] = useState('')
  const [count, setCount] = useState(2)
  const [today, setToday] = useState('')

  // Two months when the date row is wide enough for two 7 × 44px grids.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCount(entry.contentRect.width >= 600 ? 2 : 1))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const close = (refocus = false) => {
    setOpen(false)
    setHover('')
    if (refocus) triggers.current[mode]?.focus()
  }

  const toggle = (next: Mode) => {
    if (open && mode === next) return close()
    const now = toIso(new Date())
    const m: Mode = next === 'out' && !checkIn ? 'in' : next
    const start = m === 'out' ? checkOut || addDays(checkIn, 1) : checkIn || now
    if (!open) setView(monthOf(checkIn || now))
    setToday(now)
    setMode(m)
    setFocusIso(start < now ? now : start)
    moveFocus.current = true
    setOpen(true)
  }

  const shift = (dir: number) => {
    slideDir.current = dir
    setView((v) => v + dir)
  }

  const pick = (iso: string) => {
    popIso.current = iso
    setFocusIso(iso)
    setHover('')
    if (mode === 'out' && checkIn && iso > checkIn) {
      onChange(checkIn, iso)
      setMode('in')
    } else if (mode === 'out') {
      onChange(iso, '')
    } else {
      onChange(iso, checkOut && checkOut > iso ? checkOut : '')
      setMode('out')
    }
  }

  const preview = (iso: string) => setHover(mode === 'out' && checkIn && iso > checkIn ? iso : '')

  // Roving focus through the days; the view follows when focus walks into another month.
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!focusIso) return
    const d = fromIso(focusIso)
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -((d.getDay() + 6) % 7),
      End: 6 - ((d.getDay() + 6) % 7),
    }
    let next: string
    if (e.key in step) next = addDays(focusIso, step[e.key])
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const m = new Date(d.getFullYear(), d.getMonth() + (e.key === 'PageUp' ? -1 : 1), 1)
      const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
      next = toIso(new Date(m.getFullYear(), m.getMonth(), Math.min(d.getDate(), last)))
    } else return
    e.preventDefault()
    if (next < today) next = today
    const m = monthOf(next)
    if (m < view) shift(m - view)
    else if (m > view + count - 1) shift(m - (view + count - 1))
    moveFocus.current = true
    setFocusIso(next)
    preview(next)
  }

  // Close on a press outside the fields + calendar.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  })

  // Keyboard focus follows focusIso (on open, arrows, month changes).
  useEffect(() => {
    if (!open || !moveFocus.current) return
    moveFocus.current = false
    pop.current?.querySelector<HTMLButtonElement>(`[data-iso="${focusIso}"]`)?.focus({ preventScroll: true })
  }, [open, focusIso, view])

  // Open: fade + drop in, and nudge the page if the calendar would hang off the bottom of the screen.
  useGSAP(
    () => {
      const el = pop.current
      if (!open || !el) return
      const overflow = el.getBoundingClientRect().bottom - window.innerHeight + 24
      if (overflow > 0) {
        if (lenis) lenis.scrollTo(window.scrollY + overflow, { duration: reduce ? 0 : 0.8 })
        else window.scrollBy({ top: overflow, behavior: reduce ? 'auto' : 'smooth' })
      }
      if (!reduce)
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: -8, scale: 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'fluff' },
        )
    },
    { dependencies: [open], scope: wrap },
  )

  // Month change: the grid slides in from the side it came from.
  useGSAP(
    () => {
      const dir = slideDir.current
      slideDir.current = 0
      if (!open || !dir || reduce || !monthsRef.current) return
      gsap.fromTo(
        monthsRef.current,
        { x: Math.sign(dir) * 24, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.45, ease: 'silk' },
      )
    },
    { dependencies: [view], scope: wrap },
  )

  // A freshly picked date pops in.
  useGSAP(
    () => {
      const iso = popIso.current
      popIso.current = ''
      const el = iso && !reduce ? pop.current?.querySelector(`[data-iso="${iso}"]`) : null
      if (el) gsap.fromTo(el, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'pounce' })
    },
    { dependencies: [checkIn, checkOut], scope: wrap },
  )

  const end = hover || checkOut
  const months = open
    ? Array.from({ length: count }, (_, i) => {
        const key = view + i
        const first = new Date(Math.floor(key / 12), key % 12, 1)
        const lead = (first.getDay() + 6) % 7
        const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
        return {
          key,
          label: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
          name: first.toLocaleDateString('en-GB', { month: 'long' }),
          year: first.getFullYear(),
          lead,
          days: Array.from({ length: days }, (_, j) => {
            const n = j + 1
            const date = new Date(first.getFullYear(), first.getMonth(), n)
            const iso = toIso(date)
            const col = (lead + j) % 7
            const inRange = !!checkIn && !!end && iso >= checkIn && iso <= end
            return {
              iso,
              n,
              label: date.toLocaleDateString('en-GB', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
              edge: iso === checkIn || iso === checkOut,
              isToday: iso === today,
              past: iso < today,
              band: inRange
                ? {
                    start: iso === checkIn,
                    end: iso === end,
                    capL: col === 0 || n === 1,
                    capR: col === 6 || n === days,
                    preview: !!hover && hover !== checkOut,
                  }
                : null,
            }
          }),
        }
      })
    : []

  // One day in the grid is in the Tab order: the focused one, or the first open day if that's scrolled out of view.
  const visible = months.flatMap((m) => m.days).filter((d) => !d.past)
  const tabbable = visible.some((d) => d.iso === focusIso) ? focusIso : visible[0]?.iso

  const summary =
    checkIn && checkOut
      ? `${nightsBetween(checkIn, checkOut)} ${nightsBetween(checkIn, checkOut) === 1 ? 'night' : 'nights'} · ${short(checkIn)} → ${short(checkOut)}`
      : checkIn
        ? `${short(checkIn)} → now pick check-out`
        : 'Pick a check-in date'

  const step = (on: boolean, done: boolean) =>
    `border-b-2 pb-[3px] pt-1 font-medium transition-colors duration-300 ease-silk ${on ? 'border-primary text-ink' : `border-transparent ${done ? 'text-ink' : ''}`}`

  const field = (m: Mode, label: string, value: string) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-${m}`} className="text-[14px] font-semibold">
        {label}
      </label>
      <button
        ref={(el) => {
          triggers.current[m] = el
        }}
        id={`${id}-${m}`}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => toggle(m)}
        className={`${fieldClassName} flex items-center gap-3 text-left ${open && mode === m ? 'border-primary-deep! shadow-[0_0_0_4px_var(--primary-soft)]!' : ''}`}
      >
        <CalendarIcon />
        <span className={value ? '' : 'text-muted'}>{value ? short(value) : 'Add date'}</span>
      </button>
    </div>
  )

  return (
    <div
      ref={wrap}
      className={`relative grid gap-3.5 sm:grid-cols-2 ${open ? 'z-20' : ''}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          close(true)
        }
      }}
      onBlur={(e) => {
        if (open && e.relatedTarget && !wrap.current?.contains(e.relatedTarget as Node)) close()
      }}
    >
      {field('in', 'Check-in', checkIn)}
      {field('out', 'Check-out', checkOut)}

      {open && (
        <div
          ref={pop}
          role="dialog"
          aria-label="Choose check-in and check-out dates"
          className="absolute -inset-x-4 top-[calc(100%+12px)] origin-top rounded-[28px] border border-line bg-surface px-5 pt-5 pb-4 text-ink shadow-[var(--shadow-pop)]"
        >
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] tracking-[0.1em] text-muted uppercase">
              <b className={`whitespace-nowrap ${step(mode === 'in', !!checkIn)}`}>Check-in</b>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              <b className={`whitespace-nowrap ${step(mode === 'out', !!checkOut)}`}>Check-out</b>
            </p>
            <div className="flex shrink-0 gap-2">
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir < 0 ? 'Previous month' : 'Next month'}
                  disabled={dir < 0 && view <= monthOf(today)}
                  onClick={() => shift(dir)}
                  className="grid size-11 place-items-center rounded-full border-[1.5px] border-line-strong bg-surface transition-[scale,background-color,border-color,color] duration-500 ease-pounce enabled:hover:scale-110 enabled:hover:border-primary enabled:hover:bg-primary enabled:hover:text-on-primary disabled:opacity-35"
                >
                  <Chevron flip={dir < 0} />
                </button>
              ))}
            </div>
          </div>

          <div
            ref={monthsRef}
            className={`grid gap-7 ${count === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}
            onMouseLeave={() => setHover('')}
            onKeyDown={onGridKey}
          >
            {months.map((m) => (
              <div key={m.key} role="group" aria-label={m.label}>
                <p className="mb-2 text-center font-display text-[22px] leading-[1.3] tracking-[-0.01em] font-soft">
                  {m.name} <span className="text-muted italic">{m.year}</span>
                </p>
                <div aria-hidden="true" className="grid grid-cols-7">
                  {WEEK.map((w) => (
                    <span
                      key={w}
                      className="py-1.5 text-center font-mono text-[11px] tracking-[0.08em] text-muted uppercase"
                    >
                      {w}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {Array.from({ length: m.lead }, (_, i) => (
                    <span key={`lead-${i}`} />
                  ))}
                  {m.days.map((d) => (
                    <div key={d.iso} className="relative grid h-[46px] place-items-center">
                      {d.band && (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-[3px] bg-primary-soft transition-opacity duration-300 ease-silk ${d.band.capL ? 'rounded-l-full' : ''} ${d.band.capR ? 'rounded-r-full' : ''} ${d.band.preview ? 'opacity-55' : ''}`}
                          style={{
                            left: d.band.start ? '50%' : d.band.capL ? 2 : 0,
                            right: d.band.end ? '50%' : d.band.capR ? 2 : 0,
                          }}
                        />
                      )}
                      <button
                        type="button"
                        data-iso={d.iso}
                        tabIndex={d.iso === tabbable ? 0 : -1}
                        disabled={d.past}
                        aria-pressed={d.edge}
                        aria-label={`${d.label}${d.isToday ? ', today' : ''}${d.iso === checkIn ? ', check-in' : d.iso === checkOut ? ', check-out' : ''}`}
                        onClick={() => pick(d.iso)}
                        onMouseEnter={() => preview(d.iso)}
                        onFocus={() => setFocusIso(d.iso)}
                        className={`relative z-[1] grid size-11 max-w-full place-items-center rounded-full text-[15px] tabular-nums transition-[background-color,color,box-shadow] duration-300 ease-silk disabled:cursor-not-allowed disabled:text-muted disabled:opacity-45 ${d.edge ? 'bg-primary font-semibold text-on-primary' : 'enabled:hover:shadow-[inset_0_0_0_1.5px_var(--ink)]'} ${d.isToday ? 'font-bold' : d.edge ? '' : 'font-medium'}`}
                      >
                        {d.n}
                        {d.isToday && (
                          <Paw
                            className={`absolute bottom-[3px] left-1/2 size-2.5 -translate-x-1/2 ${d.edge ? 'fill-on-primary' : 'fill-primary-deep'}`}
                          />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3">
            <span aria-live="polite" className="font-mono text-mono">
              {summary}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onChange('', '')
                  setMode('in')
                  setHover('')
                }}
                className="h-11 px-3.5 text-[15px] font-medium underline decoration-line-strong underline-offset-4 transition-[text-decoration-color] duration-300 ease-silk hover:decoration-current"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => close(true)}
                className="h-11 rounded-full bg-primary px-[22px] text-[15px] font-semibold text-on-primary transition-[background-color,color,scale] duration-500 ease-silk hover:bg-ink hover:text-canvas active:scale-96"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
