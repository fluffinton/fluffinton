# Fluffinton

Luxury cat boarding — a fluid, physics-y, Awwwards-style site built with Next.js (App Router), Tailwind CSS v4, GSAP and Lenis.

- **Design canvas:** https://claude.ai/artifact/PaCSK2fFJoT7icShVnTZtg
- **Design system:** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- **History:** [CHANGELOG.md](CHANGELOG.md)

## Run it

Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run typecheck` runs TypeScript; `npm run build` makes a production build.

## Structure

```
app/
  globals.css          Tailwind v4 tokens: palette, Day/Night semantics, type, eases, atmosphere, cursor
  layout.tsx           Fonts (next/font), no-flash theme script, Lenis provider
  icon.svg             Favicon — the small-size logo mark
  page.tsx             Cursor + Grain + Hero + sections (with paw-print trails) + Footer
components/
  SmoothScroll.tsx     ReactLenis root on the GSAP ticker, synced with ScrollTrigger, smooth anchors
  Cursor.tsx           Magnetic cursor — opt in with data-cursor / data-magnetic
  Logo.tsx             LogoMark (Persian head on a Sky badge, odd eyes) + horizontal lockup
  ThemeToggle.tsx      Day/Night switch with circular View Transition
  DateRangePicker.tsx  Check-in / check-out fields + themed range calendar (Visit form)
  Hero.tsx             Intro timeline, parallax, headline swell, yarn + cat, window light
  HeroArt.tsx          Inline SVG art (yarn, odd-eyed Persian, cushion, window light)
  atmosphere/          Grain, DotField, Clouds, PawTrail
  art/                 SuiteArt, Portraits
  sections/            SectionHeading, Suites, Rituals, CareTeam, Visit, Footer
lib/
  gsap.ts              Plugins (CustomEase, ScrollTrigger, Draggable, Inertia) + the ease set
  useReducedMotion.ts
```

## Conventions

- Components use **semantic** colour utilities only (`bg-canvas`, `text-ink`, `bg-primary`, …). Hex values live in `globals.css`.
- Import GSAP from `@/lib/gsap`, never from `gsap` directly, so the custom eases are always registered.
- Every animation sits behind `gsap.matchMedia()` with a reduced-motion branch.
- Cursor behaviour is declarative: `data-cursor="link|magnet|text|play"`, `data-magnetic`, `data-cursor-label`.
- Log every phase in `CHANGELOG.md`.
