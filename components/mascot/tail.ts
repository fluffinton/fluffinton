/**
 * The tail: one continuous plume, drawn straight in its own space and bent onto a spine
 * every frame (see fur.ts). The sway is a wave that travels from the base to the tip,
 * growing as it goes, the way a cat's tail swings: the base barely moves, the tip curls.
 * The rest pose is the same wave at phase 0, so the server markup matches the first frame.
 */
import { furCmds, skin, spine, toD, type Anchor, type Cmd } from './fur'

export type TailDef = {
  /** Where the tail leaves the body (tucked behind it). */
  x: number
  y: number
  length: number
  /** Rest angle in degrees at u, from 0 (base) to 1 (tip). */
  rest: (u: number) => number
  /** Half-width at u. */
  width: (u: number) => number
  /** Lock heights on the two edges: [v < 0, v > 0]. */
  locks: [number, number]
  /** The edge on the outside of the curl, where the shade sits. */
  shadeSide: 1 | -1
  /** Idle sway at the tip in degrees, and its period in seconds. */
  sway: number
  period: number
  seed: number
}

export type TailShape = { line: string; shade: string; marks: string }
/** A built tail: its drawing in tail space, and the rest pose (phase 0) for the server. */
export type TailRig = TailDef & { outline: Cmd[]; shade: Cmd[]; marks: Cmd[]; still: TailShape }

const JOINTS = 18
const U = [0, 0.07, 0.17, 0.29, 0.41, 0.53, 0.65, 0.76, 0.86, 0.94]

/** Build a tail's drawing in tail space. */
export function makeTail(def: TailDef): TailRig {
  const { length: L, width: w, locks, shadeSide: side, seed } = def
  // Locks fade in past the hidden base and thin out towards the tip.
  const taper = (u: number) => Math.min(1, u / 0.18) * (u > 0.88 ? 0.6 : 1)
  const top: Anchor[] = U.map((u, i) => [u * L, -w(u), locks[0] * taper(u), i === 0 ? 1 : undefined] as Anchor)
  const bottom: Anchor[] = [...U]
    .reverse()
    .map((u, i) => [u * L, w(u), locks[1] * taper(u), i === U.length - 1 ? 1 : undefined] as Anchor)
  // The tip: a pointed wisp that curls a little towards the inside.
  const tip: Anchor = [L + 4, -side * w(0.97) * 0.9, 0, 1]
  const outline = furCmds([...top, tip, ...bottom], { flow: [1, 0], step: 12, seed, alt: 0.3 })

  const S = [0.12, 0.3, 0.5, 0.7, 0.84]
  const shade = furCmds(
    [
      ...S.map((u, i) => [u * L, side * w(u) * 0.92, 0, i === 0 || i === S.length - 1 ? 1 : undefined] as Anchor),
      ...[...S].reverse().map((u) => [u * L, side * w(u) * 0.42, u > 0.15 && u < 0.8 ? 4 : 0] as Anchor),
    ],
    { flow: [1, 0], step: 8, seed: seed + 1 },
  )

  // Two short strokes of fur in the shade, following the flow to the tip.
  const marks: Cmd[] = []
  for (const u of [0.38, 0.62]) {
    const v = side * w(u) * 0.5
    marks.push(
      { c: 'M', p: [u * L, v] },
      { c: 'Q', p: [(u + 0.05) * L, v + side * w(u) * 0.12, (u + 0.09) * L, v + side * w(u) * 0.3] },
    )
  }
  const rig = { ...def, outline, shade, marks, still: { line: '', shade: '', marks: '' } }
  rig.still = tailShape(rig, 0)
  return rig
}

/**
 * The tail at a phase of its sway (radians). `boost` (0–1+) swings it wider (a swish),
 * `twitch` (0–1) flicks the tip.
 */
export function tailShape(rig: TailRig, phase: number, boost = 0, twitch = 0): TailShape {
  const angles: number[] = []
  const amp = rig.sway * (1 + boost * 1.4)
  for (let i = 0; i <= JOINTS; i++) {
    const u = i / JOINTS
    let a =
      rig.rest(u) +
      amp * u ** 1.4 * Math.sin(phase - 2.4 * u) +
      rig.sway * 0.4 * u * Math.sin(phase * 0.41 + 1.7 - 1.1 * u)
    if (twitch) a += twitch * 26 * Math.max(0, (u - 0.62) / 0.38) ** 2 * -rig.shadeSide
    angles.push((a * Math.PI) / 180)
  }
  const s = spine(rig.x, rig.y, angles, rig.length)
  return { line: toD(skin(rig.outline, s)), shade: toD(skin(rig.shade, s)), marks: toD(skin(rig.marks, s)) }
}
