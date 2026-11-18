# Fluffinton Design System - v1.8

Cat boarding for every cat. Playful, friendly, soft to the touch.
Live, interactive spec: [Fluffinton - Phase 1 canvas](https://claude.ai/artifact/PaCSK2fFJoT7icShVnTZtg) (boards 01–04 + hero prototype).
Code source of truth: `app/globals.css` (tokens) and `lib/gsap.ts` (motion).

**Vibe:** clean mornings, sky-blue afternoons - cool, airy, no warm tones, like the coat of a white Persian. Rounded serifs that literally read fluffy, a crisp sans that stays quiet, and motion that lands like a cat - soft, sure, never in a hurry. Night mode is the same hotel with the lights down: the cat falls asleep.

**Mascot:** Casper, our 4-month-old odd-eyed white kitten (a boy), drawn as `Fluffinton` (§8): his head is the logo itself, on a slim body on long fluffy legs, pink toe beans, one plume of a tail and a grey collar with a nose-pink bell. His **right** eye is hazel (the viewer's left), his left eye Fluffinton Sky - Casper's own eye blue.

Reference studied: catskills-showcase.pages.dev. Its condensed serif with italic emphasis words, expo-out entrances, gentle back-out overshoots, wiggles and rounded organic cards are reinterpreted here, not copied.

---

## 1. Colour

### Brand colours
| Name | Hex | Token | Use |
|---|---|---|---|
| Fur white | `#F8FAF5` | `fur` | The page, cards, the cat's coat - Casper's fur (was Cloud White `#FFFFFF`) |
| Mist | `#F2F7FB` | `mist-100` | Quiet bands and insets by day, **the ink by night** |
| Fluffinton Sky | `#91BBD7` | `sky-400` | **Primary.** Casper's eye blue (was `#5CB9F7`). Buttons, highlights, the yarn, the cat's blue eye. Fill only |
| Midnight Ink | `#0F2236` | `ink-900` | Type and line art by day |
| Night | `#0B1520` | `ink-950` | Page ground at night |
| Hazel | `#94775F` | `hazel` | **Illustration only** - the cat's right eye, Casper's hazel (was Persian Gold `#F2B33D`). Never UI |
| Laser Red | `#FF2D46` | `laser-red` | **Cursor only** - the laser dot. Leans crimson (no orange). It shows up on every surface in the palette, Sky fills included, and it's the colour a cat chases. Never UI |

### Ramps
- **Sky** 50 `#F4F8FB` · 100 `#E5EFF6` · 200 `#CCDFEC` · 300 `#A9CAE0` · **400 `#91BBD7`** · 500 `#5C95BB` · 600 `#497EA2` · **700 `#3C6784`** · 800 `#304F63` · 900 `#233948` *(v1.7: rebuilt around Casper's eye blue; each step keeps the old ramp's lightness)*
- **Mist** 50 `#F8FBFD` · **100 `#F2F7FB`** · 200 `#E6EEF5` · 300 `#D3DFEA` · 400 `#B7C7D6` *(replaced Cream in v1.1)*
- **Ink & Night** 300 `#9FB0C2` · 500 `#4E5D6E` · 600 `#2A3D52` · 700 `#1B2E40` · 800 `#142434` · **900 `#0F2236`** · 925 `#0F1C2A` · **950 `#0B1520`**

### Semantic tokens (what components read)
| Token | Day | Night | Use | Contrast (Day / Night) |
|---|---|---|---|---|
| `--canvas` | `#F8FAF5` | `#0B1520` | Page ground | - |
| `--canvas-alt` | `#F2F7FB` | `#0F1C2A` | Mist bands, insets | - |
| `--surface` | `#F8FAF5` | `#142434` | Cards (+ hairline border by day), menus, inputs | - |
| `--ink` | `#0F2236` | `#F2F7FB` | Primary text, line art | 15.34 / 17.05 AAA |
| `--muted` | `#4E5D6E` | `#9FB0C2` | Secondary text | 6.42 AA / 8.28 AAA |
| `--line` | ink 14% | mist 14% | Hairlines | - |
| `--line-strong` | ink 30% | mist 32% | Outlines, ghost buttons | - |
| `--primary` | `#91BBD7` | `#91BBD7` | Buttons, highlights | fill only / 9.01 on Night |
| `--on-primary` | `#0F2236` | `#0B1520` | Text on Sky | 7.90 / 9.01 AAA |
| `--primary-deep` | `#3C6784` | `#A9CAE0` | Links, focus ring, italic accents | 5.77 AA (5.62 on Mist) / 10.69 AAA |
| `--primary-soft` | `#E5EFF6` | `#22323D` | Tints, selected states, the cushion | ink on it 13.83 / 12.23 |

Illustration tokens: the mascot's `--fluff-fur`, `--fluff-fur-shadow`, `--fluff-line` (Cocoa), `--fluff-eye-hazel`, `--fluff-eye-sky`, `--fluff-nose`, `--fluff-mouth`, `--fluff-ear`, `--fluff-collar` (grey `#A6A9AD`) and `--fluff-heart` (mouth pink) are the same in both modes; `--fluff-note` (zzz and "prrr": hazel-dark by day, mist-400 at night). `--treat` (hazel: the treats in the founders' portraits), `--cushion` (sky-100 / ink-700), `--cushion-edge`, `--art-line` (outlines in suite art and portraits: Midnight by day, mist-400 at night).

Atmosphere tokens: `--beam` (window light: sky-100 by day, `#314B5D` at night), `--mote` (sky-400 / sky-300), `--paw` (sky-300 / sky-800). Footer: `--footer` (Midnight / `#070E16`), `--on-footer` (mist-100). Shadows: `--shadow-soft` (cards), `--shadow-pop` (floating panels, i.e. the date picker). The Daily rituals window sun is a warm `#FFE8A6` - illustration only, like Persian Gold.

Tailwind utilities: `bg-canvas`, `bg-canvas-alt`, `bg-surface`, `text-ink`, `text-muted`, `border-line`, `border-line-strong`, `bg-primary`, `text-on-primary`, `text-primary-deep`, `bg-primary-soft`. Raw ramps (`bg-sky-200`, `text-ink-500`, …) exist for illustration only - components use semantic tokens.

### Pairing rules
- ✅ Midnight on Sky (7.90:1) - the only text colour a Sky fill carries.
- ❌ White or Fur white on Sky (2.04:1 / 1.94:1) - fails at every size.
- ✅ Sky Deep for links on Fur white (5.77:1; 5.62:1 on Mist); Sky 300 at night (10.69:1).
- ❌ Sky as text on Fur white (1.94:1) - decorative use only (yarn, sparkles, tints).
- ❌ No warm neutrals (cream, beige, sand). Hazel appears only in the cat's eye, Laser Red only in the cursor.
- ✅ Laser Red as a graphic on Fur white (3.50:1), Mist (3.41:1) and Night (5.00:1) - clears the 3:1 bar for non-text graphics. Never text.

All ratios are WCAG 2.x relative-luminance values, computed, not estimated.

---

## 2. Typography

| Role | Family | Why |
|---|---|---|
| Display | **Fraunces** (variable: wght 100–900, opsz 9–144, SOFT 0–100, WONK 0–1) | The SOFT axis rounds every serif: the brand reads fluffy. Always `SOFT 100`; `WONK 1` for italics only. opsz is automatic (high contrast when huge). |
| UI / body | **Instrument Sans** (variable 400–700) | Slightly condensed, very legible, quiet beside the serif. |
| Meta | **DM Mono** (400, 500) | Indices, eyebrows, prices, timestamps, code. Small sizes only. |

Utilities: `font-display`, `font-sans`, `font-mono`, plus `font-soft` / `font-wonk` (Fraunces axis presets).

### Scale (fluid `clamp()`, samples at 1440px)
| Token | Size | Weight | Line height | Tracking |
|---|---|---|---|---|
| `text-hero` | clamp(56px, 12vw, 212px) | Fraunces 340 | 0.90 | −0.035em |
| `text-display` | clamp(48px, 7.5vw, 128px) | Fraunces 350 | 0.95 | −0.03em |
| `text-h1` | clamp(40px, 5vw, 80px) | Fraunces 380 | 1.00 | −0.025em |
| `text-h2` | clamp(32px, 3.6vw, 56px) | Fraunces 400 | 1.05 | −0.02em |
| `text-h3` | clamp(24px, 2.2vw, 32px) | Fraunces 450 | 1.15 | −0.01em |
| `text-lead` | clamp(18px, 1.5vw, 22px) | Instrument Sans 450 | 1.50 | −0.005em |
| `text-body` | 17px | Instrument Sans 400 | 1.60 | 0 |
| `text-small` | 14px | Instrument Sans 500 | 1.50 | +0.005em |
| `text-label` | 13px, uppercase | Instrument Sans 600 | 1.00 | +0.18em |
| `text-mono` | 13px | DM Mono 400 | 1.40 | +0.02em |

Emphasis pattern (from the reference): one italic word per headline, in `text-primary-deep` - *Purrfect*, *sky-blue*, *Soft*.

---

## 3. Motion

Registered once in `lib/gsap.ts`; mirrored as `--ease-*` in CSS (Tailwind `ease-fluff`, `ease-silk`, …).

| Name | GSAP | CSS | Duration | Use |
|---|---|---|---|---|
| **fluff** | `CustomEase.create("fluff", "M0,0 C0.16,1 0.3,1 1,1")` | `cubic-bezier(.16,1,.3,1)` | 1.2s | Signature out: reveals, entrances, headline chars |
| **silk** | `CustomEase.create("silk", "M0,0 C0.25,1 0.5,1 1,1")` | `cubic-bezier(.25,1,.5,1)` | 0.45s | Hovers, cursor morphs, underline draws |
| **purr** | `CustomEase.create("purr", "M0,0 C0.65,0 0.35,1 1,1")` | `cubic-bezier(.65,0,.35,1)` | 0.9s | Day/Night wipe, page transitions, scrubs |
| **pounce** | `CustomEase.create("pounce", "M0,0 C0.34,1.35 0.64,1 1,1")` | `cubic-bezier(.34,1.35,.64,1)` | 0.7s | Playful pops (peaks at 1.04) - one per view |
| **drift** | `CustomEase.create("drift", "M0,0 C0.37,0 0.63,1 1,1")` | `cubic-bezier(.37,0,.63,1)` | 5–16s yoyo | Idle floats, blob morphs, twinkles |
| **knead** | `gsap.registerEase("knead", gsap.parseEase("elastic.out(1, 0.45)"))` | `linear(…41 stops)` | 1.1–1.3s | Magnetic release, batted yarn settling (peaks at 1.23) |

**Durations:** micro 0.25s · ui 0.45s · base 0.6s · reveal 1.2s · epic 1.8s (`DUR` in `lib/gsap.ts`).
**Stagger:** chars 0.032s · words 0.06s · cards 0.08s · lines 0.12s - cap 0.6s total (`STAGGER`).

**House rules**
1. Enter with fluff, exit with purr.
2. One pounce per view.
3. Springs for whatever the cursor touches (magnetic buttons, parallax, batted yarn).
4. Reduced motion means fades only: no transforms, Lenis smooth-wheel off, native cursor back.

---

## 4. UI elements

- **Primary button** - Sky pill, Midnight text, 52px (44px compact). Hover: an ink fill rises from below (fluff, 0.6s), text turns cream, the arrow chip rotates −45° (pounce). Pressed: scale 0.96. Focus: 2px Sky Deep ring, 4px offset. Disabled: 42% opacity.
- **Ghost button** - 1.5px `line-strong` outline; hover firms to ink and fills with surface.
- **Text link** - 500 weight, underline draws left→right on hover (scaleX, fluff).
- **Icon button** - 52px circle, surface fill; hover scales 1.08 and fills Sky (pounce).
- **Card** - 28px radius, surface, hairline border, 12px media inset with 20px radius. Hover: lift −6px + soft shadow, media zoom 1.06 (0.9s fluff), arrow rotates −45°.
- **Chips** - pill, hairline; selected = `primary-soft` fill + `primary-deep` text. Interactive chips are 44px tall.
- **Input** - 52px, 16px radius, 1.5px `line-strong`; hover ink; focus Sky Deep border + 4px `primary-soft` halo.
- **Date picker** (`DateRangePicker.tsx`, canvas board 05b) - check-in and check-out are two input-style buttons (calendar icon + "Fri 16 Oct", or "Add date" in muted) that open one range calendar. The field being picked keeps the focus halo.
  - **Panel:** surface, 28px radius, hairline border, `--shadow-pop`; it drops 12px below the fields and bleeds 16px past them on each side.
  - **Months:** two side by side when the date row is ≥ 600px wide, otherwise one. Weeks start on Monday.
  - **Header:** a mono step line "Check-in → Check-out" (the active step is underlined in Sky), plus 44px round prev/next arrows (hover fills Sky with pounce; prev is disabled on the current month). Month names are Fraunces 22px with the year in muted italic; weekday initials are DM Mono 11px.
  - **Days:** 44px circles in 46px rows.
    - Check-in and check-out: Sky fill with an ink numeral.
    - Nights between: a Sky Soft band, rounded where a week or month starts or ends.
    - While choosing check-out: the band previews at 55% under the cursor or keyboard focus.
    - Hover: a 1.5px ink ring.
    - Today: bold, with a 10px Sky Deep paw underneath.
    - Past dates: 45% opacity and disabled.
  - **Footer:** a live mono summary ("3 nights · Fri 16 Oct → Mon 19 Oct"), a Clear text button and a compact Done pill.
  - **Behaviour:** the first pick sets check-in and the next sets check-out; a date on or before check-in starts over. Keys: arrows move a day or week, Home/End jump within the week, PgUp/PgDn move a month, Esc closes and returns focus. A press outside or tabbing out also closes it. If the panel would hang off the bottom of the screen, the page eases down to show it.
  - **Motion:** opens with a fade + 8px drop (0.5s fluff); months slide 24px (0.45s silk); a picked date pops 0.6 → 1 (0.5s pounce). All of it is off under reduced motion.
- **Day/Night switch** - `<button role="switch">`, 76×44, knob slides with pounce; night falls as a circle growing from the switch (View Transitions, purr 0.9s).
- **Radii** - pills 999px · cards 28px · floating panels 28px · panels 36px · media 20px · inputs 16px.
- **Touch targets** - ≥ 44px everywhere.

### Cursor: the laser pointer (`components/Cursor.tsx`)
The cursor is the red dot a cat would chase.

- **Dot:** 10px, a white-hot centre burning out to Laser Red, in a tight glow. It's the native cursor image (drawn once on a canvas at 1× and 2×, set with `image-set()`), so the OS moves it with the pointer and it never waits for the page to render. A 56px soft halo follows it on the page.
- **Streak:** fast moves leave a tapered red streak that fades within 0.12s.
- **Speckle:** a 44px grain of red and pink specks around the dot, redrawn ~14×/s. It's the shimmer real laser light has on a matte surface, and it echoes the film grain.
- **Press:** an ordinary press sends one faint 40px ring of laser light out from the dot (0.55s) and the halo flickers. That's all.
- **Pounce (pressing a toy, `data-cursor="play"`):** Fluffinton's white paw (`pose="paw"`) drops onto the dot. It comes in big and lands hard (0.17s), squashes on impact, settles with knead, then lifts away (purr). The dot stays on top of the paw the whole time, like a real laser, and the halo flares (pounce).
- **Hunt mode (hero cat):** while the dot moves within 380px of his eyes, his pupils go wide (0.35s pounce) and settle again when the dot stops for 1.4s or moves away. At night he is asleep and ignores it.

States (`data-cursor` on any element):

| Value | Look |
|---|---|
| *(none)* | The dot, halo and speckle |
| `link` | Halo swells to 1.45× and breathes to 1.8× (0.9s drift) |
| `magnet` (+ `data-magnetic`) | Same as `link`; the element pulls ≤18px toward the pointer and springs back with knead |
| `text` | Halo spreads to 2.8× at 60% strength: the light spills across the headline and the letters stay readable |
| `play` (+ `data-cursor-label`) | Halo breathes + a Sky tag beside the dot ("Bat!", "Pet", "Drag"), with a page-coloured ring so it reads on Sky things. It pops in with pounce |

Disabled on touch / coarse pointers and with reduced motion: the native cursor comes back and the cat doesn't hunt.

---

## 5. Atmosphere & texture

The white page is never flat: four quiet layers keep it alive. All are decorative (`aria-hidden`), pointer-transparent and reduced-motion safe.

| Layer | Where | Behaviour | Component |
|---|---|---|---|
| **Film grain** | Whole site, fixed | Fractal noise at 5–6% opacity, GSAP-jumped ~11×/s so it shimmers like film | `atmosphere/Grain.tsx` |
| **Dot field** | Hero | 28px grid of dots breathing in a diagonal wave; within 170px of the cursor they swell, turn Sky and part outward (like stroking fur) | `atmosphere/DotField.tsx` |
| **Clouds** | Every section | 2 blurred blobs (64px blur), Sky 100 on white / page colour on Mist bands, drifting 16–28s yoyo | `atmosphere/Clouds.tsx` |
| **Paw-print trails** | Every section | The cat's prints walking through: 30px prints, stride 120px (spaced out on purpose: a calm walk, not a pattern), alternating left/right, toes facing the way it walks. Each section's trail picks up near where the previous one ended: hero (ends right, at the cushion) → Suites (top right→left, back left→right below the progress line) → Daily rituals (starts top-right) → Care team → Visit (starts top-left). Canvas: a print every 0.75s, fade in ~1.5s, fade out, repeat. Site: prints ease in slowly across the whole time the section is on screen (scrub 1.4, ~1 print per 100px of scroll). Hero: 6 prints, 0.75s apart | `atmosphere/PawTrail.tsx` |
| **Window light** | Hero | Four-pane light patch behind the cat + pool under the cushion; dust motes; the first paw-print trail | `WindowLight` in `HeroArt.tsx` |

Layering rule below the hero: section backgrounds (auto) → clouds (z 0) → paw trail (z 1) → section content (`relative z-[2]`).

Paw trails must read as **behind** content and stay in empty space: top/bottom margins, side gutters, gaps between blocks, or behind solid shapes (cards, the window panel) - never across text. Routes are anchored to the nearest edge (`top` / `bottom` / `left` / `right`) so they stay clear when a section changes height. Colour: `--paw` Sky 300 `#8FCFFA` by day, Sky 800 `#17507C` at night (`--paw-alt` for Mist bands, currently the same). Trails are desktop-only; on phones the gutters are too narrow.

## 6. Section patterns

- **Rhythm:** sections alternate white (`canvas`) and Mist (`canvas-alt`) bands: Hero · Suites (white) · Rituals (Mist) · Care team (white) · Visit (Mist) · Footer (navy).
- **Opener:** every section starts with `SectionHeading` - mono eyebrow `0N - Name`, display h2 with one italic Sky Deep word, optional 380px aside. Lines rise out of masks (fluff, 0.12s stagger) on first view.
- **Cards:** 28px radius, 12px inset media with 20px radius, lift −6 to −8px on hover with soft shadow, media zoom 1.05–1.06.
- **Copy placeholders:** prices `[PRICE]`, address/hours/phone/email, the map and the founders' photos stay bracketed until real content arrives. Suite names are illustrative.
- **Care team:** the founders, Heshan (Co-founder · Chief Treat Officer) and Saumya (Co-founder · Head of Cuddles & Calm). Tone for bios: affectionate, specific, a little self-deprecating; fun facts as 2–4-word chips.

## 7. Logo

| Element | Value |
|---|---|
| Mark | Casper, the fluffy odd-eyed white kitten, face on (aspect 1.14 : 1). Source of truth: `brand/logo.svg`, rules in `brand/logo.md` |
| Fur / line | Fur white `#F8FAF5`, shade `#E1E0DC`, Cocoa `#38150E` outline |
| Eyes | Casper's **right** eye hazel `#94775F` (viewer's left) · left eye sky `#91BBD7` - never swap or match |
| Ears / nose / mouth | `#CCAEA4` / `#D8ABA7` / `#C7828E` |
| Badge | Cream `#FCEBD9` circle, used on dark backgrounds |
| Wordmark | Fraunces italic 480, SOFT 100 / WONK 1, −0.02em |

- **Variants:** plain (the face alone, on light backgrounds) · badge (face in the Cream circle, on dark backgrounds: footer, Night header) · auto (plain in Day, badge in Night).
- **Lockup:** horizontal, 40 px logo + 27 px wordmark (header).
- **Footer:** the badge is the giant line's full stop (0.4 em, on the baseline).
- **Rules:** clear space ≥ ¼ of the logo width · minimum 32 px tall · never swap the eyes, recolour, stretch, crop the ears, rotate or add effects · colours are fixed, not theme tokens.
- **Icons:** `app/icon.svg` (full logo), `app/favicon.ico` (32 px), `app/apple-icon.png` (180 px on Cream). Rebuild with `node scripts/brand-assets.mjs`.
- **Code:** `components/Logo.tsx` (`Logo`, `LogoLockup`), `components/LogoSprite.tsx` (artwork, once per page).

## 8. Mascot

`<Fluffinton pose expression />` in `components/mascot`. Review board (dev only): `/mascot-lab`, every pose × expression × theme with motion toggles.

| Pose | Where |
|---|---|
| `sit` (with `watching`, follows the pointer, hunts the laser) | Hero by day · Rituals midday |
| `sleep`: belly up, paws in the air, zzz | Rituals evening |
| `stretch`: play bow with a yawn | Rituals morning, beside the bowl |
| `loaf`: curled up asleep, zzz | Hero by night · Rituals afternoon |
| `peek`: head and paws over an edge | Footer (the glass panel is his ledge: `ledge={false}`, the panel hooks the paws) |
| `head` | Icons, expressions |
| `paw`: from above, white, no pads | The cursor's pounce |

Still drawings inside other art use `FluffArt` (Saumya's portrait: peeking over her shoulder; Cloud Loft: ears over the top cushion).

- **Head:** the logo itself. Its layers are defined once per page (`LogoSprite`, ids tagged `logo-<role>` by `scripts/brand-assets.mjs`; `MascotSprite` builds the skull) and every cat draws them with `<use>`, placed by `logo-face.ts` (`node scripts/mascot-face.mjs`). The face sits on its own layer so it can blink and change expression. The logo's pupil is part of its dark eye shape, so each eye is rebuilt inside the logo's outline (the opening is its iris crescent plus the pupil it wraps, a circle fitted by the script): the pupils slide toward the pointer and land exactly on the logo's own at rest. sleepy and unimpressed lower a lid over the logo eyes, shut and happy swap in arcs, the other mouths keep the logo nose. Each ear is cut from the skull along its base and leans by a shear about its hinge (the line through its two junctions with the head), so the outline never breaks.
- **Expressions:** neutral, content (eyes shut), sleepy, curious, delighted, unimpressed, watching ("eyeing the yarn"), yawning.
- **Fur (body and tail):** smooth outlines broken into flame-shaped locks only on the chest, legs and tail (`fur.ts`, seeded so server and client draw the same cat).
- **Life:** breathing, an idle head drift, blinks (quick close, slower open), glances, ear twitches and listening leans, the tail's travelling sway with the odd swish or tip flick, the pupils, face and head following the pointer on springs (eyes first; the face slides further than the skull). Petting: slow blink, ears relax, a nuzzle, hearts and a "prrr". The bell rings once when the cursor touches it (silent until the first click or key press, a browser rule).
- **Motion rules:** only transform and opacity animate, except the tail (one path bent every frame: paint only). Off-screen cats pause. Reduced motion: a still pose; blinks and the pet reaction snap.
- **Access:** decorative cats are `aria-hidden`; a pettable one is a button named "Pet Fluffinton".
