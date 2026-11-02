/**
 * Key poses, each a layered SVG built round the head's 300-unit artboard.
 * Placement transforms sit on wrappers; the classed groups inside are what moves.
 * Tails are overlapping puffs, tip drawn first, so the joints hide as they swing.
 */
import type { ReactNode } from 'react'
import type { Expression, ExpressionDef } from './expressions'
import { fur, oval } from './fur'
import { Beans, FUR, Head, Mitten, SHADE, pivot, strokeFor } from './parts'

export type PoseDef = {
  label: string
  note: string
  viewBox: string
  expression: Expression
  /** Has a face (expressions apply, blinks, petting reactions). */
  face: boolean
  /** Has a swishing tail. */
  tail: boolean
  /** Pivot of the whole body when petted. */
  base: [number, number]
  /** Where the "prrr" puffs, and its size in user units. */
  prrr?: [number, number, number]
  /** Where the hearts rise from when petted, and their scale. */
  hearts?: [number, number, number]
  /** Wears the collar with its bell. */
  bell?: boolean
  /** Where the zzz rise from when he sleeps. */
  zzz?: [number, number, number]
  render: (e: ExpressionDef, uid: string) => ReactNode
}

const Fur = ({ d, className = 'ln' }: { d: string; className?: string }) => (
  <path className={className} fill={FUR} d={d} />
)
const Soft = ({ d }: { d: string }) => <path className="th fluff-soft" d={d} />

/** A placed, scaled head that keeps the outline weight. */
function PlacedHead({ e, x, y, s, r = 0 }: { e: ExpressionDef; x: number; y: number; s: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-150 -128)`} style={strokeFor(s)}>
      <Head e={e} />
    </g>
  )
}

/* ---------- Sitting, front: the master pose ---------- */

const SIT = {
  tail1: fur(oval(238, 252, 31, 17, -8, 5, 12), { seed: 41, step: 8 }),
  tail2: fur(oval(275, 229, 24, 22, -50, 5.5, 12), { seed: 42, step: 8 }),
  tail3: fur([[262, 214, 4], [266, 186, 5], [272, 164, 0, 1], [292, 174, 5], [304, 200, 5], [292, 222, 4]], {
    seed: 43,
    step: 8,
  }),
  footL: fur(oval(80, 265, 17, 9, 0, 1.5, 8), { seed: 44, step: 6 }),
  footR: fur(oval(220, 265, 17, 9, 0, 1.5, 8), { seed: 45, step: 6 }),
  body: fur(
    [[98, 182, 0], [86, 206, 5], [80, 232, 6], [84, 256, 4], [96, 270, 0, 1], [150, 274, 0], [204, 270, 0, 1],
      [216, 256, 4], [220, 232, 6], [214, 206, 5], [202, 182, 0], [150, 174, 0]],
    { seed: 51, step: 8 },
  ),
  bib: fur([[106, 204, 3], [120, 226, 6], [150, 238, 6], [180, 226, 6], [194, 204, 3]], {
    closed: false,
    out: -1,
    seed: 52,
    step: 8,
  }),
}

function Sit({ e }: { e: ExpressionDef }) {
  return (
    <>
      <g className="fluff-swish" style={pivot(214, 252)}>
        <g className="fluff-tail-1" style={pivot(214, 252)}>
          <g className="fluff-tail-2" style={pivot(262, 244)}>
            <g className="fluff-tail-3" style={pivot(284, 214)}>
              <Fur d={SIT.tail3} />
              <Soft d="M282 182 Q288 194 286 206" />
            </g>
            <Fur d={SIT.tail2} />
            <Soft d="M266 222 Q276 226 280 238" />
          </g>
          <Fur d={SIT.tail1} />
          <Soft d="M232 250 Q244 252 252 260" />
        </g>
      </g>
      <g className="fluff-breath" style={pivot(150, 272)}>
        <Fur d={SIT.footL} />
        <Fur d={SIT.footR} />
        <Fur d={SIT.body} />
        <path fill={SHADE} opacity={0.55} d="M100 262 C120 270 180 270 200 262 C190 268 170 271 150 271 C130 271 110 268 100 262 Z" />
        <path className="th" d={SIT.bib} />
        <Soft d="M140 244 Q146 250 144 258 M160 244 Q154 250 156 258 M92 234 Q104 240 102 260 M208 234 Q196 240 198 260" />
        <Mitten x={117} y={266} />
        <Mitten x={183} y={266} />
        <Head e={e} />
      </g>
    </>
  )
}

/* ---------- Belly up, fast asleep (Lights out) ---------- */

const SLEEP = {
  body: fur(oval(148, 172, 98, 50, -10, 6, 14), { seed: 61, step: 9 }),
  tail1: fur(oval(54, 200, 26, 15, 28, 5, 10), { seed: 62, step: 8 }),
  tail2: fur([[44, 204, 4], [22, 196, 5], [12, 172, 5], [20, 150, 0, 1], [36, 166, 4], [46, 186, 3]], { seed: 63, step: 8 }),
  legL: fur(oval(98, 142, 13, 28, 24, 3, 8), { seed: 64, step: 7 }),
  legR: fur(oval(132, 150, 12, 24, -8, 3, 8), { seed: 65, step: 7 }),
}

function Sleep({ e }: { e: ExpressionDef }) {
  return (
    <>
      <g className="fluff-tail-1" style={pivot(70, 196)}>
        <g className="fluff-tail-2" style={pivot(40, 200)}>
          <Fur d={SLEEP.tail2} />
        </g>
        <Fur d={SLEEP.tail1} />
      </g>
      <g className="fluff-breath-sleep" style={pivot(150, 222)}>
        <Fur d={SLEEP.legL} />
        <Fur d={SLEEP.legR} />
        <Beans x={90} y={118} t="rotate(-24) scale(.95)" />
        <Beans x={130} y={128} t="rotate(6) scale(.85)" />
        <Fur d={SLEEP.body} />
        <Soft d="M110 176 Q122 182 124 192 M150 182 Q160 188 160 198 M186 172 Q194 178 194 188 M74 178 Q82 186 80 196" />
        <PlacedHead e={e} x={238} y={124} s={0.6} r={14} />
        <Mitten x={170} y={150} t="rotate(-35) scale(.72)" />
        <Mitten x={190} y={174} t="rotate(-70) scale(.72)" />
      </g>
    </>
  )
}

/* ---------- Loaf in a sunbeam (The afternoon nap) ---------- */

const LOAF = {
  body: fur(
    [[74, 244, 0, 1], [66, 208, 5], [86, 170, 6], [140, 148, 6], [210, 140, 6], [270, 152, 6], [306, 190, 6],
      [310, 232, 4], [298, 246, 0, 1], [186, 250, 0]],
    { seed: 71, step: 9 },
  ),
  tail1: fur(oval(274, 240, 28, 12, -4, 4, 10), { seed: 72, step: 8 }),
  tail2: fur(oval(232, 245, 26, 11, 2, 4, 10), { seed: 73, step: 8 }),
  tail3: fur(oval(196, 246, 20, 10, 6, 4.5, 10), { seed: 74, step: 7 }),
}

function Loaf({ e }: { e: ExpressionDef }) {
  return (
    <>
      <g className="fluff-breath" style={pivot(190, 250)}>
        <Fur d={LOAF.body} />
        <Soft d="M230 160 Q240 166 240 178 M262 170 Q272 178 270 190 M210 178 Q218 186 216 196" />
      </g>
      <g className="fluff-tail-1" style={pivot(300, 238)}>
        <g className="fluff-tail-2" style={pivot(252, 244)}>
          <g className="fluff-tail-3" style={pivot(214, 246)}>
            <Fur d={LOAF.tail3} />
          </g>
          <Fur d={LOAF.tail2} />
        </g>
        <Fur d={LOAF.tail1} />
      </g>
      <Mitten x={110} y={248} t="scale(.78)" />
      <Mitten x={148} y={249} t="scale(.78)" />
      <PlacedHead e={e} x={130} y={154} s={0.68} />
    </>
  )
}

/* ---------- Play bow (Morning stretch) ---------- */

const STRETCH = {
  body: fur(oval(238, 178, 94, 42, -27, 6, 14), { seed: 81, step: 9 }),
  hindBack: fur(oval(324, 210, 15, 40, 8, 4, 10), { seed: 82, step: 8 }),
  hindFront: fur(oval(302, 214, 18, 40, 3, 4, 10), { seed: 83, step: 8 }),
  armBack: fur(oval(126, 233, 62, 12, -4, 3, 12), { seed: 84, step: 8 }),
  armFront: fur(oval(118, 242, 62, 12, -1, 3, 12), { seed: 85, step: 8 }),
  tail1: fur(oval(330, 104, 15, 27, 10, 5, 10), { seed: 86, step: 8 }),
  tail2: fur(oval(337, 68, 13, 22, 18, 5, 10), { seed: 87, step: 7 }),
  tail3: fur([[334, 52, 4], [340, 28, 4], [350, 12, 0, 1], [358, 30, 4], [352, 52, 4]], { seed: 88, step: 7 }),
}

function Stretch({ e }: { e: ExpressionDef }) {
  return (
    <>
      <g className="fluff-swish" style={pivot(322, 130)}>
        <g className="fluff-tail-1" style={pivot(322, 130)}>
          <g className="fluff-tail-2" style={pivot(332, 84)}>
            <g className="fluff-tail-3" style={pivot(340, 52)}>
              <Fur d={STRETCH.tail3} />
            </g>
            <Fur d={STRETCH.tail2} />
          </g>
          <Fur d={STRETCH.tail1} />
        </g>
      </g>
      <Fur d={STRETCH.hindBack} />
      <Mitten x={326} y={250} t="scale(.8)" />
      <g className="fluff-breath" style={pivot(240, 240)}>
        <Fur d={STRETCH.body} />
        <Soft d="M250 150 Q258 158 256 170 M280 138 Q288 146 286 158 M214 174 Q222 182 220 194" />
      </g>
      <Fur d={STRETCH.hindFront} />
      <Mitten x={302} y={252} t="scale(.9)" />
      <Fur d={STRETCH.armBack} />
      <Mitten x={70} y={234} t="rotate(90) scale(.8)" />
      <Fur d={STRETCH.armFront} />
      <Mitten x={60} y={244} t="rotate(90) scale(.85)" />
      <PlacedHead e={e} x={134} y={178} s={0.62} r={-6} />
    </>
  )
}

/* ---------- Peeking over an edge: the scene draws the edge at y = PEEK_EDGE ---------- */

const PEEK_EDGE = 190
function Peek({ e, uid }: { e: ExpressionDef; uid: string }) {
  const clip = `fluff-peek-${uid}`
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x={-40} y={-80} width={380} height={PEEK_EDGE + 80} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g className="fluff-breath" style={pivot(150, PEEK_EDGE)}>
          <Head e={e} collar={false} />
        </g>
      </g>
      <Mitten x={100} y={PEEK_EDGE + 2} />
      <Mitten x={200} y={PEEK_EDGE + 2} />
    </>
  )
}

/* ---------- The paw on its own, from above: the cursor's swat. White, no pads. ---------- */

const PAW_TOP = fur(
  [[-17, 38, 0, 1], [-20, 20, 1.5], [-23, 0, 2], [-20, -18, 2], [-10, -28, 2], [0, -30, 2], [10, -28, 2], [20, -18, 2],
    [23, 0, 2], [20, 20, 1.5], [17, 38, 0, 1]],
  { seed: 91, step: 6 },
)
function Paw() {
  return (
    <>
      <Fur d={PAW_TOP} />
      <path className="th" d="M-8 -28 Q-9 -22 -7 -15 M0 -29 L0 -16 M8 -28 Q9 -22 7 -15" />
      <path fill={SHADE} opacity={0.6} d="M-15 30 C-6 34 6 34 15 30 L15 36 L-15 36 Z" />
    </>
  )
}

export type Pose = 'sit' | 'sleep' | 'loaf' | 'stretch' | 'peek' | 'head' | 'paw'

export const POSES: Record<Pose, PoseDef> = {
  sit: {
    label: 'Sitting',
    note: 'Front, master pose. Hero by day; Rituals midday (with "Eyeing the yarn").',
    viewBox: '34 22 284 258',
    expression: 'neutral',
    face: true,
    tail: true,
    bell: true,
    base: [150, 274],
    prrr: [240, 52, 20],
    hearts: [252, 84, 1.3],
    render: (e) => <Sit e={e} />,
  },
  sleep: {
    label: 'Lights out',
    note: 'Belly up, fast asleep. Hero and Rituals at night.',
    viewBox: '0 14 320 222',
    expression: 'content',
    face: true,
    tail: true,
    bell: true,
    base: [150, 222],
    prrr: [150, 84, 18],
    hearts: [160, 100, 1.1],
    zzz: [262, 60, 0.9],
    render: (e) => <Sleep e={e} />,
  },
  loaf: {
    label: 'The afternoon nap',
    note: 'Loaf in a sunbeam. Rituals afternoon.',
    viewBox: '50 84 270 172',
    expression: 'content',
    face: true,
    tail: true,
    bell: true,
    base: [190, 250],
    prrr: [214, 108, 18],
    hearts: [226, 124, 1.1],
    zzz: [190, 110, 0.8],
    render: (e) => <Loaf e={e} />,
  },
  stretch: {
    label: 'Morning stretch',
    note: 'Play bow with a yawn. Rituals morning, beside the bowl.',
    viewBox: '36 6 334 256',
    expression: 'yawning',
    face: true,
    tail: true,
    bell: true,
    base: [220, 254],
    prrr: [190, 112, 18],
    hearts: [204, 128, 1.1],
    render: (e) => <Stretch e={e} />,
  },
  peek: {
    label: 'Peeking over an edge',
    note: 'Footer, team portrait, Cloud Loft. The scene draws the edge at y 190.',
    viewBox: '34 24 232 172',
    expression: 'neutral',
    face: true,
    tail: false,
    base: [150, 190],
    prrr: [238, 54, 20],
    hearts: [250, 84, 1.2],
    render: (e, uid) => <Peek e={e} uid={uid} />,
  },
  head: {
    label: 'Head',
    note: 'Mini icon and expressions. Below 64px pass small for the heavier line.',
    viewBox: '34 24 232 212',
    expression: 'neutral',
    face: true,
    tail: false,
    bell: true,
    base: [150, 200],
    prrr: [238, 52, 20],
    hearts: [250, 82, 1.2],
    render: (e) => <Head e={e} />,
  },
  paw: {
    label: 'Paw',
    note: 'From above, for the cursor swat.',
    viewBox: '-32 -36 64 80',
    expression: 'neutral',
    face: false,
    tail: false,
    base: [0, 40],
    render: () => <Paw />,
  },
}
export const POSE_LIST = Object.keys(POSES) as Pose[]
