/**
 * Hand-drawn fur from a few anchors. The outline runs through the anchors as a smooth
 * Catmull-Rom curve; where an anchor asks for it, the outline breaks into flame-shaped
 * locks that lean the way the fur falls (downhill by default). Seeded, so the server and
 * the client draw the same cat.
 *
 * An anchor is [x, y, lock, corner]: `lock` is the lock height there (0 = smooth),
 * `corner` makes a sharp point (ear tips, paw edges).
 */
export type Anchor = readonly [x: number, y: number, lock?: number, corner?: 1]

/** Path commands with absolute points, so a shape can be bent (see skin). */
export type Cmd = { c: 'M' | 'Q' | 'L' | 'Z'; p: number[] }

type Options = {
  closed?: boolean
  /** Average lock width along the outline. */
  step?: number
  seed?: number
  /** Which way the fur falls, as a vector: locks lean along it. Default: downhill. */
  flow?: readonly [number, number]
  /** How far a lock leans, in half-widths. */
  lean?: number
  /** Alternate big and small locks by this share, so they read as layered fur. */
  alt?: number
  /** Open paths: which side the locks grow on (1 = left of travel, as seen on screen). */
  out?: 1 | -1
  /** Start with a moveto (false to continue another path). */
  move?: boolean
}

type Pt = { x: number; y: number; a: number }

/** Length of (x, y). Math.sqrt is exact in every engine, so server and client agree. */
const dist = (x: number, y: number) => Math.sqrt(x * x + y * y)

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

/** A tufted outline through the anchors, as path commands. */
export function furCmds(anchors: readonly Anchor[], opts: Options = {}): Cmd[] {
  const { closed = true, step = 12, seed = 7, flow = [0, 1], lean = 0.85, alt = 0, out = 1, move = true } = opts
  const rand = rng(seed)
  const pts = sample(anchors, closed)

  const len = [0]
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + dist(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  const total = len[len.length - 1]
  let cursor = 1
  const at = (s: number): Pt => {
    if (len[cursor - 1] > s) cursor = 1
    while (cursor < len.length - 1 && len[cursor] < s) cursor++
    const span = len[cursor] - len[cursor - 1] || 1
    const t = Math.min(1, Math.max(0, (s - len[cursor - 1]) / span))
    const p = pts[cursor - 1]
    const q = pts[cursor]
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: p.a + (q.a - p.a) * t }
  }

  // Outward normal: for a closed outline, the side away from its inside.
  let side: number = out
  if (closed) {
    let area = 0
    for (let i = 0; i < pts.length - 1; i++) area += pts[i].x * pts[i + 1].y - pts[i + 1].x * pts[i].y
    side = area > 0 ? 1 : -1
  }
  const fl = dist(flow[0], flow[1]) || 1
  const fx = flow[0] / fl
  const fy = flow[1] / fl

  // Lock boundaries: uneven, like a pen would make them.
  const cuts = [0]
  while (cuts[cuts.length - 1] < total) cuts.push(cuts[cuts.length - 1] + step * (0.8 + rand() * 0.4))
  cuts[cuts.length - 1] = total
  if (cuts.length > 2 && total - cuts[cuts.length - 2] < step * 0.5) cuts.splice(cuts.length - 2, 1)

  const cmds: Cmd[] = []
  const p0 = at(0)
  if (move) cmds.push({ c: 'M', p: [p0.x, p0.y] })
  for (let i = 0; i < cuts.length - 1; i++) {
    const a0 = at(cuts[i])
    const mid = (cuts[i] + cuts[i + 1]) / 2
    const b = at(Math.min(total, mid + 0.5))
    const c = at(Math.max(0, mid - 0.5))
    const m = at(mid)
    const a1 = at(cuts[i + 1])
    const tl = dist(b.x - c.x, b.y - c.y) || 1
    const tx = (b.x - c.x) / tl
    const ty = (b.y - c.y) / tl
    const nx = ty * side
    const ny = -tx * side
    const h = m.a * (0.8 + rand() * 0.35) * (i % 2 ? 1 - alt : 1 + alt * 0.5)

    if (h < 0.6) {
      // Smooth: a quadratic through the outline's midpoint.
      cmds.push({ c: 'Q', p: [2 * m.x - (a0.x + a1.x) / 2, 2 * m.y - (a0.y + a1.y) / 2, a1.x, a1.y] })
      continue
    }
    // Lean the tip the way the fur falls; a lock on a flat run just points out.
    const w = dist(a1.x - a0.x, a1.y - a0.y)
    const k = Math.max(-1, Math.min(1, (tx * fx + ty * fy) * 1.4)) * lean + (rand() - 0.5) * 0.25
    const tipX = m.x + nx * h + tx * k * w * 0.5
    const tipY = m.y + ny * h + ty * k * w * 0.5
    // The long edge bows out, the short one curls back under the tip.
    const bow = (x0: number, y0: number, x1: number, y1: number, amt: number) => {
      const ex = x1 - x0
      const ey = y1 - y0
      // Perpendicular on the outside of travel (the same side as the normal).
      const px = -ey * side
      const py = ex * side
      return [(x0 + x1) / 2 - px * amt, (y0 + y1) / 2 - py * amt]
    }
    const lead = k >= 0 ? 0.28 : -0.15
    const trail = k >= 0 ? -0.15 : 0.28
    const flat = Math.abs(k) < 0.25
    const [c1x, c1y] = bow(a0.x, a0.y, tipX, tipY, flat ? 0.12 : lead)
    const [c2x, c2y] = bow(tipX, tipY, a1.x, a1.y, flat ? 0.12 : trail)
    cmds.push({ c: 'Q', p: [c1x, c1y, tipX, tipY] }, { c: 'Q', p: [c2x, c2y, a1.x, a1.y] })
  }
  if (closed) cmds.push({ c: 'Z', p: [] })
  return cmds
}

const f = (v: number) => Math.round(v * 10) / 10

/** Path data from commands. */
export function toD(cmds: readonly Cmd[]): string {
  let d = ''
  for (const { c, p } of cmds) {
    d += c
    for (let i = 0; i < p.length; i += 2) d += `${i ? ' ' : ''}${f(p[i])} ${f(p[i + 1])}`
  }
  return d
}

/** A tufted outline through the anchors, as SVG path data. */
export const fur = (anchors: readonly Anchor[], opts: Options = {}) => toD(furCmds(anchors, opts))

/* ---------- Spines: one continuous tail that bends ----------
 * A tail is drawn straight, in its own space: u runs from the base (0) to the tip (length),
 * v across it. A spine is a chain of angles; skin() bends every point of the drawing onto
 * it, so the tail stays one shape however it curls.
 */
export type Spine = { x: number[]; y: number[]; a: number[]; ds: number }

/** Lay a spine from the base at (x, y), one angle (radians) per joint. */
export function spine(x0: number, y0: number, angles: readonly number[], length: number): Spine {
  const n = angles.length - 1
  const ds = length / n
  const x = [x0]
  const y = [y0]
  for (let i = 0; i < n; i++) {
    const a = (angles[i] + angles[i + 1]) / 2
    x.push(x[i] + Math.cos(a) * ds)
    y.push(y[i] + Math.sin(a) * ds)
  }
  return { x, y, a: [...angles], ds }
}

/** Bend tail-space commands onto a spine. */
export function skin(cmds: readonly Cmd[], s: Spine): Cmd[] {
  const last = s.a.length - 1
  const map = (u: number, v: number): [number, number] => {
    const g = Math.min(last - 1e-6, Math.max(0, u / s.ds))
    const i = Math.floor(g)
    const t = g - i
    const a = s.a[i] + (s.a[i + 1] - s.a[i]) * t
    const x = s.x[i] + (s.x[i + 1] - s.x[i]) * t
    const y = s.y[i] + (s.y[i + 1] - s.y[i]) * t
    // Past either end (a wisp that overshoots the tip, fur behind the base), carry straight on.
    const over = u < 0 ? u : Math.max(0, u - last * s.ds)
    return [x + Math.cos(a) * over - Math.sin(a) * v, y + Math.sin(a) * over + Math.cos(a) * v]
  }
  return cmds.map(({ c, p }) => {
    const q: number[] = []
    for (let i = 0; i < p.length; i += 2) q.push(...map(p[i], p[i + 1]))
    return { c, p: q }
  })
}
