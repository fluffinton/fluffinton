/**
 * Key poses, each a layered SVG built round the head's 300-unit artboard.
 * Proportions follow the reference art: a big round head on a slim kitten body,
 * long fluffy legs, one plume of a tail that bends as a whole (tail.ts).
 * Placement transforms sit on wrappers; the classed groups inside are what moves.
 */
import type { ReactNode } from 'react'
import type { Expression, ExpressionDef } from './expressions'
import { fur, type Anchor } from './fur'
import { Beans, FUR, Head, HindFoot, Mitten, SHADE, Tail, pivot, strokeFor } from './parts'
import { makeTail, type TailRig } from './tail'

/** Per-instance drawing options (see FluffintonProps). */
export type RenderOptions = { ledge: boolean }

export type PoseDef = {
  label: string
  note: string
  viewBox: string
  expression: Expression
  /** Has a face (expressions apply, blinks, petting reactions). */
  face: boolean
  /** The tail, bent every frame by useMascotLife. */
  tail?: TailRig
  /** Wears the collar with its bell. */
  bell?: boolean
  /** Pivot of the whole body when petted. */
  base: [number, number]
  /** Where the "prrr" puffs, and its size in user units. */
  prrr?: [number, number, number]
  /** Where the hearts rise from when petted, and their scale. */
  hearts?: [number, number, number]
  /** Where the zzz rise from when he sleeps. */
  zzz?: [number, number, number]
  render: (e: ExpressionDef, uid: string, opts: RenderOptions) => ReactNode
}

const Soft = ({ d }: { d: string }) => <path className="th fluff-soft" d={d} />
const mirror = (a: Anchor[]): Anchor[] => a.map(([x, y, l, c]) => [300 - x, y, l, c] as Anchor)
/** Cubic ease, 0 → 1. */
const ease = (u: number) => u * u * (3 - 2 * u)

/** A placed, scaled head that keeps the outline weight. */
function PlacedHead({ e, x, y, s, r = 0 }: { e: ExpressionDef; x: number; y: number; s: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-150 -130)`} style={strokeFor(s)}>
      <Head e={e} />
    </g>
  )
}

/** A furry shape with a fill, its shading clipped inside, then its outline on top. */
function Coat({ d, shade, id, line = 'ln' }: { d: string; shade?: string; id: string; line?: string }) {
  return (
    <>
      <path fill={FUR} d={d} />
      {shade && (
        <>
          <clipPath id={id}>
            <path d={d} />
          </clipPath>
          <path fill={SHADE} d={shade} clipPath={`url(#${id})`} />
        </>
      )}
      <path className={line} fill="none" d={d} />
    </>
  )
}

/* ---------- Sitting, front: the master pose ---------- */

const SIT = {
  tail: makeTail({
    x: 198,
    y: 287,
    length: 148,
    rest: (u) => 5 - 122 * ease(u) - 22 * u ** 4,
    width: (u) => (u < 0.55 ? 6 + 14 * Math.sin(((u / 0.55) * Math.PI) / 2) : 20 - 13 * ((u - 0.55) / 0.45) ** 1.5),
    locks: [6, 8],
    shadeSide: 1,
    sway: 13,
    period: 4.6,
    seed: 41,
  }),
  body: fur(
    [
      [100, 196, 0],
      [95, 214, 3],
      [93, 232, 3],
      [90, 250, 3],
      [84, 266, 3],
      [83, 282, 1],
      [90, 293, 0, 1],
      [150, 297, 0],
      [210, 293, 0, 1],
      [217, 282, 1],
      [216, 266, 3],
      [210, 250, 3],
      [207, 232, 3],
      [205, 214, 3],
      [200, 196, 0],
      [150, 188, 0],
    ],
    { seed: 51, step: 11 },
  ),
  legL: fur(
    [
      [112, 222, 0],
      [109, 248, 3.5],
      [110, 270, 2.5],
      [112, 290, 0, 1],
      [134, 290, 0, 1],
      [136, 270, 0],
      [137, 248, 0],
      [136, 222, 0],
    ],
    { seed: 52, step: 9 },
  ),
  legR: fur(
    mirror([
      [112, 222, 0],
      [109, 248, 3.5],
      [110, 270, 2.5],
      [112, 290, 0, 1],
      [134, 290, 0, 1],
      [136, 270, 0],
      [137, 248, 0],
      [136, 222, 0],
    ]),
    { seed: 53, step: 9 },
  ),
  bib: fur(
    [
      [101, 206, 3],
      [108, 222, 4],
      [120, 234, 5],
      [135, 241, 5],
      [150, 244, 5],
      [165, 241, 5],
      [180, 234, 5],
      [192, 222, 4],
      [199, 206, 3],
    ],
    { closed: false, out: -1, seed: 54, step: 13 },
  ),
}

function Sit({ e, uid }: { e: ExpressionDef; uid: string }) {
  return (
    <>
      <Tail rig={SIT.tail} />
      <g className="fluff-breath" style={pivot(150, 296)}>
        <Coat
          d={SIT.body}
          id={`${uid}-body`}
          shade="M60 280 C110 290 190 290 240 280 L240 320 L60 320 Z M60 230 C80 236 86 256 84 300 L40 300 Z M240 230 C220 236 214 256 216 300 L260 300 Z"
        />
        <path className="th" d="M97 250 C104 258 106 272 103 290 M203 250 C196 258 194 272 197 290" />
        <HindFoot x={96} y={293} />
        <HindFoot x={204} y={293} />
        <Coat d={SIT.legL} id={`${uid}-leg-l`} shade="M108 278 L140 278 L140 300 L108 300 Z" />
        <Coat d={SIT.legR} id={`${uid}-leg-r`} shade="M160 278 L192 278 L192 300 L160 300 Z" />
        <Mitten x={123} y={290} />
        <Mitten x={177} y={290} />
        {/* Chest ruff: white over the leg tops, its locks outlined finely. */}
        <path fill={FUR} d={`${SIT.bib} L199 196 L101 196 Z`} />
        <path className="th" d={SIT.bib} />
        <Soft d="M128 214 Q134 222 132 232 M172 214 Q166 222 168 232 M150 222 Q152 230 150 238 M143 254 Q146 262 144 272 M157 254 Q154 262 156 272" />
        <Head e={e} />
      </g>
    </>
  )
}

/* ---------- Belly up, fast asleep (Lights out) ---------- */

const SLEEP = {
  tail: makeTail({
    x: 82,
    y: 182,
    length: 100,
    rest: (u) => 172 + 88 * ease(u),
    width: (u) => (u < 0.5 ? 5 + 10 * Math.sin(((u / 0.5) * Math.PI) / 2) : 15 - 8 * ((u - 0.5) / 0.5) ** 1.6),
    locks: [5, 5],
    shadeSide: -1,
    sway: 4,
    period: 7.5,
    seed: 61,
  }),
  body: fur(
    [
      [212, 132, 0],
      [180, 124, 4],
      [146, 127, 5],
      [114, 135, 5],
      [88, 146, 4],
      [68, 164, 3],
      [72, 184, 2],
      [108, 192, 2],
      [150, 190, 2],
      [190, 180, 2],
      [214, 164, 0],
      [222, 146, 0],
    ],
    { seed: 62, step: 11 },
  ),
  // Hind legs flopped up, soles to the sky: thick and fluffy, widest where they leave the belly.
  legL: fur(
    [
      [114, 154, 0],
      [106, 134, 2.5],
      [98, 116, 0, 1],
      [76, 114, 0, 1],
      [76, 132, 3.5],
      [82, 150, 3.5],
      [90, 162, 0],
    ],
    {
      seed: 63,
      step: 8,
    },
  ),
  legR: fur(
    [
      [142, 150, 0],
      [144, 134, 2.5],
      [146, 122, 0, 1],
      [126, 122, 0, 1],
      [120, 136, 3],
      [116, 152, 0],
    ],
    {
      seed: 64,
      step: 8,
    },
  ),
  // Front legs folded on his chest, the paws hanging from bent wrists.
  armA: fur(
    [
      [214, 152, 0],
      [196, 138, 2],
      [176, 126, 2],
      [166, 118, 0, 1],
      [156, 126, 0, 1],
      [170, 138, 2],
      [192, 156, 0],
    ],
    {
      seed: 65,
      step: 7,
    },
  ),
  armB: fur(
    [
      [208, 174, 0],
      [190, 164, 2],
      [172, 154, 0, 1],
      [164, 162, 0, 1],
      [184, 172, 2],
      [198, 182, 0],
    ],
    {
      seed: 66,
      step: 7,
    },
  ),
}

function Sleep({ e, uid }: { e: ExpressionDef; uid: string }) {
  return (
    <>
      <Tail rig={SLEEP.tail} />
      <g className="fluff-breath-sleep" style={pivot(150, 196)}>
        <Coat d={SLEEP.body} id={`${uid}-body`} shade="M50 172 C90 186 160 186 226 160 L240 220 L40 220 Z" />
        <Soft d="M120 150 Q126 158 124 168 M150 146 Q156 154 154 164 M178 140 Q184 148 182 158 M96 158 Q102 166 100 176" />
        <Coat d={SLEEP.legL} id={`${uid}-leg-l`} />
        <Beans x={85} y={104} t="rotate(-12) scale(.92)" />
        <Coat d={SLEEP.legR} id={`${uid}-leg-r`} />
        <Beans x={138} y={112} t="rotate(10) scale(.84)" />
        <Coat d={SLEEP.armB} id={`${uid}-arm-b`} />
        <Mitten x={163} y={167} t="rotate(30) scale(.6)" />
        <Coat d={SLEEP.armA} id={`${uid}-arm-a`} />
        <Mitten x={153} y={129} t="rotate(50) scale(.62)" />
        <PlacedHead e={e} x={240} y={124} s={0.6} r={16} />
      </g>
    </>
  )
}

/* ---------- Loaf in a sunbeam (The afternoon nap) ---------- */

const LOAF = {
  tail: makeTail({
    x: 262,
    y: 244,
    length: 88,
    rest: (u) => 184 + 24 * u ** 2.5,
    width: (u) => (u < 0.4 ? 5 + 6 * Math.sin(((u / 0.4) * Math.PI) / 2) : 11 - 5 * ((u - 0.4) / 0.6) ** 1.6),
    locks: [3.5, 4.5],
    shadeSide: -1,
    sway: 3.5,
    period: 6.8,
    seed: 71,
  }),
  body: fur(
    [
      [100, 250, 0, 1],
      [94, 220, 3],
      [106, 192, 4],
      [142, 174, 4],
      [192, 168, 4],
      [238, 172, 4],
      [266, 190, 4],
      [274, 220, 3],
      [268, 248, 0, 1],
      [186, 252, 0],
    ],
    { seed: 72, step: 11 },
  ),
}

function Loaf({ e, uid }: { e: ExpressionDef; uid: string }) {
  return (
    <>
      <g className="fluff-breath" style={pivot(190, 252)}>
        <Coat d={LOAF.body} id={`${uid}-body`} shade="M60 236 C140 246 240 246 310 230 L310 270 L60 270 Z" />
        <Soft d="M216 184 Q224 192 222 202 M244 190 Q252 198 250 208 M196 192 Q204 200 202 210" />
      </g>
      <Tail rig={LOAF.tail} />
      <Mitten x={110} y={250} t="scale(.78)" />
      <Mitten x={146} y={251} t="scale(.78)" />
      <PlacedHead e={e} x={126} y={164} s={0.66} />
    </>
  )
}

/* ---------- Play bow (Morning stretch) ---------- */

const STRETCH = {
  tail: makeTail({
    x: 316,
    y: 140,
    length: 112,
    rest: (u) => -78 - 62 * ease(u),
    width: (u) => (u < 0.5 ? 5 + 11 * Math.sin(((u / 0.5) * Math.PI) / 2) : 16 - 9 * ((u - 0.5) / 0.5) ** 1.6),
    locks: [5, 6],
    shadeSide: 1,
    sway: 10,
    period: 4.2,
    seed: 81,
  }),
  body: fur(
    [
      [150, 212, 0],
      [168, 198, 3],
      [206, 178, 4],
      [246, 156, 4],
      [282, 136, 3],
      [306, 126, 3],
      [328, 132, 3],
      [338, 158, 2],
      [336, 196, 2],
      [330, 222, 0],
      [332, 246, 0, 1],
      [310, 248, 0, 1],
      [308, 224, 0],
      [300, 206, 0],
      [276, 196, 2],
      [238, 208, 3],
      [204, 228, 3],
      [172, 246, 0],
      [148, 240, 0],
    ],
    { seed: 82, step: 11 },
  ),
  // Forelegs stretched out along the ground, toes forward; the far one a little higher and shorter.
  armBack: fur(
    [
      [184, 226, 0],
      [156, 226, 2.5],
      [126, 228, 2.5],
      [102, 230, 2],
      [88, 230, 0],
      [78, 231, 0],
      [70, 234, 0],
      [67, 239, 0],
      [70, 244, 0],
      [76, 246, 0, 1],
      [104, 246, 0],
      [144, 246, 0],
      [184, 244, 0],
    ],
    { seed: 83, step: 10 },
  ),
  armFront: fur(
    [
      [184, 236, 0],
      [156, 236, 2.5],
      [124, 238, 2.5],
      [98, 240, 2],
      [80, 240, 0],
      [68, 240, 0],
      [58, 243, 0],
      [54, 248, 0],
      [57, 253, 0],
      [63, 255, 0, 1],
      [96, 255, 0],
      [140, 255, 0],
      [184, 253, 0],
    ],
    { seed: 84, step: 10 },
  ),
}

function Stretch({ e, uid }: { e: ExpressionDef; uid: string }) {
  return (
    <>
      <Tail rig={STRETCH.tail} />
      <HindFoot x={340} y={250} />
      <g className="fluff-breath" style={pivot(240, 250)}>
        <Coat d={STRETCH.body} id={`${uid}-body`} shade="M150 236 C200 222 260 204 306 204 L340 260 L140 260 Z" />
        <Soft d="M262 152 Q270 160 268 172 M226 176 Q234 184 232 196" />
      </g>
      <HindFoot x={321} y={248} />
      <Coat d={STRETCH.armBack} id={`${uid}-arm-b`} />
      <path className="th" d="M73.5 246 C72 243 72.4 240 74.4 237.6" />
      <Coat d={STRETCH.armFront} id={`${uid}-arm-f`} />
      <path
        className="th"
        d="M60.5 254.5 C58.8 251.4 59.2 248.2 61.2 245.6 M66.8 255 C65.2 251.6 65.6 248.4 67.6 245.8"
      />
      <g fill="var(--fluff-nose)" opacity={0.85}>
        <ellipse cx={57.6} cy={251.6} rx={1.3} ry={2.2} />
        <ellipse cx={63.6} cy={253.8} rx={1.9} ry={1.1} />
      </g>
      <PlacedHead e={e} x={130} y={182} s={0.62} r={-6} />
    </>
  )
}

/* ---------- Peeking over an edge: the scene draws the edge at y = PEEK_EDGE ---------- */

/** Where the edge he peeks over crosses the drawing (just under his mouth), in head units. */
export const PEEK_EDGE = 192
function Peek({ e, uid, ledge }: { e: ExpressionDef; uid: string; ledge: boolean }) {
  // Without a ledge the scene brings its own edge and paws; his chin and collar show through it.
  if (!ledge)
    return (
      <g className="fluff-breath" style={pivot(150, PEEK_EDGE)}>
        <Head e={e} />
      </g>
    )
  const clip = `${uid}-peek`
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
      <Mitten x={104} y={PEEK_EDGE + 2} />
      <Mitten x={196} y={PEEK_EDGE + 2} />
    </>
  )
}

/* ---------- The paw on its own, from above: the cursor's swat. White, no pads. ---------- */

const PAW_PARTS = (
  <>
    <path d="M-17 18 C-20 10 -21 4 -20 -2 C-18 -10 -10 -14 0 -14 C10 -14 18 -10 20 -2 C21 4 20 10 17 18 C10 24 -10 24 -17 18 Z" />
    <circle cx={-13} cy={-12} r={7} />
    <circle cx={-4.6} cy={-18.5} r={7.6} />
    <circle cx={4.6} cy={-18.5} r={7.6} />
    <circle cx={13} cy={-12} r={7} />
  </>
)
function Paw() {
  return (
    <>
      {/* Doubled outline under a plain fill: only the silhouette keeps its line. */}
      <g className="ln ln-double" fill="none">
        {PAW_PARTS}
      </g>
      <g fill={FUR}>{PAW_PARTS}</g>
      <path className="th" d="M-9 -10.5 Q-9.6 -14.5 -8.8 -18 M0 -13 L0 -20 M9 -10.5 Q9.6 -14.5 8.8 -18" />
      <path fill={SHADE} d="M-15 14 C-6 19 6 19 15 14 C11 21 -11 21 -15 14 Z" />
    </>
  )
}

export type Pose = 'sit' | 'sleep' | 'loaf' | 'stretch' | 'peek' | 'head' | 'paw'

export const POSES: Record<Pose, PoseDef> = {
  sit: {
    label: 'Sitting',
    note: 'Front, master pose. Hero by day; Rituals midday (with "Eyeing the yarn").',
    viewBox: '30 18 288 284',
    expression: 'neutral',
    face: true,
    tail: SIT.tail,
    bell: true,
    base: [150, 296],
    prrr: [236, 48, 20],
    hearts: [250, 80, 1.3],
    render: (e, uid) => <Sit e={e} uid={uid} />,
  },
  sleep: {
    label: 'Lights out',
    note: 'Belly up, fast asleep. Rituals at night.',
    viewBox: '-8 30 336 182',
    expression: 'content',
    face: true,
    tail: SLEEP.tail,
    bell: true,
    base: [150, 196],
    prrr: [150, 90, 18],
    hearts: [160, 104, 1.1],
    zzz: [270, 60, 0.9],
    render: (e, uid) => <Sleep e={e} uid={uid} />,
  },
  loaf: {
    label: 'The afternoon nap',
    note: 'Loaf in a sunbeam. Hero at night; Rituals afternoon.',
    viewBox: '44 92 246 166',
    expression: 'content',
    face: true,
    tail: LOAF.tail,
    bell: true,
    base: [190, 252],
    prrr: [214, 112, 18],
    hearts: [226, 128, 1.1],
    zzz: [186, 112, 0.8],
    render: (e, uid) => <Loaf e={e} uid={uid} />,
  },
  stretch: {
    label: 'Morning stretch',
    note: 'Play bow with a yawn. Rituals morning, beside the bowl.',
    viewBox: '36 10 334 254',
    expression: 'yawning',
    face: true,
    tail: STRETCH.tail,
    bell: true,
    base: [220, 254],
    prrr: [196, 116, 18],
    hearts: [208, 132, 1.1],
    render: (e, uid) => <Stretch e={e} uid={uid} />,
  },
  peek: {
    label: 'Peeking over an edge',
    note: 'Footer, team portrait, Cloud Loft. The scene draws the edge at y 192.',
    viewBox: '34 22 232 176',
    expression: 'neutral',
    face: true,
    base: [150, 192],
    prrr: [238, 52, 20],
    hearts: [250, 82, 1.2],
    zzz: [222, 70, 0.8],
    render: (e, uid, { ledge }) => <Peek e={e} uid={uid} ledge={ledge} />,
  },
  head: {
    label: 'Head',
    note: 'Mini icon and expressions. Below 64px pass small for the heavier line.',
    viewBox: '34 22 232 218',
    expression: 'neutral',
    face: true,
    bell: true,
    base: [150, 200],
    prrr: [238, 50, 20],
    hearts: [250, 80, 1.2],
    render: (e) => <Head e={e} />,
  },
  paw: {
    label: 'Paw',
    note: 'From above, for the cursor swat.',
    viewBox: '-30 -32 60 60',
    expression: 'neutral',
    face: false,
    base: [0, 22],
    render: () => <Paw />,
  },
}
export const POSE_LIST = Object.keys(POSES) as Pose[]
