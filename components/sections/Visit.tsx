'use client'

import { useRef, useState, type FormEvent } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import Clouds from '@/components/atmosphere/Clouds'
import DateRangePicker from '@/components/DateRangePicker'
import PawTrail, { type PawSegment } from '@/components/atmosphere/PawTrail'
import SectionHeading, { Em } from './SectionHeading'
import VisitMap from '@/components/VisitMap'

/**
 * Picks up on the left, where the Care team trail ends: along the top margin left→right, down the right
 * gutter, then back across the bottom margin toward the footer.
 */
const TRAIL: PawSegment[] = [
  { anchor: 'top', points: [[560, 92], [820, 84], [1100, 72], [1380, 64]] },
  { anchor: 'right', points: [[34, 150], [28, 420], [34, 690], [30, 860]] },
  { anchor: 'bottom', points: [[1300, 60], [900, 64], [500, 56], [90, 60]] },
]

/** Visit details. Each line is [text, link]. */
const CONTACT: { term: string; lines: [string, string?][] }[] = [
  { term: "Address", lines: [["25/32G Gramburg Place,"], ["Maharagama"]] },
  { term: "Working Hours", lines: [["9am – 6pm"]] },
  {
    term: "Call",
    lines: [
      ["070 145 4255", "tel:+94701454255"],
      ["071 995 6936", "tel:+94719956936"],
    ],
  },
  {
    term: "Write",
    lines: [["cfluffinton@gmail.com", "mailto:cfluffinton@gmail.com"]],
  },
];

const SUITE_OPTIONS =['The Window Seat', 'The Cloud Loft', 'The Reading Nook', 'The Penthouse Perch']

const field =
  'h-[52px] w-full rounded-2xl border-[1.5px] border-line-strong bg-surface px-[18px] text-[16px] text-ink outline-none transition-[border-color,box-shadow] duration-500 ease-silk placeholder:text-muted hover:border-ink focus:border-primary-deep focus:shadow-[0_0_0_4px_var(--primary-soft)]'

/**
 * 05 - Visit. Booking request card (name, dates via the themed range calendar, suite) with a live stay summary that pops as it
 * changes, plus visit details and the map (components/VisitMap.tsx).
 *
 * NOTE: there is no booking backend yet. Submitting only shows a confirmation state and says so.
 * TODO(Phase 3): POST the request to the booking endpoint and handle errors.
 */
export default function Visit() {
  const root = useRef<HTMLElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const [form, setForm] = useState({ name: '', checkIn: '', checkOut: '', suite: '' })
  const [sent, setSent] = useState(false)

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSent(false)
  }

  const nights = (() => {
    const a = Date.parse(form.checkIn)
    const b = Date.parse(form.checkOut)
    return Number.isNaN(a) || Number.isNaN(b) ? null : Math.round((b - a) / 86_400_000)
  })()
  const summary =
    nights === null
      ? 'Pick check-in and check-out dates'
      : nights <= 0
        ? 'Check-out needs to be after check-in'
        : `${nights} ${nights === 1 ? 'night' : 'nights'} · ${form.suite || 'Suite to be chosen together'}`

  // Section entrance.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-visit-card]', {
          y: 80,
          autoAlpha: 0,
          duration: 1.2,
          ease: 'fluff',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-visit-grid]', start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // The summary gives a small pounce whenever it changes.
  useGSAP(
    () => {
      if (!summaryRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(summaryRef.current, { scale: 0.96 }, { scale: 1, duration: 0.6, ease: 'pounce' })
    },
    { dependencies: [summary], scope: root },
  )

  // Confirmation pops in.
  useGSAP(
    () => {
      if (sent) gsap.from('[data-sent]', { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: 'pounce' })
    },
    { dependencies: [sent], scope: root },
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section
      ref={root}
      id="visit"
      aria-labelledby="visit-title"
      className="relative overflow-x-clip bg-canvas-alt px-[clamp(16px,4.4vw,64px)] py-[clamp(80px,12vh,140px)] [--paw:var(--paw-alt)]"
    >
      <Clouds
        tone="canvas"
        clouds={[
          "left-[-8%] top-[4%] h-[420px] w-[620px]",
          "right-[-6%] top-[30%] h-[440px] w-[520px]",
        ]}
      />
      <PawTrail segments={TRAIL} />

      <div className="relative z-[2] flex flex-col gap-14">
        <SectionHeading
          id="visit-title"
          eyebrow="05 - Visit"
          lines={[
            <>Book their</>,
            <>
              <Em>getaway</Em>.
            </>,
          ]}
          aside={
            <p className="text-body text-muted">
              Tell us who’s coming and when. We’ll come back to confirm the
              suite and arrange a visit before their stay.
            </p>
          }
        />

        <div
          data-visit-grid
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
        >
          <form
            data-visit-card
            onSubmit={submit}
            className="flex flex-col gap-[18px] rounded-[36px] border border-line bg-surface p-[clamp(24px,3vw,40px)] shadow-[var(--shadow-soft)]"
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="visit-name" className="text-[14px] font-semibold">
                Your cat’s name
              </label>
              <input
                id="visit-name"
                type="text"
                placeholder="e.g. Biscuit"
                autoComplete="off"
                value={form.name}
                onChange={update("name")}
                className={field}
              />
            </div>
            <DateRangePicker
              checkIn={form.checkIn}
              checkOut={form.checkOut}
              onChange={(checkIn, checkOut) => {
                setForm((f) => ({ ...f, checkIn, checkOut }));
                setSent(false);
              }}
              fieldClassName={field}
            />
            <div className="flex flex-col gap-2">
              <label
                htmlFor="visit-suite"
                className="text-[14px] font-semibold"
              >
                Suite
              </label>
              <select
                id="visit-suite"
                value={form.suite}
                onChange={update("suite")}
                className={field}
              >
                <option value="">Not sure yet - help us choose</option>
                {SUITE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div
              ref={summaryRef}
              aria-live="polite"
              className="flex items-center gap-2.5 rounded-2xl bg-canvas-alt px-[18px] py-3.5 font-mono text-mono"
            >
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
                className="text-primary-deep"
              >
                <path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />
              </svg>
              {summary}
            </div>

            {sent ? (
              <div
                data-sent
                role="status"
                className="flex items-center gap-3.5 rounded-[20px] bg-primary-soft px-5 py-4"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-primary-deep"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M7.5 12.5l3 3 6-6.5" />
                </svg>
                <span className="text-[15px] leading-snug">
                  <strong>
                    {form.name.trim()
                      ? `Thanks - we can’t wait to meet ${form.name.trim()}.`
                      : "Thanks - request noted."}
                  </strong>{" "}
                  Booking isn’t connected yet, so nothing was sent.
                </span>
              </div>
            ) : (
              <button
                type="submit"
                data-cursor="magnet"
                data-magnetic
                className="btn-primary group h-14 justify-between pl-[26px] pr-2 text-[16px]"
              >
                Request a stay
                <span className="grid size-10 place-items-center rounded-full bg-on-primary text-primary transition-[rotate,background-color,color] duration-500 ease-pounce group-hover:-rotate-45 group-hover:bg-primary group-hover:text-on-primary">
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
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </button>
            )}
          </form>

          <div className="@container flex flex-col gap-6">
            <dl
              data-visit-card
              className="grid grid-cols-1 gap-x-6 gap-y-7 rounded-[36px] @[26rem]:grid-cols-2 border border-line bg-surface p-8"
            >
              {CONTACT.map(({ term, lines }) => (
                <div
                  key={term}
                  className={`min-w-0 ${term === "Write" ? "@[26rem]:col-span-2" : ""}`}
                >
                  <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-muted">
                    {term}
                  </dt>
                  <dd className={`mt-1.5 flex flex-col font-display font-soft text-[24px] leading-tight ${lines.some(([, href]) => href) ? 'gap-2' : ''}`}>
                    {lines.map(([text, href]) => (
                      <span key={text} className="block">
                        {href ? (
                          <a
                            href={href}
                            data-cursor="link"
                            className={`${text.includes("@") ? "" : "whitespace-nowrap"} -my-1.5 inline-block py-1.5 underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-500 ease-silk hover:text-primary-deep hover:decoration-current`}
                          >
                            {/* An email may only wrap at its "@" */}
                            {text.includes("@") ? (
                              <>
                                {text.split("@")[0]}
                                <wbr />@{text.split("@")[1]}
                              </>
                            ) : (
                              text
                            )}
                          </a>
                        ) : (
                          text
                        )}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <VisitMap />
          </div>
        </div>
      </div>
    </section>
  );
}
