/**
 * Hand-drawn fur from a few anchors. The outline runs through the anchors as a smooth
 * Catmull-Rom curve, then breaks into little flame-shaped tufts that droop the way long
 * fur falls. Seeded, so the server and the client draw the same cat.
 *
 * An anchor is [x, y, tuft, corner]: `tuft` is the tuft height there (0 = smooth),
 * `corner` makes a sharp point (ear tips, paw edges).
 */
export type Anchor = readonly [x: number, y: number, tuft?: number, corner?: 1]

type Options = {
  closed?: boolean
  /** Average tuft width along the outline. */
  step?: number
  seed?: number
  /** How far tufts lean downhill, as a share of their height. */
  droop?: number
  /** Open paths: which side the tufts grow on (1 = left of travel, as seen on screen). */
  out?: 1 | -1
  /** Start with a moveto (false to continue another path). */
  move?: boolean
}

type Pt = { x: number; y: number; a: number }

function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)

function sample(a: readonly Anchor[], closed: boolean): Pt[] {
  const n = a.length
  const at = (i: number) => (closed ? a[(i + n) % n] : a[Math.min(n - 1, Math.max(0, i))])
  const pts: Pt[] = []
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = at(i)
    const p2 = at(i + 1)
    const p0 = p1[3] ? p1 : at(i - 1)
    const p3 = p2[3] ? p2 : at(i + 2)
    for (let k = 0; k < 24; k++) {
      const t = k / 24
      pts.push({
        x: cr(p0[0], p1[0], p2[0], p3[0], t),
        y: cr(p0[1], p1[1], p2[1], p3[1], t),
        a: (p1[2] ?? 0) * (1 - t) + (p2[2] ?? 0) * t,
      })
    }
  }
  const last = at(closed ? 0 : n - 1)
  pts.push({ x: last[0], y: last[1], a: last[2] ?? 0 })
  return pts
}

const f = (v: number) => Math.round(v * 10) / 10
const pt = (x: number, y: number) => `${f(x)} ${f(y)}`

/** A tufted outline through the anchors, as SVG path data. */
export function fur(anchors: readonly Anchor[], opts: Options = {}): string {
  const { closed = true, step = 9, seed = 7, droop = 0.55, out = 1, move = true } = opts
  const rand = rng(seed)
  const pts = sample(anchors, closed)

  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  const total = len[len.length - 1]
  const at = (s: number): Pt => {
    let i = 1
    while (i < len.length - 1 && len[i] < s) i++
    const span = len[i] - len[i - 1] || 1
    const t = Math.min(1, Math.max(0, (s - len[i - 1]) / span))
    const p = pts[i - 1]
    const q = pts[i]
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: p.a + (q.a - p.a) * t }
  }

  // Outward normal: for a closed outline, the side away from its inside.
  let side: number = out
  if (closed) {
    let area = 0
    for (let i = 0; i < pts.length - 1; i++) area += pts[i].x * pts[i + 1].y - pts[i + 1].x * pts[i].y
    side = area > 0 ? 1 : -1
  }

  // Tuft boundaries: uneven, like a pen would make them.
  const cuts = [0]
  while (cuts[cuts.length - 1] < total) cuts.push(cuts[cuts.length - 1] + step * (0.7 + rand() * 0.6))
  cuts[cuts.length - 1] = total
  if (cuts.length > 2 && total - cuts[cuts.length - 2] < step * 0.45) cuts.splice(cuts.length - 2, 1)

  const p0 = at(0)
  let d = move ? `M${pt(p0.x, p0.y)}` : ''
  for (let i = 0; i < cuts.length - 1; i++) {
    const s0 = cuts[i]
    const s1 = cuts[i + 1]
    const a0 = at(s0)
    const a1 = at(s1)
    const m = at((s0 + s1) / 2)
    const b = at(Math.min(total, (s0 + s1) / 2 + 0.5))
    const c = at(Math.max(0, (s0 + s1) / 2 - 0.5))
    const tl = Math.hypot(b.x - c.x, b.y - c.y) || 1
    const tx = (b.x - c.x) / tl
    const ty = (b.y - c.y) / tl
    const nx = ty * side
    const ny = -tx * side
    const h = m.a * (0.6 + rand() * 0.75)

    if (h < 0.8) {
      // Smooth: a quadratic through the outline's midpoint.
      d += ` Q${pt(2 * m.x - (a0.x + a1.x) / 2, 2 * m.y - (a0.y + a1.y) / 2)} ${pt(a1.x, a1.y)}`
      continue
    }
    // Lean the tip downhill along the outline, plus a little wobble.
    const lean = (ty * droop + (rand() - 0.5) * 0.5) * h
    const tipX = m.x + nx * h + tx * lean
    const tipY = m.y + ny * h + ty * lean
    d +=
      ` Q${pt((a0.x + tipX) / 2 + nx * h * 0.32, (a0.y + tipY) / 2 + ny * h * 0.32)} ${pt(tipX, tipY)}` +
      ` Q${pt((tipX + a1.x) / 2 - nx * h * 0.12, (tipY + a1.y) / 2 - ny * h * 0.12)} ${pt(a1.x, a1.y)}`
  }
  return closed ? `${d} Z` : d
}

/** Anchors round an ellipse (clockwise on screen), every one with the same tuft. */
export function oval(cx: number, cy: number, rx: number, ry: number, rot = 0, tuft = 0, n = 10): Anchor[] {
  const r = (rot * Math.PI) / 180
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2
    const x = Math.cos(t) * rx
    const y = Math.sin(t) * ry
    return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r), tuft] as const
  })
}
