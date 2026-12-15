# Changelog

All notable changes to Fluffinton. One entry per phase/iteration.

## 1.11.2 — 2026-12-11 · Our cat's own purr

### Changed
- **Purr:** the Afternoon and Evening moments in "A day at Fluffinton" now play a 5-second recording of our own cat (`public/sounds/purr.mp3`, cut from 0:02 to 0:07 of the original) in place of the synthesised purr. Each pass fades into the next over 0.8 s, so the loop has no seam. - **Meows:** petting the cat (hero, footer) and the Morning and Midday moments play a recording of our own cat (`public/sounds/meow.mp3`, 0.8 s) in place of the synthesised mew. A new pet cuts off a meow still playing.

### Added
- **Sleepy meow:** when the cat is asleep he gives a sleepy meow (`public/sounds/meow-sleepy.mp3`, 1.95 s): when petted in night mode (hero and footer), and now and then under the purr in Afternoon and Evening.
- The recordings had 0.13 to 0.14 s of room noise trimmed from the start (and the meow's quiet tail), are mixed to mono and fade in and out over a few milliseconds. The bowl, bell, chirp and lullaby stay synthesised.

## 1.11.1 — 2026-11-10 · A cat hotel for every cat

### Changed
- **No luxury framing:** Fluffinton is an everyday cat hotel that every cat can enjoy, not a luxury one. The suite "The Penthouse Perch" is now "The Lookout" (`LookoutArt`, slug `lookout`), in the Suites rail and the Visit form's suite list. The design system's brand line no longer says "sophisticated".

## 1.11.0 — 2026-11-02 · New logo: Casper

### Changed
- **Logo:** the Sky badge Persian is replaced by Casper, the odd-eyed white kitten (hazel eye on the viewer's left, sky blue on the right), drawn in bold cocoa outlines. Sources of truth live in `brand/`: `logo.svg`, `logo.png` and `logo.md` (the brand guide). Colours, type and copy are unchanged; the new palette is a separate step.
- **`components/Logo.tsx`:** `Logo` (`size` = height, `variant` plain / badge / auto, optional `title`) and `LogoLockup` (logo + Fraunces wordmark) replace `LogoMark`. On dark backgrounds the face sits in a Cream circle, as the brand guide asks: always in the footer, and in the header at night.
- **Inline once:** `components/LogoSprite.tsx` (in `app/layout.tsx`) defines the 135 KB artwork once per page; each logo draws it with `<use>`, so it stays out of the client bundle.
- **Header:** the logo is 40 px tall as before; it is wider (1.14 : 1), so the wordmark sits 6 px further right in Day.
- **Footer:** the full stop no longer rotates on entry or hover (the guide says never rotate the logo); it still pops in.
- **Icons:** `app/icon.svg` is the full logo; new `app/favicon.ico` (32 px) and `app/apple-icon.png` (180 px on Cream). The small simplified mark is gone.

### Added
- **`scripts/brand-assets.mjs`:** rebuilds `components/logo-art.ts`, `app/icon.svg`, `app/favicon.ico` and `app/apple-icon.png` from `brand/`. Run `node scripts/brand-assets.mjs` after the logo changes.

## 1.10.1 — 2026-11-02 · Formatting and linting

### Added
- **Prettier:** `.prettierrc.json` sets no semicolons, single quotes, 120-character lines and trailing commas, and sorts Tailwind classes with `prettier-plugin-tailwindcss`. Markdown is not formatted. The whole codebase was formatted once.
- **ESLint:** `eslint.config.mjs` uses `eslint-config-next` (Core Web Vitals and TypeScript), with `eslint-config-prettier` so the two don't conflict. Next 16 no longer has `next lint`.
- **Scripts:** `npm run lint`, `lint:fix`, `format` and `format:check`.
- **VS Code:** the workspace formats with Prettier on save and runs ESLint fixes. The Prettier, ESLint and Tailwind extensions are recommended.

### Fixed
- **Hero:** the logo link uses `next/link`.
- **Daily rituals:** the current moment is copied into a ref inside an effect, not during render.
- **Lint exceptions:** GSAP `contextSafe` handlers and the two read-after-hydration effects (theme, sound setting) are flagged by React Compiler rules but are correct. Each has an inline `eslint-disable` comment with the reason.

## 1.10.0 — 2026-10-14 · Peeking footer

### Changed
- **Footer:** rebuilt as a scene and a glass panel. The scene is the line "A lap for every cat." in giant italic Fraunces, which replaces the "Fluffinton" wordmark. The logo badge is still the full stop, and the letters still swell toward the cursor. As you scroll in, a frosted panel rises with the logo, links, address, hours, email and phones. The copyright and signature sit along its bottom edge.
- **Signature:** "Hesh" and "Su" are now links. They point to placeholder URLs until the real portfolios are ready (`MAKERS` in `Footer.tsx`).

### Added
- **Peeking cat:** the house Persian rises behind the panel, so its body shows soft through the glass. It peeks over the edge and hooks its front paws on. Then it flicks its ears, looks left and right and says "mrrp?". At night it dozes with its eyes closed and Zs float up. Its eyes follow the pointer, and the ear twitches now and then. With reduced motion it sits still, fully up.
- **Meows:** petting the hero cat, or booping the footer cat's nose, plays a meow (`meow()` in `lib/catSounds.ts`, the same voice as the Rituals morning mew). A boop also makes the cat squint happily and gives a heart.

## 1.9.0 — 2026-10-14 · Responsive audit

Audited every section in Chrome at 320×568, 360×800, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900, 1920×1080 and 2560×1080. Checked for horizontal scroll, off-screen elements, overlapping or clipped text, and touch targets. Also checked the open mobile menu, the open date picker, and the sent form with a very long cat name.

### Fixed
- **Contact card:** one column until the card is 26rem wide (phones, and the narrow card at 1024px). It was splitting the address into a squeezed column. The email row was also forcing a hidden second column on phones.
- **Footer wordmark:** it now scales all the way down. At 320px the badge was cut off at the edge.
- **Date picker header:** "Check-in → Check-out" wraps as whole words on small phones. It was breaking inside words ("CHECK- / IN").
- **Map:** the card uses the 20px media radius, which no longer cuts off Google's "Terms" link. Maps under 480px wide drop the "Keyboard shortcuts" link so the attribution fits.
- **Care team values:** three columns from 1024px, stacked below. They were cramped at 768px.
- **Touch targets:** the Daily rituals sound switch is 44px tall (was 36). The phone and email links have about 41px of tap height (was 29).
- **Suites rail:** tabbing onto a card that's off screen slides the rail to it. The section uses `overflow: clip`, so focus can't scroll it sideways.

### Checked, not changed
- The suite cards past the screen edge belong to the drag/swipe rail, and the Previous/Next buttons work.
- The "Not sure yet – help us choose" suite option is truncated by the browser's own dropdown on 320px phones. The full text shows when it opens.

## 1.8.2 — 2026-10-14 · Hero text no longer overlaps

### Fixed
- **The hero paragraph ran into "The Purrfect"** on screens narrower than about 1680px (42px of overlap at 1100px).
  - On desktop, the paragraph and buttons sat beside "Getaway" and were taller than that line.
  - Now the hero is one stack at every width, as on tablets: headline ("Getaway" with the small indent), then the paragraph, then the buttons.
  - Checked at 1100, 1280×720 and 1920px, with the intro animation running.
- **The hero blob had no rounded corners with reduced motion on.** It now rests on its first organic shape instead of showing as a hard square.

## 1.8.1 — 2026-10-14 · Cat sounds on by default

### Changed
- The Daily rituals sound switch now starts on.
  - Browsers only allow sound after a visitor's first click or key press, so the sounds begin then (if Daily rituals is on screen). Scrolling alone won't start them.
  - If that first press is on the switch itself, it turns sound off without playing anything first.
  - Turning it off is remembered for the visit.

## 1.8.0 - 2026-10-14 · A real map on Visit

### Added
- **A Google map replaces the map placeholder** (`components/VisitMap.tsx`).
  - It's styled in house colours: mist land, sky water, quiet labels, and no business or transit pins. It follows the Day/Night switch.
  - The Sky paw pin drops in at BLEHMA, by 2nd Lane, just off Granburg Place, Maharagama.
  - A "Get directions" pill opens Google Maps directions to 25/32G Gramburg Place.
- The map loads only when the card comes near the screen. Scrolling over it keeps scrolling the page; ctrl/⌘ + scroll zooms.
- If there's no key, or Google refuses it, the illustrated placeholder stays and directions still work.

### Setup
- Key: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`. Use `.env.local` locally (git-ignored) and the same variable in Netlify. `.env.example` documents it.
- `@types/google.maps` added as a dev dependency.

### Verified
- `tsc --noEmit` passes.
- Checked in Chrome: the map draws in Day and Night, the pin lands on BLEHMA, the directions link is correct, and there are no console errors.

## 1.7.2 - 2026-10-13 · A quieter click

### Changed
- **The paw only pounces on toys:** the yarn balls, the hero cat and the Suites drag strip (`data-cursor="play"`).
- **Every other click is subtle:** one faint ring of laser light spreads from the dot and fades in 0.55s, and the halo flickers.

## 1.7.1 - 2026-10-13 · Real contact details

### Changed
- The Visit card now shows the real phone numbers (070 145 4255, 071 995 6936) and email (cfluffinton@gmail.com), replacing the placeholders.
  - Each one is a link: tap to call or to write an email.
  - Write takes the full row, so the email fits on one line. Numbers never wrap.
- Address and hours are still placeholders.

## 1.7.0 - 2026-10-13 · Cat sounds in Daily rituals

### Added
- **Quiet cat sounds for each moment of the day**, behind a "Sound off / Sound on" switch in the window's top-right corner. Off by default, because browsers block sound until a click.
  - Morning: a sleepy mew and a bowl clink, now and then.
  - Midday: the yarn ball's little bell and a playful chirp.
  - Afternoon: a slow purr.
  - Evening: a softer purr under a music-box lullaby.
- Everything is synthesised with Web Audio (`lib/catSounds.ts`), so there are no audio files and no licences.
- Volume is kept low (20%). Sounds crossfade between moments, and fade out and pause when the section leaves the screen or the tab is hidden.
- The switch is remembered for the visit (sessionStorage). If it was left on, sound resumes after the next click or key press.

### Verified
- `tsc --noEmit` and `next build` pass.
- In Chrome, the switch turns the audio on, all four moments play through without errors, and the audio pauses when you scroll back to the hero.

## 1.6.1 - 2026-10-13 · The laser dot keeps up with the hand

### Fixed
- **Cursor latency.** The dot was a page element, so it could only move when the page drew a frame.
  - Over the hero, the page drops to about 30 fps while the pointer moves (measured on an Intel Retina Mac). The main cost is the headline's weight swell, which re-lays-out and re-rasterises the 212px letters every frame.
  - At that rate the dot trailed the hand by 2–4 frames. The old cursor hid this behind its 0.12s smoothing.
- **The dot is now the native cursor image.** It's a PNG drawn once at 1× and 2× and set with `image-set()`, so the OS moves it with the pointer whatever the page is doing. The halo, speckle and streak still follow on the page.

### Changed
- On links, buttons and toys, the pulse moved from the dot to the halo, which now breathes from 1.45× to 1.8×.
- On press, the halo flares instead of the dot popping.

### Not changed
- The headline swell is still the main per-frame cost on the hero, so on slower machines the glow can trail the dot slightly there.

### Verified
- Frame rate while moving over the hero, in headless Chrome with GPU on:

  | Case | fps |
  |---|---|
  | Everything on | 24–33 |
  | Headline swell off | 46–50 |
  | Swell and cursor off | 58–60 |

  Dot field, grain and blob made no measurable difference.
- The computed `cursor` on the body, links and buttons is the dot image, and no DOM dot is left.
- No console errors. `tsc --noEmit` and `next build` pass.

## 1.6.0 - 2026-10-13 · Laser-pointer cursor

### Changed
- **The cursor is now a laser dot a cat would chase.** It replaces the ink dot and trailing ring.
  - A 10px dot, white-hot in the middle and Laser Red at the edge, with a soft halo. It sits exactly on the pointer with no lag.
  - Fast moves leave a red streak that fades in 0.12s.
  - Laser speckle shimmers around the dot (~14×/s).
- **Cursor states, in laser terms:**
  - Links and magnetic buttons: the halo swells and the dot pulses.
  - The headline: the light spreads wide and faint.
  - "Bat!" / "Pet" / "Drag": the dot pulses and a Sky tag appears beside it, ringed in the page colour so it reads on the Sky yarn ball.
  - Magnetic buttons still pull toward the pointer and spring back.
- The old `text` lens (white disc + `difference`) is gone.

### Added
- **The pounce.** Every press brings the white Persian's paw down on the dot: it lands hard, squashes, settles and lifts away. Like a real laser, the dot stays on top of the paw.
- **Hunt mode.** While the dot moves near the hero cat, its slit pupils open wide and round. They narrow again when the dot goes still for 1.4s or moves away. At night the cat stays asleep.
- New colour **Laser Red `#FF2D46`** (`--color-laser-red`), cursor only. It leans crimson rather than orange, so the page stays cool. It's the one colour that shows on every surface in the palette, Sky fills included.

### Docs
- DESIGN_SYSTEM v1.6: Laser Red added to the colours and pairing rules; the Cursor section rewritten (dot, streak, speckle, pounce, hunt mode and the states table).

### Verified
- `tsc --noEmit` and `next build` pass.
- Driven in headless Chrome at 1440×900 in Day and Night. Checked: dot at rest, the fast-flick streak, the headline, "Bat!" on the yarn ball, the Book a stay button, the paw mid-landing, the dark footer. Pupils dilate (rx 3.2 → 5.6) near the cat and return to 3.2 after the dot stays still. No console errors.

## 1.5.1 - 2026-10-13 · Care team trail hands off to Visit

### Changed
- **The Care team paw trail now ends further right.** Its bottom row starts nearer the right gutter corner, and its last print lands at ~620px (43%, was ~560px / 39%). That puts it directly above the first print of the Visit trail, so the walk reads as continuous across the two sections. Canvas board + `CareTeam.tsx`.

## 1.5.0 - 2026-10-13 · Themed date picker

### Added
- **A Fluffinton calendar for booking dates.** It replaces the browser's native date inputs in the Visit form. Check-in and check-out are two input-style fields (calendar icon + "Fri 16 Oct") that open one range calendar:
  - Two months side by side (one on narrow screens), with weeks starting on Monday.
  - Check-in and check-out are Sky circles, and a Sky Soft band fills the nights between them. While you choose check-out, a lighter band follows the cursor.
  - Today has a small Sky Deep paw under the date. Past dates can't be picked.
  - A mono step line (Check-in → Check-out), a live summary ("3 nights · Fri 16 Oct → Mon 19 Oct"), and Clear / Done.
  - Keyboard: arrows, Home/End, PgUp/PgDn, Esc. Clicking outside or tabbing away closes it.
  - Motion: opens with a fade + drop (fluff), months slide (silk), picked dates pop (pounce). All of it is off under reduced motion.
- Code: `components/DateRangePicker.tsx`, used by `Visit.tsx`. New `--shadow-pop` token (Day/Night) for floating panels.
- Canvas: the Visit board's form now opens the calendar. A new board, **05b Date picker**, shows it open in Day (two months) and Night (one month), both interactive, with a key of the day states and the motion/keyboard spec.

### Changed
- The Visit section now clips only horizontally (`overflow-x-clip`), so the open calendar can hang below the section instead of being cut off. Clouds and paw trails still clip inside their own layers.

### Docs
- DESIGN_SYSTEM v1.5: added the Date picker to UI elements, plus the `--shadow-pop` token and the floating-panel radius. README: added the component; fixed a stale "yarn thread" mention.

### Verified
- `tsc --noEmit` and `next build` pass. Checked in a browser at 800px (one month, Night) and 1440px (two months, Day): picking 16 → 19 Oct shows the band and "3 nights"; arrows, PageDown and Esc work; Esc returns focus to the field; no console errors.

## 1.4.3 - 2026-10-13 · Suites walks right to left

### Changed
- **Suites paw trail reversed.** It now starts top-right, where the hero trail ends at the cushion, and walks right → left across the top margin. It then comes back left → right along the bottom margin, below the progress line, and hands off to Daily rituals, which starts top-right. The trails now link up from section to section: hero → Suites → Daily rituals → Care team → Visit. Canvas board + `Suites.tsx`.

## 1.4.2 - 2026-10-13 · Calmer paw trails

### Changed
- **Prints further apart, less noise.** Stride 120px (was 78), so there are about a third fewer prints on every trail: Suites 24 → 15, Daily rituals 10 → 6, Care team 33 → 21, Visit 37 → 24, hero 8 → 6. Routes are unchanged apart from the two fixes below.
- **Canvas pace:** one print every 0.75s (was 0.6s), the same as the hero, so the wider steps still read as an unhurried walk. Loops are now 12–24s.
- **Site pace:** the scroll reveal is unchanged, so with fewer prints each one now arrives roughly every 100px of scroll (was 65px).
- **Suites:** the return trail walks along the bottom margin *below* the progress line (it used to run between the cards and the line).
- **Visit:** the trail now starts top-left, where the Care team trail ends. It walks left → right across the top margin, down the **right** gutter (was the left), then back right → left across the gap above the footer.

### Docs
- DESIGN_SYSTEM: paw-trail row updated (stride, pace, trails should pick up near where the last one ended); fixed the stale `--paw` token note (it has been Sky 300 / Sky 800 since 1.4.1).

### Verified
- `tsc --noEmit` and `next build` pass.

## 1.4.1 - 2026-10-13 · Bolder, slower paw prints

### Changed
- **More visible:** prints are 30px (was 24) and Sky 300 `#8FCFFA` by day (was a faint mist grey), deep sky `#17507C` at night (was near-invisible navy). Hero trail scaled to match.
- **Slower on scroll (site):** each section's trail now spreads from "section entering" (top at 85% of the viewport) to "mostly passed" (bottom at 30%), with long overlapping fades (`stagger 0.4`, `duration 1`, `silk`) and `scrub: 1.4`, so prints pad in roughly one per 65px of scroll and lag gently behind the scroll instead of bursting in.
- **Slower walk (canvas + hero):** one print every 0.6s (was 0.32s) with ~1.5s fade-ins; section loops 12–28s. Hero trail: 0.75s between prints, longer hold.

## 1.4.0 - 2026-10-13 · Logo + the real team

### Added
- **Logo.** The mark is the odd-eyed white Persian's head on a Sky badge - gold for the cat's right eye, blue for its left - drawn from the same lines as the hero cat. Lockups: horizontal (header), stacked (social/signage), mark only (favicon). Below 32px it simplifies (no outline/pupils, bigger eyes, Sky Deep blue eye).
  - Canvas: new board **05 Logo** (lockups Day/Night, the mark + colour specs, sizes 96→16 with a favicon tab, stacked lockup, four usage rules).
  - Code: `components/Logo.tsx` (`LogoMark`, `Logo`), `app/icon.svg` favicon (Next serves `/icon.svg`).
- **Header:** 40px badge + 27px wordmark replaces the old square cat-head mark (canvas hero + `Hero.tsx`).
- **Footer:** the badge is the giant wordmark's full stop - "Fluffinton●"; it pops in after the letters and tips its head on footer hover. Wordmark size trimmed to `clamp(80px, 16.5vw, 280px)` to fit (canvas Visit board + `Footer.tsx`).

### Changed
- **Care team is now the two founders:**
  - **Heshan** - Co-founder · Chief Treat Officer. Slow-blink: fluent · Staring contests won: 0 · Treat stash: classified.
  - **Saumya** - Co-founder · Head of Cuddles & Calm. Laps claimed: all of them · Lullaby success rate: 100% · Drama detector: on.
  - Two wide cards (portrait + role, name, quirky bio, fun-fact chips that pop in); bios always visible; new illustrated placeholder portraits (`PortraitHeshan` with the treat jar, `PortraitSaumya` with the Persian on her shoulder). Lede: "Fluffinton is two cat people, not a call centre."

### Removed
- The three generic carer cards and their portraits; the old `Logo` in `HeroArt.tsx`.

### Verified
- `tsc --noEmit` and `next build` pass; `/icon.svg` serves (200) and is linked as the favicon; the render shows both founders, six fact chips and the footer badge; no `[Carer name]` placeholders remain.

## 1.3.0 - 2026-10-13 · Paw prints replace the yarn thread

### Changed
- **The line motif is now the cat's paw prints.** The yarn thread through the sections (and the 1.2.1 Daily rituals strand) is gone; each section has a paw-print trail instead, continuing the hero's trail so the cat seems to walk through the whole hotel.
- **Routes stay in empty space and never cross text:** Suites - top margin, then back along the gap under the card rail · Daily rituals - top margin, behind the window, out underneath · Care team - top margin, down the right gutter, back along the bottom · Visit - top margin, down the left gutter, across the gap above the footer. This also fixes the Care team and Visit headings the thread used to cross.
- **Canvas:** prints walk in one by one, fade and repeat (12–17s loops); each print is a 24×26 CSS paw. **Code:** prints appear one after another as each section scrolls by (ScrollTrigger scrub, pounce) and un-walk on the way back up; desktop only; static with reduced motion.

### Added
- `components/atmosphere/PawTrail.tsx` - lays prints out along an edge-anchored route (stride 78px, alternating left/right, toes facing the direction of travel).
- `--paw-alt` token (mist-400 by day) for trails on Mist bands; Rituals and Visit use it.

### Removed
- `components/atmosphere/YarnThread.tsx` and the Rituals-only strand. The short thread on the hero's big yarn ball stays - it is part of the ball.

### Verified
- `tsc --noEmit` and `next build` pass; the production render contains 103 paw prints across the four sections and no yarn thread.

## 1.2.1 - 2026-10-13 · Thread goes behind in "A day at Fluffinton"

### Changed
- **Daily rituals:** the yarn thread no longer runs across the heading and the moment list. It now enters along the top, slips **behind the window panel** and comes out underneath (canvas board + code), the same way it passes behind the cards in Suites.
- **Code:** the Rituals section now sits above the page-long `YarnThread` (`z-[2]`, opaque Mist band), so the global thread passes behind the whole band; the section draws its own strand (`RITUAL_THREAD`) behind the panel, desktop only.

## 1.2.0 - 2026-10-13 · Phase 2: the rest of the home page + atmosphere

### Added - sections (canvas row "Phase 2" + code)
- **02 Suites** (`components/sections/Suites.tsx`) - draggable, flickable card rail (GSAP Draggable + Inertia, snaps card by card), prev/next magnetic buttons, counter, progress line; the rail bleeds off the right edge. Four illustrated suites (`components/art/SuiteArt.tsx`).
- **03 Daily rituals** (`components/sections/Rituals.tsx`) - "A day at Fluffinton": Morning · Midday · Afternoon · Evening. On desktop the section pins (~2.4 screens) and the scroll walks the day (ScrollTrigger); the list jumps to a moment (Lenis scroll). The window's sky, sun→moon arc, stars, the cat's eyes and props (bowl, yarn, zzz) ease between moments. Canvas version autoplays.
- **04 Care team** (`components/sections/CareTeam.tsx`) - three illustrated portrait cards (`components/art/Portraits.tsx`) with in-frame parallax and hover/focus bios; values row with pounce-in icons.
- **05 Visit** (`components/sections/Visit.tsx`) - booking request form (name, dates, suite) with a live stay summary; visit details and map placeholders. No backend yet: submitting says so honestly. `TODO(Phase 3)`.
- **Footer** (`components/sections/Footer.tsx`) - navy, giant italic wordmark whose letters rise in and swell toward the cursor; footer nav; back-to-top via Lenis.
- `components/sections/SectionHeading.tsx` - shared eyebrow + masked line reveal + aside.

### Added - atmosphere ("modern, premium texture")
- **Film grain** (`components/atmosphere/Grain.tsx`) - fixed site-wide SVG noise, GSAP flicker ~11 fps; static with reduced motion.
- **Dot field** (`components/atmosphere/DotField.tsx`) - canvas behind the hero; dots breathe in a wave, and near the cursor swell, turn Sky and part like fur. Pauses off-screen.
- **Clouds** (`components/atmosphere/Clouds.tsx`) - blurred sky-tinted shapes drifting behind each section (GSAP yoyo).
- **Yarn thread** (`components/atmosphere/YarnThread.tsx`) - one strand unspools down the page as you scroll (ScrollTrigger scrub), with beads of colour travelling along it; path rebuilt on resize.
- **Hero window light** (`WindowLight` in `components/HeroArt.tsx`) - four-pane light patch behind the cat plus a pool under the cushion: **pale Sky by day, navy moonlight at night**; dust motes drift in it and a paw-print trail walks to the cushion on a loop.

### Changed
- Hero "Book a stay" links now go to `#visit`; Lenis smooth-scrolls in-page anchors (`anchors: true`).
- New tokens: `--beam`, `--mote`, `--paw`, `--art-line`, `--footer`, `--on-footer` (Day/Night). `Cat` accepts `asleep` to override the theme.
- `lib/gsap.ts` registers Draggable + InertiaPlugin.

### Design iterations on the canvas this round
- Window light tried warm sunlight (yellow) → narrowed → removed the shaft reaching to the top → settled on **lighter blue** by day, navy at night. The Daily rituals window keeps a warm sun (`#FFE8A6`, illustration only).

### Verified
- `tsc --noEmit` and `next build` pass. Production render contains all sections (4 suite cards, 4 moments, 3 team cards, booking form, footer wordmark, 12 motes, 8 paw prints, grain, thread).
- Not yet checked by eye in a browser: drag feel, pin timing, motion polish.

## 1.1.0 - 2026-10-12 · Cool white palette + odd-eyed white Persian

### Changed
- **Palette: warmth removed.** The day page is now Cloud White `#FFFFFF`; the Cream ramp is replaced by a cool **Mist** ramp (`mist-50…400`). Mist `#F2F7FB` is used for bands and insets by day and becomes the ink at night (17.05:1). Cards stay white with a hairline border.
- **Contrast recomputed:** ink on white 16.12:1, muted 6.74:1, Sky Deep links 5.74:1 (5.33:1 on Mist).
- **Cat redrawn as an odd-eyed white Persian:** round flat face, cheek fluff, chest ruff, small buried ears, plumed tail, paws, sky collar. White coat with a fine Midnight outline (moonlit mist at night). **Right eye Persian Gold `#F2B33D`, left eye Sky.** Pupils still track the cursor; it still blinks, and it sleeps at night. Drawn about 13% larger.
- Parallax strength lowered to 0.4 (`PARALLAX` in `Hero.tsx`), matching the setting chosen on the hero prototype.
- Cushion is now pale Sky (`sky-100`) so the white cat sits on colour; the small yarn ball gains a firmer outline.
- Spec boards on the canvas now sit on Mist; all five boards updated (Colour board rewritten for v1.1).

### Added
- `--color-persian-gold` (illustration only) and cat tokens `--cat-fill`, `--cat-line`, `--eye-blue`, `--eye-gold`.

### Files
`app/globals.css`, `app/layout.tsx` (theme-color), `components/HeroArt.tsx` (Cat, SmallYarn), `components/Hero.tsx` (cat size), `DESIGN_SYSTEM.md`, canvas boards.

### Verified
- Node.js v24.21.0 LTS installed. `npm install` (0 vulnerabilities), `next build` and its TypeScript pass both succeed on Next 16.4.0 / React 19.3 / GSAP 3.15 / Lenis 1.3.26 / Tailwind 4.3.3.
- The production server renders the hero: all 18 headline characters, the Day/Night switch, cursor, cat and the theme boot script.
- Next adjusted `tsconfig.json` automatically (`jsx: react-jsx`, dev types include).
- Not yet checked by eye in a browser: motion, cursor and theme transitions.

## 1.0.0 - 2026-10-12 · Phase 1: design system, global setup, cursor and hero

### Added
- **Design canvas** - [Fluffinton - Phase 1](https://claude.ai/artifact/PaCSK2fFJoT7icShVnTZtg): interactive hero prototype plus boards 01 Colour, 02 Typography (live weight/softness sliders), 03 Motion (six playable eases), 04 UI elements (Day/Night panels, states, cursor states).
- `DESIGN_SYSTEM.md` - full spec: palette + semantic tokens with computed contrast, type scale, GSAP ease set, durations/staggers, component and cursor language.
- `app/globals.css` - Tailwind v4 tokens: raw palette (default colours cleared), semantic Day/Night tokens on `[data-theme]`, fluid type scale, `--ease-*`, keyframes, `font-soft`/`font-wonk` utilities, `.btn-primary`/`.btn-ghost`, cursor + night-cat styles, reduced-motion overrides.
- `app/layout.tsx` - Fraunces (SOFT/WONK/opsz axes), Instrument Sans, DM Mono via `next/font`; no-flash theme boot script; app wrapped in `SmoothScroll`.
- `components/SmoothScroll.tsx` - `ReactLenis` root driven by the GSAP ticker, synced to ScrollTrigger; smooth wheel off for reduced motion.
- `lib/gsap.ts` - plugin registration and the `fluff · silk · purr · pounce · drift · knead` eases; `DUR` and `STAGGER` tokens.
- `lib/useReducedMotion.ts` - hydration-safe reduced-motion hook.
- `components/Cursor.tsx` - dot + trailing ring, `data-cursor` modes (link / magnet / text / play), magnetic pull with knead release.
- `components/ThemeToggle.tsx` - Day/Night switch with circular View Transition reveal and crossfade fallback; persisted to `localStorage`.
- `components/Hero.tsx` + `components/HeroArt.tsx` - 100svh hero: masked per-character reveal of "The *Purrfect* Getaway", pointer parallax across six depth layers, headline weight swell around the cursor, batted yarn (knead), pettable cat whose eyes follow the cursor and who sleeps at night, drawn-on yarn thread, scroll-out parallax, mobile menu.
- `app/page.tsx` - Cursor + Hero + a Phase 2 placeholder band.

### Design notes
- Palette per brief: white, sky blue (primary) and cream, anchored by Midnight Ink. At night Cream becomes the ink (17.07:1 on Night).
- Sky is a fill colour only; white text on Sky (2.16:1) is banned.
- Fraunces' SOFT axis is the brand idea: rounded serifs read fluffy.

### Known gaps / not verified
- Not built or run yet: Node.js wasn't available on the authoring machine. Run `npm install && npm run dev` and `npm run typecheck`.
- Copy is placeholder brand voice; prices are `[PRICE]`; suite names on the UI board are illustrative.

### Next (Phase 2)
- Suites showcase: horizontal, Lenis-driven scroll with draggable cards (cursor "Drag"/"View").
- "A day at Fluffinton": pinned scroll timeline (morning → night) that reuses the Day/Night tokens.
- Care team: portrait cards with hover reveal and staggered bios.
- Booking teaser: magnetic CTA, stay-length picker with pounce micro-interactions.
- Page-transition system (purr wipe) and a preloader that hands off to the hero intro.
- Footer with a giant Fraunces wordmark that fluffs up under the cursor.
