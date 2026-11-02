/**
 * Fluffinton's parts, drawn on a 300-unit head artboard (centre x 150, neck at 150, 196).
 * Proportions follow the reference art: a big round head, wide-set eyes, wispy tufts
 * everywhere (see fur.ts), a grey collar with a pink bell.
 *
 * Animated groups never carry a transform attribute (CSS transform would replace it):
 * placement lives on a wrapper, motion on the group inside it.
 */
import type { CSSProperties } from 'react'
import type { EyeSet, ExpressionDef, MouthSet } from './expressions'
import { fur, type Anchor } from './fur'

/** transform-origin at a pivot, in the group's own user units. */
export const pivot = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` })

/** Stroke compensation for a group drawn at `scale`, so lines keep their weight. */
export const strokeFor = (scale: number) => ({ '--fluff-k': 1 / scale }) as CSSProperties

export const FUR = 'var(--fluff-fur)'
export const SHADE = 'var(--fluff-fur-shadow)'
const LINE = 'var(--fluff-line)'

/* ---------- Ears ---------- */

const EAR = fur(
  [[124, 60, 0, 1], [100, 44, 0], [70, 32, 0, 1], [63, 50, 1.5], [57, 72, 3.5], [52, 94, 5], [54, 112, 0, 1], [96, 96, 0]],
  { seed: 11, step: 7 },
)
const EAR_PINK = fur([[114, 65, 0, 1], [94, 53, 0], [75, 44, 0, 1], [69, 64, 0], [65, 96, 0, 1], [100, 86, 0]], { seed: 12 })
const EAR_TUFT_ANCHORS: Anchor[] = [[61, 84, 4], [72, 70, 8], [88, 64, 8], [112, 72, 4]]
const EAR_TUFT_EDGE = fur(EAR_TUFT_ANCHORS, { closed: false, seed: 13, step: 6, droop: -0.3 })

function EarArt() {
  return (
    <>
      <path className="ln" fill={FUR} d={EAR} />
      <path fill="var(--fluff-ear)" d={EAR_PINK} />
      {/* White fluff inside the ear, its tufts reaching for the tip. */}
      <path fill={FUR} d={`${EAR_TUFT_EDGE} L106 102 L58 106 Z`} />
      <path className="th" d={EAR_TUFT_EDGE} />
    </>
  )
}

/**
 * Ear: flick (random) > listen (random swivel) > relax (petting) > expression angle > art.
 * The right ear is the left one mirrored about the head's centre line.
 */
function Ear({ side, angle }: { side: 'l' | 'r'; angle: number }) {
  const px = side === 'l' ? 92 : 208
  const o = pivot(px, 100)
  return (
    <g className={`fluff-ear fluff-ear-${side}`} style={o}>
      <g className="fluff-ear-listen" style={o}>
        <g className="fluff-ear-relax" style={o}>
          <g className="fluff-ear-pose" style={{ ...o, transform: `rotate(${angle}deg)` }}>
            {side === 'l' ? (
              <EarArt />
            ) : (
              <g transform="matrix(-1 0 0 1 300 0)">
                <EarArt />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  )
}

/* ---------- Head ---------- */

/** Crown to cheeks, clockwise from the lower-left cheek. The chin closes it. */
const HEAD_RIM: Anchor[] = [
  [84, 190, 6], [64, 178, 9], [50, 160, 10], [46, 140, 9], [50, 118, 4], [60, 96, 2], [80, 72, 2], [112, 56, 3],
  [150, 50, 4.5], [188, 56, 3], [220, 72, 2], [240, 96, 2], [250, 118, 4], [254, 140, 9], [250, 160, 10],
  [236, 178, 9], [216, 190, 6],
]
const CHIN: Anchor[] = [[216, 190, 3], [186, 200, 3.5], [150, 204, 3.5], [114, 200, 3.5], [84, 190, 3]]
const HEAD_LINE = fur(HEAD_RIM, { closed: false, seed: 21, step: 8 })
const CHIN_LINE = fur(CHIN, { closed: false, seed: 22, step: 7 })
const HEAD_FILL = `${HEAD_LINE}${fur(CHIN, { closed: false, seed: 22, step: 7, move: false })} Z`
/** Fur flow on the cheeks and crown. */
const HEAD_MARKS =
  'M60 150 Q66 156 64 164 M70 168 Q76 172 76 180 M240 150 Q234 156 236 164 M230 168 Q224 172 224 180 M140 62 Q144 68 142 74 M160 62 Q156 68 158 74'

function HeadShape() {
  return (
    <>
      <path fill={FUR} d={HEAD_FILL} />
      <path className="ln" fill="none" d={HEAD_LINE} />
      <path className="th" d={CHIN_LINE} />
      <path className="th fluff-soft" d={HEAD_MARKS} />
    </>
  )
}

/* Eyes: hazel is his right eye, so it sits on the viewer's left. Never swap. */
const EYE = { l: { x: 115, iris: 'var(--fluff-eye-hazel)' }, r: { x: 185, iris: 'var(--fluff-eye-sky)' } } as const
const EYE_Y = 130
const RX = 20.5
const RY = 22

function Pupil({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return (
    <g className="fluff-look">
      <ellipse className="fluff-pupil" cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--fluff-pupil)" />
      <circle cx={cx - rx * 0.36} cy={cy - ry * 0.42} r={rx * 0.42} fill={FUR} />
      <circle cx={cx + rx * 0.42} cy={cy + ry * 0.4} r={rx * 0.17} fill={FUR} />
    </g>
  )
}

function Eye({ side, set }: { side: 'l' | 'r'; set: EyeSet }) {
  const { x, iris } = EYE[side]
  const out = side === 'l' ? -1 : 1 // towards the cheek
  let body
  if (set === 'happy') {
    body = <path className="ln ln-heavy" fill="none" d="M-15 6 C-10 -9 10 -9 15 6" />
  } else {
    const big = set === 'curious'
    const pupil =
      set === 'down'
        ? { cx: -out * 2, cy: 7, rx: 13, ry: 13.5 }
        : set === 'meh'
          ? { cx: -out * 1.5, cy: 5, rx: 12.5, ry: 13 }
          : big
            ? { cx: -out * 1.5, cy: -1, rx: 16.5, ry: 18 }
            : { cx: -out * 2.5, cy: 1, rx: 14.5, ry: 16 }
    body = (
      <>
        {/* The little lash flick at the outer corner. */}
        <path fill={LINE} d={`M${out * 15} -15 Q${out * 23} -18 ${out * 27} -23 Q${out * 25} -13 ${out * 19} -8 Z`} />
        <ellipse className="ln" cx={0} cy={0} rx={RX} ry={RY} fill={iris} />
        <Pupil {...pupil} />
        {/* Heavier upper lid, as inked. */}
        <path className="ln ln-heavy" fill="none" d={`M${-RX + 1} -6 C${-RX + 4} -27 ${RX - 4} -27 ${RX - 1} -6`} />
        {set === 'sleepy' && (
          <>
            <path fill={FUR} d={`M-24 2 C-24 -34 24 -34 24 2 C12 -3 -12 -3 -24 2 Z`} />
            <path className="ln ln-heavy" fill="none" d="M-21 1 C-10 -4 10 -4 21 1" />
          </>
        )}
        {set === 'meh' && (
          <>
            <path fill={FUR} d="M-25 -4 L-25 -34 L25 -34 L25 -4 Z" />
            <path className="ln ln-heavy" fill="none" d="M-21 -4 L21 -4" />
          </>
        )}
      </>
    )
  }
  // Pivot a little below centre: the upper lid travels further than the lower.
  return (
    <g className={`fluff-eye fluff-eye-${side}`} style={pivot(x, EYE_Y + 8)}>
      <g transform={`translate(${x} ${EYE_Y})`}>{body}</g>
    </g>
  )
}

const TONGUE = (
  <>
    <path className="th" fill="var(--fluff-mouth)" d="M144 164 C143 174 157 174 156 164 Z" />
    <path className="th fluff-soft" d="M150 166 L150 170" />
  </>
)

function Mouth({ set }: { set: MouthSet }) {
  const w = 'M150 156 L150 161 M150 161 C148 168 138 170 132 166 C129 164 127 162 126 160 M150 161 C152 168 162 170 168 166 C171 164 173 162 174 160'
  switch (set) {
    case 'smile':
      return (
        <>
          {TONGUE}
          <path className="ln" fill="none" d={w} />
        </>
      )
    case 'small':
      return <path className="ln" fill="none" d={w} />
    case 'open':
      return (
        <>
          <path className="ln" fill="none" d="M150 156 L150 160" />
          <path className="ln" fill={LINE} d="M134 161 C136 182 164 182 166 161 C158 165 142 165 134 161 Z" />
          <path fill="var(--fluff-mouth)" d="M140 174 C143 166 157 166 160 174 C155 179 145 179 140 174 Z" />
        </>
      )
    case 'flat':
      return <path className="ln" fill="none" d="M150 156 L150 162 M138 165 C144 163 156 163 162 165" />
    case 'o':
      return (
        <>
          <path className="ln" fill="none" d="M150 156 L150 160" />
          <ellipse className="ln" cx={150} cy={167} rx={4.5} ry={5.5} fill="var(--fluff-mouth)" />
        </>
      )
    case 'yawn':
      return (
        <>
          <path className="ln" fill={LINE} d="M136 159 C134 190 166 190 164 159 C158 155 142 155 136 159 Z" />
          <path fill="var(--fluff-mouth)" d="M140 179 C143 170 157 170 160 179 C155 185 145 185 140 179 Z" />
          <path className="th" style={{ stroke: FUR }} d="M141 161 L143 166 M159 161 L157 166" />
        </>
      )
  }
}

/** Grey collar under the chin. The bell is separate so it can hang in front of the fur. */
function CollarBand() {
  return (
    <path
      className="ln"
      fill="var(--fluff-collar)"
      d="M98 194 C122 210 178 210 202 194 L204 203 C180 220 120 220 96 203 Z"
    />
  )
}

/** The bell: touch it with the cursor and it rings (useMascotLife). */
function Bell() {
  return (
    <g className="fluff-bell" style={pivot(150, 211)}>
      <circle cx={150} cy={222} r={14} fill="transparent" />
      <circle className="th" cx={150} cy={211.5} r={2.6} fill="var(--fluff-collar)" />
      <circle className="ln" cx={150} cy={222} r={8.5} fill="var(--fluff-nose)" />
      <path className="th" d="M141.8 221 C146 223 154 223 158.2 221" />
      <path className="th" d="M150 225 L150 229" />
      <circle cx={150} cy={225} r={1.7} fill={LINE} />
      <ellipse cx={146.5} cy={217.5} rx={2.4} ry={1.6} fill={FUR} opacity={0.75} />
    </g>
  )
}

/**
 * The whole head (centre 150, 128; neck pivot 150, 196).
 * follow (pointer and glances, JS spring) > drift (idle) > tilt (expression) > ears, skull, face.
 * The face sits on its own layer that slides further than the skull: a cheap 3D turn.
 */
export function Head({ e, collar = true }: { e: ExpressionDef; collar?: boolean }) {
  return (
    <g className="fluff-head fluff-follow" style={pivot(150, 196)}>
      <g className="fluff-drift" style={pivot(150, 196)}>
        <g className="fluff-tilt" style={{ ...pivot(150, 196), transform: `rotate(${e.tilt}deg)` }}>
          {collar && <CollarBand />}
          <g className="fluff-ears">
            <Ear side="l" angle={e.ears[0]} />
            <Ear side="r" angle={e.ears[1]} />
          </g>
          <HeadShape />
          <g className="fluff-face">
            <ellipse cx={150} cy={142} rx={10} ry={8} fill={SHADE} opacity={0.6} />
            <path
              className="wh"
              d="M112 150 Q92 145 70 146 M112 155 Q92 155 68 159 M113 160 Q95 165 74 172 M188 150 Q208 145 230 146 M188 155 Q208 155 232 159 M187 160 Q205 165 226 172"
            />
            <g className="fluff-eyes-open" style={pivot(150, EYE_Y + 8)}>
              <Eye side="l" set={e.eyes} />
              <Eye side="r" set={e.eyes} />
            </g>
            <g className="fluff-eyes-shut">
              <path className="ln ln-heavy" fill="none" d="M99 128 Q115 142 131 128 M169 128 Q185 142 201 128" />
              <path className="th" d="M99 128 L94 125 M201 128 L206 125" />
            </g>
            <Mouth set={e.mouth} />
            <path
              className="ln"
              fill="var(--fluff-nose)"
              d="M140 146 C139 141 161 141 160 146 C159 151 154 155 150 156 C146 155 141 151 140 146 Z"
            />
            <ellipse cx={146} cy={145} rx={3} ry={1.6} fill={FUR} opacity={0.7} />
          </g>
          {collar && <Bell />}
        </g>
      </g>
    </g>
  )
}

/* ---------- Paws ---------- */

const MITTEN = fur(
  [[-21, 0, 0, 1], [-21, -9, 1.5], [-13, -19, 2.5], [0, -22, 2.5], [13, -19, 2.5], [21, -9, 1.5], [21, 0, 0, 1], [0, 3, 0]],
  { seed: 31, step: 6 },
)

/** Front paw from the front, toes down; (x, y) is the middle of its sole. */
export function Mitten({ x, y, t = '' }: { x: number; y: number; t?: string }) {
  return (
    <g transform={`translate(${x} ${y}) ${t}`}>
      <path className="ln" fill={FUR} d={MITTEN} />
      <path className="th" d="M-6.5 1 L-6.5 -6 M6.5 1 L6.5 -6" />
    </g>
  )
}

const SOLE = fur(
  [[-14, 4, 1.5], [-16, -8, 2], [-8, -18, 2], [4, -19, 2], [14, -12, 2], [15, 2, 1.5], [6, 13, 0], [-6, 13, 0]],
  { seed: 33, step: 6 },
)

/** A paw turned up to show its beans (asleep, or reaching). */
export function Beans({ x, y, t = '' }: { x: number; y: number; t?: string }) {
  return (
    <g transform={`translate(${x} ${y}) ${t}`}>
      <path className="ln" fill={FUR} d={SOLE} />
      <g fill="var(--fluff-nose)">
        <path d="M-6 6 C-7 0 7 0 6 6 C5 10 -5 10 -6 6 Z" />
        <ellipse cx={-8.5} cy={-3} rx={2.6} ry={3.2} />
        <ellipse cx={-3} cy={-8} rx={2.6} ry={3.2} />
        <ellipse cx={3.5} cy={-8} rx={2.6} ry={3.2} />
        <ellipse cx={8.5} cy={-2.5} rx={2.6} ry={3.2} />
      </g>
    </g>
  )
}

/** zzz, drifting up from (x, y). */
export function Zzz({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke="var(--fluff-note)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="fluff-z">
        <path d="M0 0 H10 L0 10 H10" />
      </g>
      <g className="fluff-z">
        <path d="M16 -18 H30 L16 -4 H30" />
      </g>
      <g className="fluff-z">
        <path d="M38 -42 H56 L38 -24 H56" />
      </g>
    </g>
  )
}

/** Little hearts that float up when he is petted. */
export function Hearts({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  const heart = 'M0 4 C-7 -1 -7 -8 -2.5 -8 C-1 -8 0 -7 0 -5.5 C0 -7 1 -8 2.5 -8 C7 -8 7 -1 0 4 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="var(--fluff-heart)">
      <g className="fluff-heart">
        <path d={heart} />
      </g>
      <g transform="translate(-26 18)">
        <g className="fluff-heart">
          <path d={heart} transform="scale(.75)" />
        </g>
      </g>
      <g transform="translate(14 22)">
        <g className="fluff-heart">
          <path d={heart} transform="scale(.6)" />
        </g>
      </g>
    </g>
  )
}
