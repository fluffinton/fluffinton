# Casper Brand Guide

Casper is a fluffy, long-haired white kitten with one hazel-brown eye and one sky-blue eye. The brand is cute, warm and gentle, and everything is drawn the way the logo is: **bold dark-brown outlines, flat colors, simple shapes**.

> **For Claude Code:** apply this guide to the website. Replace the existing colors with the tokens below, use the logo files listed here, and follow the UI and image rules. Do not introduce colors that are not in this palette.

---

## 1. Logo

| File | Size | Use |
|---|---|---|
| `casper-logo.svg` | Vector (scales to any size) | Main logo on the website and in print |
| `casper-logo.png` | 2048 × 1795 px, transparent | Places that don't accept SVG |
| `casper-profile.png` | 1080 × 1080 px, cream background | Profile pictures on Instagram, Facebook, TikTok |

**What it is:** Casper's face only, facing forward: white fluffy head with spiky fur tufts, dusty-pink inner ears, big glossy eyes (hazel on the viewer's left, sky blue on the viewer's right), soft-pink nose, small smiling mouth, thin whiskers, all with a bold cocoa outline.

**Rules**
- Clear space: keep empty space around the logo equal to at least one quarter of its width.
- Minimum size: 32 px tall on screen.
- Good backgrounds: cream, white, peach, sage or sky (all from the palette).
- On cocoa, dark colors or busy photos, place the logo inside a cream circle (`#FCEBD9`).
- Never recolor, stretch, rotate, crop the ears, or add effects (drop shadows, glows, gradients).
- Favicon: generate from `casper-logo.png` at 32 × 32 and 512 × 512, plus a 180 × 180 apple-touch-icon on a cream background.

---

## 2. Colour palette

Casper's colors were measured from photos of the real cat. The style colors come from the brand illustrations.

### Casper's colors

| Token | Hex | Name | Used for |
|---|---|---|---|
| `--casper-white` | `#F8FAF5` | Fur white | Cards, surfaces, the cat's fur |
| `--casper-shadow` | `#E1E0DC` | Fur shadow | Dividers, subtle surfaces, fur shading |
| `--casper-hazel` | `#94775F` | Hazel eye | Accent, large headings only |
| `--casper-hazel-dark` | `#6B5242` | Hazel eye, dark tone | Secondary (muted) text |
| `--casper-sky` | `#91BBD7` | Sky eye | Accent: highlights, badges, accent buttons |
| `--casper-nose` | `#D8ABA7` | Nose pink | Soft accent fills |
| `--casper-mouth` | `#C7828E` | Mouth pink | Highlight accent (underlines, small details) |
| `--casper-ear` | `#CCAEA4` | Inner-ear pink | Soft accent fills |

### Style colors

| Token | Hex | Name | Used for |
|---|---|---|---|
| `--casper-cocoa` | `#38150E` | Cocoa | All text, outlines, borders, primary buttons |
| `--casper-cream` | `#FCEBD9` | Cream | Page background |
| `--casper-peach` | `#F6BF9B` | Peach | Warm accent sections |
| `--casper-sage` | `#C7D5C8` | Sage | Cool accent sections |

### Contrast (WCAG)

| Pair | Ratio | Verdict |
|---|---|---|
| Cocoa on cream / white | 14.1 / 15.6 | Any text |
| Cocoa on peach / sage / sky | 10.0 / 10.8 / 8.0 | Any text |
| Cream on cocoa | 14.1 | Any text (primary buttons) |
| Hazel-dark on cream / white | 6.2 / 6.9 | Body and secondary text |
| Hazel on cream / white | 3.6 / 4.0 | Large text only (24 px+, or 19 px+ bold) |
| Mouth pink on white | 2.9 | Never for text |
| Sky on white | 1.9 | Never for text |
| Sky on cream | 1.8 | Too faint for focus rings: use cocoa |

---

## 3. CSS tokens

```css
:root {
  /* Brand colours */
  --casper-cocoa: #38150E;
  --casper-cream: #FCEBD9;
  --casper-white: #F8FAF5;
  --casper-shadow: #E1E0DC;
  --casper-hazel: #94775F;
  --casper-hazel-dark: #6B5242;
  --casper-sky: #91BBD7;
  --casper-nose: #D8ABA7;
  --casper-mouth: #C7828E;
  --casper-ear: #CCAEA4;
  --casper-peach: #F6BF9B;
  --casper-sage: #C7D5C8;

  /* Semantic roles */
  --color-bg: var(--casper-cream);
  --color-surface: var(--casper-white);
  --color-text: var(--casper-cocoa);
  --color-text-muted: var(--casper-hazel-dark);
  --color-border: var(--casper-cocoa);
  --color-divider: var(--casper-shadow);
  --color-primary: var(--casper-cocoa);
  --color-on-primary: var(--casper-cream);
  --color-accent: var(--casper-sky);
  --color-on-accent: var(--casper-cocoa);
  --color-accent-warm: var(--casper-peach);
  --color-accent-cool: var(--casper-sage);
  --color-highlight: var(--casper-mouth);
  --color-focus: var(--casper-cocoa);

  /* Shape: outlined and flat, like the logo */
  --stroke: 2px;
  --focus-width: 3px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-pill: 999px;
  --shadow-sticker: 3px 3px 0 var(--casper-cocoa);
  --shadow-sticker-hover: 4px 4px 0 var(--casper-cocoa);

  /* Spacing (4 px base) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;

  /* Type */
  --font-display: "Fredoka", "Noto Sans Sinhala", system-ui, sans-serif;
  --font-body: "Nunito", "Noto Sans Sinhala", system-ui, sans-serif;
}

/* Optional dark mode: same palette, swapped roles */
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: var(--casper-cocoa);
    --color-surface: var(--casper-hazel-dark);
    --color-text: var(--casper-cream);
    --color-text-muted: var(--casper-shadow);
    --color-border: var(--casper-cream);
    --color-divider: var(--casper-hazel);
    --color-primary: var(--casper-cream);
    --color-on-primary: var(--casper-cocoa);
    --color-focus: var(--casper-cream);
    --shadow-sticker: 3px 3px 0 var(--casper-cream);
    --shadow-sticker-hover: 4px 4px 0 var(--casper-cream);
  }
  /* the logo always sits on a cream circle in dark mode */
}
```

---

## 4. Typography

- **Headings:** Fredoka, weight 600: rounded and friendly, matching the logo's soft shapes.
- **Body:** Nunito, weights 400 and 700: rounded and easy to read.
- **Sinhala text:** Noto Sans Sinhala as the fallback in both stacks.
- All three are free on Google Fonts.

| Style | Desktop | Mobile |
|---|---|---|
| H1 | 48 / 56 px | 36 / 44 px |
| H2 | 36 / 44 px | 28 / 36 px |
| H3 | 24 / 32 px | 22 / 30 px |
| Body | 18 / 28 px | 16 / 26 px |
| Small | 14 / 20 px | 14 / 20 px |

Text is cocoa. Muted text is hazel-dark. Never use sky, pink or plain hazel for body text.

---

## 5. UI style (match the logo)

**Overall look:** outlined and flat. Every card, button and input has a 2 px cocoa outline and a flat fill. Interactive elements get a hard "sticker" shadow instead of a blurry one. No gradients, glass effects, glossy or 3D styling.

- **Page:** cream background. Content sits on white cards.
- **Accent sections:** full-width bands in peach or sage.
- **Buttons:** pill-shaped, 2 px cocoa border, sticker shadow.
  - Primary: cocoa fill, cream text.
  - Secondary: white fill, cocoa text.
  - Accent: sky fill, cocoa text.
  - Hover: move up-left by 1 px and use `--shadow-sticker-hover`. Pressed: move down-right by 3 px and remove the shadow.
- **Cards:** white fill, 2 px cocoa border, 24 px radius, sticker shadow, 24 px padding.
- **Inputs:** white fill, 2 px cocoa border, 12 px radius.
- **Focus (all interactive elements):** a solid 3 px `--color-focus` outline with a 2 px gap. Cocoa in light mode, cream in dark mode, so it stays clearly visible on every background.
- **Links:** cocoa text with a 2 px mouth-pink underline. On hover the underline turns sky.
- **Tags and badges:** pill shape, peach, sage or sky fill, cocoa text, 2 px cocoa border.
- **Navigation:** cream bar, logo on the left, cocoa links. The active link gets a mouth-pink underline.
- **Icons:** Lucide icons (outlined, rounded line ends) at a 2 px stroke in cocoa, 20–24 px.
- **Motion:** 120 ms ease-out for hover and press. No bouncing, parallax or scroll-in animations.
- **Decoration:** small outlined hearts and paw prints in peach, sage, sky or pink, used sparingly.
- **Photos of the real Casper:** rounded corners (24 px), 2 px cocoa border and the sticker shadow, so they match the outlined style.

---

## 6. Illustration and image style

**Style name:** kawaii cartoon mascot, drawn as an outlined flat vector illustration with simple cel shading.

- Bold, smooth cocoa outline (`#38150E`) of even thickness on every shape.
- Flat palette colors with one soft shading tone (`#E1E0DC` on white fur). No gradients, textures, realism or 3D.
- Fur drawn as clean white shapes with short, spiky tufts on the cheeks, the top of the head and the ear tips.
- Big round glossy eyes: large dark pupils, two white highlights each.
- **Heterochromia (never swap):** Casper's own right eye is hazel (`#94775F`) and his own left eye is sky blue (`#91BBD7`). When he faces the viewer, hazel is on the viewer's left and blue on the viewer's right.
- Backgrounds: plain cream, or simple scenes in cream, peach and sage drawn in the same outlined style.
- People appear only as hands and forearms entering from the edge of the frame. Never a face or body.
- No text inside illustrations. Text is added on top in the brand fonts.

---

## 7. Voice

- Social posts are written from Casper's point of view, in the first person.
- Website copy: warm, short sentences, a little playful.

---

## 8. Don'ts

- Don't add colors that are not in this palette.
- Don't use sky, pink or plain hazel for body text.
- Don't use gradients, glossy or 3D effects, or soft blurry drop shadows.
- Don't recolor, stretch or crop the logo, and don't place it directly on busy photos.
