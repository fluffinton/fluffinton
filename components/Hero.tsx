'use client'

import { useRef, useState, type MouseEvent } from 'react'
import { gsap, useGSAP, STAGGER } from '@/lib/gsap'
import ThemeToggle from './ThemeToggle'
import { Cat, Cushion, Heart, SmallYarn, Sparkle, Thread, WindowLight, YarnBall } from './HeroArt'
import { LogoMark } from './Logo'
import { meow } from '@/lib/catSounds'
import DotField from './atmosphere/DotField'

const NAV = [
  { label: 'Suites', href: '#suites' },
  { label: 'Daily rituals', href: '#rituals' },
  { label: 'Care team', href: '#care' },
  { label: 'Visit', href: '#visit' },
]

/* Night sky - visible only in dark mode. [left %, top %, size px] */
const STARS: [number, number, number][] = [
  [6, 22, 3], [12, 64, 2], [18, 10, 4], [24, 41, 2], [31, 84, 3], [38, 13, 2], [44, 58, 3], [52, 8, 2],
  [57, 33, 4], [63, 88, 2], [69, 19, 3], [74, 52, 2], [81, 9, 3], [86, 36, 2], [92, 63, 3], [96, 21, 2],
]

/* [left %, top %, size px, deep colour] */
const SPARKS: [number, number, number, boolean][] = [
  [35, 16, 18, false], [93, 50, 14, true], [61, 77, 12, false], [21, 79, 16, true], [72, 8, 11, false],
]

/** Parallax strength - matches the hero prototype's tweak (set to 0.4 on the canvas). */
const PARALLAX = 0.4

const BASE_WEIGHT = 340
const SWELL_WEIGHT = 340 // added at the cursor → 680

/** How close (px from the cat's eyes) the laser dot has to come before the cat starts hunting it. */
const HUNT_RADIUS = 380

/**
 * Manual character split (SSR-safe, no layout shift). Each char reads its weight from
 * --w so the cursor can "fluff up" letters without touching the SOFT/WONK axes.
 */
function SplitWord({ text, italic = false }: { text: string; italic?: boolean }) {
  return (
    <span className={`inline-block whitespace-nowrap ${italic ? 'font-wonk italic text-primary-deep' : ''}`}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="hero-char inline-block will-change-transform" style={{ fontWeight: 'var(--w, 340)' }}>
          {ch}
        </span>
      ))}
    </span>
  )
}

/** One masked line: chars rise out of it. Padding/negative margin keeps ascenders and descenders unclipped. */
function MaskLine({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`-mx-[0.08em] -mb-[0.17em] -mt-[0.1em] block overflow-hidden px-[0.08em] pb-[0.17em] pt-[0.1em] ${className}`}
    >
      {children}
    </span>
  )
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const catBtn = useRef<HTMLButtonElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const [pets, setPets] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', fine: '(pointer: fine)' },
        (ctx) => {
          const { motion, fine } = ctx.conditions as {
            motion: boolean;
            fine: boolean;
          };

          // Content was hidden pre-hydration by html.js [data-reveal]; from-tweens below set start states first.
          gsap.set("[data-reveal]", { visibility: "visible" });
          if (!motion) {
            gsap.set("[data-paw]", { opacity: 0.8 });
            return;
          }

          /* 1. Intro - staggered character reveal, then the world pops in around it. */
          gsap
            .timeline({ defaults: { ease: "fluff" } })
            .from(
              '[data-fade="early"]',
              { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.12 },
              0,
            )
            .from(
              ".hero-char",
              {
                yPercent: 140,
                rotation: 9,
                transformOrigin: "0% 100%",
                duration: 1.5,
                stagger: STAGGER.chars,
              },
              0.25,
            )
            .from(
              "[data-pop]",
              {
                autoAlpha: 0,
                scale: 0.55,
                duration: 1.3,
                ease: "pounce",
                stagger: 0.14,
              },
              0.3,
            )
            .fromTo(
              "[data-draw]",
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 2.8, ease: "purr" },
              0.9,
            )
            .from(
              '[data-fade="late"]',
              { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.13 },
              0.95,
            )
            .from(
              "[data-light]",
              { autoAlpha: 0, duration: 2.4, ease: "purr" },
              0.6,
            );

          /* 2. Idle float - every object breathes on its own clock (drift, yoyo). */
          gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el, i) => {
            gsap.fromTo(
              el,
              { y: -7, rotation: -1.6 },
              {
                y: 9,
                rotation: 1.8,
                duration: 5.2 + i * 0.9,
                ease: "drift",
                yoyo: true,
                repeat: -1,
              },
            );
          });

          /* 2b. Window light - dust motes drift in the beam; paw prints walk to the cushion, fade, repeat. */
          gsap.utils
            .toArray<SVGCircleElement>("[data-mote]")
            .forEach((mote) => {
              gsap.to(mote, {
                x: gsap.utils.random(-10, 10),
                y: gsap.utils.random(-22, -10),
                opacity: gsap.utils.random(0.55, 0.85),
                duration: gsap.utils.random(3.5, 6),
                delay: gsap.utils.random(0, 3),
                ease: "drift",
                yoyo: true,
                repeat: -1,
              });
            });
          gsap
            .timeline({ repeat: -1, repeatDelay: 2, delay: 2.4 })
            .to("[data-paw]", {
              opacity: 1,
              duration: 0.9,
              ease: "silk",
              stagger: 0.75,
            })
            .to(
              "[data-paw]",
              { opacity: 0, duration: 1.2, ease: "purr", stagger: 0.75 },
              "+=2.4",
            );

          /* 3. Scroll-out - content lifts and fades, the art drifts slower (depth). */
          const scroll = {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          };
          gsap.to("[data-hero-content]", {
            yPercent: -14,
            autoAlpha: 0.2,
            ease: "none",
            scrollTrigger: scroll,
          });
          gsap.to("[data-hero-art]", {
            yPercent: -22,
            ease: "none",
            scrollTrigger: { ...scroll },
          });

          if (!fine) return;

          /* 4. Pointer: spring-feel parallax, headline swell, the cat's gaze. */
          const layers = gsap.utils
            .toArray<HTMLElement>("[data-depth]")
            .map((el) => {
              const depth = Number(el.dataset.depth ?? 0);
              // Deeper (closer) layers react faster - reads as mass.
              const cfg = {
                duration: 1.4 - Math.min(depth, 1.2) * 0.5,
                ease: "power3",
              };
              return {
                depth,
                x: gsap.quickTo(el, "x", cfg),
                y: gsap.quickTo(el, "y", cfg),
                r: gsap.quickTo(el, "rotation", cfg),
              };
            });

          const chars = gsap.utils.toArray<HTMLElement>(".hero-char");
          gsap.set(chars, { "--w": BASE_WEIGHT });
          const weights = chars.map((c) =>
            gsap.quickTo(c, "--w", { duration: 0.5, ease: "silk" }),
          );

          const eyeX = pupils.current
            ? gsap.quickTo(pupils.current, "x", { duration: 0.4, ease: "silk" })
            : null;
          const eyeY = pupils.current
            ? gsap.quickTo(pupils.current, "y", { duration: 0.4, ease: "silk" })
            : null;

          // Hunt mode: while the laser dot moves near the cat, its slit pupils open wide and round.
          // They narrow again once the dot goes still or wanders off.
          const slits = gsap.utils.toArray<SVGEllipseElement>(
            pupils.current?.querySelectorAll("ellipse") ?? [],
          );
          let hunting = false;
          const setHunt = (on: boolean) => {
            if (on === hunting) return;
            hunting = on;
            gsap.to(slits, {
              attr: on ? { rx: 5.6, ry: 7.2 } : { rx: 3.2, ry: 6.6 },
              duration: on ? 0.35 : 1.1,
              ease: on ? "silk" : "purr",
              overwrite: true,
            });
          };
          const calm = gsap.delayedCall(1.4, () => setHunt(false)).pause();

          const onMove = (e: PointerEvent) => {
            const nx = (e.clientX / innerWidth) * 2 - 1;
            const ny = (e.clientY / innerHeight) * 2 - 1;
            layers.forEach((l) => {
              l.x(-nx * l.depth * 44 * PARALLAX);
              l.y(-ny * l.depth * 30 * PARALLAX);
              l.r(nx * l.depth * 4 * PARALLAX);
            });

            // Letters within ~300px of the cursor swell in weight (smoothstep falloff).
            const t = title.current?.getBoundingClientRect();
            const near =
              !!t &&
              e.clientX > t.left - 300 &&
              e.clientX < t.right + 300 &&
              e.clientY > t.top - 300 &&
              e.clientY < t.bottom + 300;
            chars.forEach((c, i) => {
              let k = 0;
              if (near) {
                const b = c.getBoundingClientRect();
                const d = Math.hypot(
                  b.left + b.width / 2 - e.clientX,
                  b.top + b.height / 2 - e.clientY,
                );
                k = Math.max(0, 1 - d / 300);
                k = k * k * (3 - 2 * k);
              }
              weights[i](BASE_WEIGHT + SWELL_WEIGHT * k);
            });

            if (catBtn.current && eyeX && eyeY) {
              const b = catBtn.current.getBoundingClientRect();
              const dx = e.clientX - (b.left + b.width * 0.5);
              const dy = e.clientY - (b.top + b.height * 0.31);
              const d = Math.hypot(dx, dy) || 1;
              const k = Math.min(1, d / 260);
              eyeX((dx / d) * 2.8 * k);
              eyeY((dy / d) * 2.2 * k);
              if (d < HUNT_RADIUS) {
                setHunt(true);
                calm.restart(true);
              } else {
                setHunt(false);
              }
            }
          };

          const onLeave = () => {
            layers.forEach((l) => {
              l.x(0);
              l.y(0);
              l.r(0);
            });
            weights.forEach((w) => w(BASE_WEIGHT));
            eyeX?.(0);
            eyeY?.(0);
            calm.pause();
            setHunt(false);
          };

          window.addEventListener("pointermove", onMove, { passive: true });
          document.documentElement.addEventListener("mouseleave", onLeave);
          return () => {
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("mouseleave", onLeave);
          };
        },
      )

      return () => mm.revert()
    },
    { scope: root },
  )

  /** Batting a yarn ball: a quick swipe away, then it springs home on the knead ease. */
  const bat = contextSafe((e: MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget
    const dir = Math.random() < 0.5 ? -1 : 1
    gsap.killTweensOf(el)
    gsap
      .timeline()
      .to(el, {
        x: dir * gsap.utils.random(40, 70),
        y: -gsap.utils.random(20, 40),
        rotation: dir * gsap.utils.random(25, 45),
        duration: 0.35,
        ease: 'power2.out',
      })
      .to(el, { x: 0, y: 0, rotation: 0, duration: 1.3, ease: 'knead' })
  })

  /** Petting the cat: a happy wiggle and a few hearts. */
  const pet = contextSafe(() => {
    setPets((p) => p + 1)
    meow()
    gsap.fromTo(
      catBtn.current,
      { rotation: -5, scale: 1.04 },
      { rotation: 0, scale: 1, duration: 1.1, ease: 'knead', transformOrigin: '50% 100%', overwrite: true },
    )
  })

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative flex min-h-[max(640px,100svh)] flex-col overflow-hidden bg-canvas text-ink"
    >
      {/* ---------- Atmosphere: breathing dot field ---------- */}
      <DotField />

      {/* ---------- Art (behind content) ---------- */}
      <div data-hero-art className="pointer-events-none absolute inset-0">
        {/* Window light: pale sky by day, navy moonlight at night; motes + paw trail */}
        <div data-depth="0.12" aria-hidden="true" className="absolute inset-0">
          <WindowLight />
        </div>

        <div
          data-depth="0.15"
          className="absolute inset-0 opacity-0 transition-opacity duration-1000 ease-purr dark:opacity-100"
          aria-hidden="true"
        >
          {STARS.map(([l, t, s], i) => (
            <span
              key={i}
              className="absolute animate-twinkle rounded-full bg-ink"
              style={{
                left: `${l}%`,
                top: `${t}%`,
                width: s,
                height: s,
                animationDelay: `${-(i * 0.37) % 4}s`,
              }}
            />
          ))}
        </div>

        <div
          data-depth="0.25"
          aria-hidden="true"
          className="absolute right-[1%] top-[4%] aspect-square w-[clamp(220px,32vw,540px)] max-[700px]:-right-[26%] max-[700px]:top-[5%] max-[700px]:w-[250px]"
        >
          <div data-pop className="size-full">
            {/* Resting shape = the first blob keyframe, so it stays soft when motion is reduced */}
            <div className="size-full animate-blob rounded-[42%_58%_63%_37%/41%_44%_56%_59%] bg-primary-soft" />
          </div>
        </div>

        <div data-depth="0.7" aria-hidden="true" className="absolute inset-0">
          <div data-pop className="size-full">
            {SPARKS.map(([l, t, s, deep], i) => (
              <span
                key={i}
                className="absolute block animate-twinkle"
                style={{
                  left: `${l}%`,
                  top: `${t}%`,
                  width: s,
                  height: s,
                  animationDelay: `${-i * 0.7}s`,
                }}
              >
                <Sparkle deep={deep} />
              </span>
            ))}
          </div>
        </div>

        {/* Big yarn ball + thread */}
        <div
          data-depth="1"
          className="pointer-events-auto absolute right-[7%] top-[12%] aspect-square w-[clamp(140px,21vw,360px)] max-[700px]:-right-[9%] max-[700px]:top-[9%] max-[700px]:w-[150px]"
        >
          <div data-pop className="size-full">
            <div data-float className="relative size-full">
              <Thread />
              <button
                type="button"
                aria-label="Bat the yarn ball"
                data-cursor="play"
                data-cursor-label="Bat!"
                onClick={bat}
                className="block size-full rounded-full"
              >
                <YarnBall />
              </button>
            </div>
          </div>
        </div>

        {/* Small yarn ball */}
        <div
          data-depth="1.6"
          className="pointer-events-auto absolute bottom-[11%] left-[46%] aspect-square w-[clamp(48px,5.6vw,96px)] max-[700px]:bottom-[5%] max-[700px]:left-[6%] max-[700px]:w-12"
        >
          <div data-pop className="size-full">
            <div data-float className="size-full">
              <button
                type="button"
                aria-label="Bat the small yarn ball"
                data-cursor="play"
                data-cursor-label="Bat!"
                onClick={bat}
                className="block size-full rounded-full"
              >
                <SmallYarn />
              </button>
            </div>
          </div>
        </div>

        {/* Cat on its cushion */}
        <div
          data-depth="0.45"
          className="pointer-events-auto absolute bottom-[6%] right-[3.5%] w-[clamp(200px,25vw,420px)] max-[700px]:-right-[3%] max-[700px]:bottom-[2%] max-[700px]:w-[210px]"
        >
          <div data-pop className="relative flex flex-col items-center">
            {/* Night: zzz */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[62%] top-[-2%] flex items-end gap-[3px] opacity-0 transition-opacity duration-1000 dark:opacity-100"
            >
              {[18, 24, 30].map((size, i) => (
                <span
                  key={size}
                  className="inline-block animate-zzz font-display italic leading-none text-primary-deep"
                  style={{ fontSize: size, animationDelay: `${i * 0.8}s` }}
                >
                  z
                </span>
              ))}
            </div>
            {/* Petting hearts - keyed so each pet replays the animation */}
            {pets > 0 && (
              <div
                key={pets}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[-4%] text-primary"
              >
                <span className="absolute -left-[34px] block size-5 animate-heart opacity-0">
                  <Heart />
                </span>
                <span className="absolute left-[14px] block size-4 animate-heart opacity-0 [animation-delay:150ms]">
                  <Heart />
                </span>
                <span className="absolute -left-[8px] block size-[13px] animate-heart opacity-0 [animation-delay:300ms]">
                  <Heart />
                </span>
              </div>
            )}
            <button
              ref={catBtn}
              type="button"
              aria-label="Pet the cat"
              data-cursor="play"
              data-cursor-label="Pet"
              onClick={pet}
              className="block w-[52%] rounded-[28px]"
            >
              <Cat pupilsRef={pupils} />
            </button>
            <Cushion />
          </div>
        </div>
      </div>

      {/* ---------- Nav ---------- */}
      <header
        data-reveal
        data-fade="early"
        className="relative z-10 flex items-center justify-between gap-4 px-[clamp(16px,4.4vw,64px)] pt-[22px]"
      >
        <a
          href="/"
          data-cursor="link"
          className="inline-flex min-h-11 items-center gap-2.5"
          aria-label="Fluffinton home"
        >
          <LogoMark size={40} />
          <span className="font-display font-wonk text-[27px] font-[480] italic tracking-[-0.02em]">
            Fluffinton
          </span>
        </a>
        <nav
          aria-label="Primary"
          className="flex items-center gap-[clamp(14px,2.6vw,40px)] max-[900px]:hidden"
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              data-cursor="link"
              className="relative inline-flex min-h-11 items-center px-0.5 text-[15px] font-medium after:absolute after:inset-x-0.5 after:bottom-2.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-fluff hover:after:origin-left hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            href="#visit"
            data-cursor="magnet"
            data-magnetic
            className="btn-primary h-11 px-5 text-sm max-[900px]:hidden"
          >
            Book a stay
          </a>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="hidden size-11 place-items-center rounded-full border-[1.5px] border-line-strong bg-surface max-[900px]:grid"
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
            >
              <path d="M4 9h16M4 15h16" />
            </svg>
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Menu"
          className="absolute inset-x-[clamp(16px,4.4vw,64px)] top-[84px] z-40 flex flex-col gap-1 rounded-[28px] border border-line bg-surface p-4 shadow-[var(--shadow-soft)] min-[901px]:hidden"
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[52px] items-center px-3 font-display font-soft text-[30px]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#visit"
            onClick={() => setMenuOpen(false)}
            className="btn-primary mt-2 h-11 text-sm"
          >
            Book a stay
          </a>
        </nav>
      )}

      {/* ---------- Headline block ---------- */}
      <div
        data-hero-content
        className="pointer-events-none relative z-[2] flex flex-1 flex-col justify-center px-[clamp(16px,4.4vw,64px)] py-[clamp(24px,5vh,56px)] [&_a]:pointer-events-auto [&_h1]:pointer-events-auto [&_p]:pointer-events-auto"
      >
        <div className="relative">
          <p
            data-reveal
            data-fade="early"
            className="mb-[clamp(16px,2.6vh,28px)] flex w-fit items-center gap-3 text-label font-semibold uppercase text-muted"
          >
            <span>Cat boarding</span>
            <svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true">
              <path
                data-draw
                pathLength={1}
                d="M1 6Q5.5 1 10 6T19 6T28 6T37 6"
                fill="none"
                strokeWidth="1.8"
                strokeLinecap="round"
                style={{ stroke: "var(--primary-deep)", strokeDasharray: 1 }}
              />
            </svg>
          </p>

          {/* Headline, paragraph, buttons: one stack at every width. (On desktop the paragraph used to sit
              beside "Getaway", and below ~1680px it ran into "The Purrfect".) */}
          <div className="relative">
            <h1
              ref={title}
              id="hero-title"
              data-reveal
              data-cursor="text"
              aria-label="The Purrfect Getaway"
              className="w-fit max-w-full font-display font-soft text-hero"
            >
              <MaskLine>
                <SplitWord text="The" /> <SplitWord text="Purrfect" italic />
              </MaskLine>
              <MaskLine className="pl-[calc(0.08em_+_1.1em)]">
                <SplitWord text="Getaway" />
              </MaskLine>
            </h1>

            <p
              data-reveal
              data-fade="late"
              className="mt-[clamp(20px,3.4vh,36px)] max-w-[380px] text-[17px] leading-[1.55] text-muted"
            >
              Sun-warmed suites, slow mornings and a care team that learns every
              whisker. They check in. You finally switch off.
            </p>
          </div>
          <div data-reveal data-fade="late" className="mt-[22px] flex flex-wrap gap-3">
            <a
              href="#visit"
              data-cursor="magnet"
              data-magnetic
              className="btn-primary group h-[52px] pl-6 pr-2"
            >
              Book a stay
              <span className="grid size-9 place-items-center rounded-full bg-on-primary text-primary transition-[transform,background-color,color] duration-500 ease-pounce group-hover:-rotate-45 group-hover:bg-primary group-hover:text-on-primary">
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
            </a>
            <a
              href="#suites"
              data-cursor="magnet"
              data-magnetic
              className="btn-ghost h-[52px] px-6"
            >
              Tour the suites
            </a>
          </div>
        </div>
      </div>

      {/* ---------- Bottom bar ---------- */}
      <div
        data-reveal
        data-fade="late"
        className="pointer-events-none relative z-[3] flex items-end justify-between gap-4 px-[clamp(16px,4.4vw,64px)] pb-5 [&>*]:pointer-events-auto"
      >
        <a
          href="#suites"
          data-cursor="link"
          className="inline-flex min-h-11 items-center gap-3 text-[13px] font-medium tracking-[0.04em] text-muted"
        >
          <span
            aria-hidden="true"
            className="relative h-[34px] w-[22px] rounded-full border-[1.5px] border-line-strong"
          >
            <span className="absolute left-1/2 top-[7px] -ml-0.5 h-[7px] w-1 animate-cue rounded-sm bg-primary-deep" />
          </span>
          Scroll to explore
        </a>
        <p className="mb-2.5 font-display font-wonk text-[15px] italic text-muted max-[700px]:hidden">
          <span className="dark:hidden">Fig. 01 - The afternoon nap</span>
          <span className="hidden dark:inline">Fig. 02 - Lights out</span>
        </p>
      </div>
    </section>
  );
}
