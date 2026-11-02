/**
 * Fluffinton's parts, on a 300-unit head artboard (centre x 150, eyes on y 130, neck pivot 150, 200).
 * His head is the logo itself: its layers live once per page in the logo sprite (LogoSprite, ids
 * tagged by scripts/brand-assets.mjs) and in MascotSprite, and every cat draws them with <use>,
 * placed by LOGO_TO_HEAD (logo-face.ts). The body, paws, collar and bell are drawn here to match.
 *
 * Animated groups never carry a transform attribute (CSS transform would replace it):
 * placement lives on a wrapper, motion on the group inside it.
 */
import type { CSSProperties } from 'react'
import type { EyeSet, ExpressionDef, MouthSet } from './expressions'
import { fur } from './fur'
import { LOGO_TO_HEAD, PUPILS, WHISKERS } from './logo-face'
import type { TailRig } from './tail'

/** transform-origin at a pivot, in the group's own user units. */
export const pivot = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` })

/** Stroke compensation for a group drawn at `scale`, so lines keep their weight. */
export const strokeFor = (scale: number) => ({ '--fluff-k': 1 / scale }) as CSSProperties

export const FUR = 'var(--fluff-fur)'
export const SHADE = 'var(--fluff-fur-shadow)'
const LINE = 'var(--fluff-line)'
const PINK = 'var(--fluff-nose)'

/* ---------- Head: the logo's ---------- */

/** One of the logo sprite's layers, in logo units (wrap in <g transform={LOGO_TO_HEAD}>). */
const Layer = ({ id }: { id: string }) => <use href={`#logo-${id}`} />

/**
 * An ear: the skull's own, cut along its base (MascotSprite). flick (random) > listen (swivel) >
 * relax (petting) > expression, each a shear about the ear's hinge (globals.css), outward by `angle`.
 */
function Ear({ side, angle }: { side: 'l' | 'r'; angle: number }) {
  const out = Math.abs(angle)
  const pose = { '--ear-skew': `calc(var(--s) * ${out}deg)`, '--ear-squash': 1 - out * 0.006 } as CSSProperties
  return (
    <g className={`fluff-ear fluff-ear-${side}`}>
      <g className="fluff-ear-listen">
        <g className="fluff-ear-relax">
          <g className="fluff-ear-pose" style={pose}>
            <use href="#fluff-skull" clipPath={`url(#fluff-clip-ear-${side})`} />
          </g>
        </g>
      </g>
    </g>
  )
}

/* Eyes: the logo's own. Hazel is his right eye, so it sits on the viewer's left (the logo has it right). */
const EYE = { l: { x: 116, iris: 'var(--fluff-eye-hazel)' }, r: { x: 184, iris: 'var(--fluff-eye-sky)' } } as const
const EYE_Y = 130
/** Where the pupils rest for an expression (head units) and how big they are. */
const GAZE: Partial<Record<EyeSet, { dy: number; size: number }>> = {
  down: { dy: 2.6, size: 0.94 },
  meh: { dy: 1.6, size: 0.96 },
  curious: { dy: -0.6, size: 1.08 },
}

function Eye({ side, set }: { side: 'l' | 'r'; set: EyeSet }) {
  const { x, iris } = EYE[side]
  let body
  if (set === 'happy') {
    body = (
      <g transform={`translate(${x} ${EYE_Y})`}>
        <path className="ln ln-heavy" fill="none" d="M-13 5 C-8 -8 8 -8 13 5" />
      </g>
    )
  } else {
    /*
     * The logo's pupil is part of its dark eye shape, so the eye is rebuilt to let it move: the logo's
     * outline and lash, then inside the opening (its iris crescent plus the pupil it wraps) the iris
     * colour, and a pupil with the logo's highlights that slides toward the pointer (--fluff-look).
     * At rest it lands exactly on the logo's own. Sleepy and unimpressed lower a lid over it.
     */
    const p = PUPILS[side]
    const gaze = GAZE[set] ?? { dy: 0, size: 1 }
    body = (
      <>
        <g transform={LOGO_TO_HEAD}>
          <Layer id={`eye-${side}-dark`} />
        </g>
        <g clipPath={`url(#fluff-clip-eye-${side})`}>
          <rect x={p.cx - 20} y={p.cy - 20} width={40} height={40} fill={iris} />
          <g className="fluff-look">
            <g transform={gaze.dy ? `translate(0 ${gaze.dy})` : undefined}>
              <circle className="fluff-pupil" cx={p.cx} cy={p.cy} r={p.r * gaze.size} fill="var(--fluff-line)" />
              <g transform={LOGO_TO_HEAD}>
                <Layer id={`eye-${side}-shine`} />
                <Layer id={`eye-${side}-glint`} />
              </g>
            </g>
          </g>
        </g>
        {set === 'sleepy' && (
          <g transform={`translate(${x} ${EYE_Y})`}>
            <path fill={FUR} d="M-21 0 C-21 -24 21 -24 21 0 C10 -3.5 -10 -3.5 -21 0 Z" />
            <path className="ln ln-heavy" fill="none" d="M-17.5 -0.5 C-8 -4 8 -4 17.5 -0.5" />
          </g>
        )}
        {set === 'meh' && (
          <g transform={`translate(${x} ${EYE_Y})`}>
            <path fill={FUR} d="M-21 -3.5 L-21 -23 L21 -23 L21 -3.5 Z" />
            <path className="ln ln-heavy" fill="none" d="M-18 -3.5 L18 -3.5" />
          </g>
        )}
      </>
    )
  }
  // Pivot a little below centre: the upper lid travels further than the lower.
  return (
    <g className={`fluff-eye fluff-eye-${side}`} style={pivot(x, EYE_Y + 6)}>
      {body}
    </g>
  )
}

const MOUTH_W =
  'M150 162 L150 170 M150 170 C147 175 143 177 138.5 176.7 C133 176.3 128.5 173.5 125.5 170 M150 170 C153 175 157 177 161.5 176.7 C167 176.3 171.5 173.5 174.5 170'

/** Every mouth but the smile, which is the logo's own (drawn with the nose in Head). */
function Mouth({ set }: { set: Exclude<MouthSet, 'smile'> }) {
  switch (set) {
    case 'small':
      return <path className="ln" fill="none" d={MOUTH_W} />
    case 'open':
      return (
        <>
          <path className="ln" fill="none" d="M150 162 L150 169" />
          <path className="ln" fill={LINE} d="M135 170 C137 190 163 190 165 170 C157 173.5 143 173.5 135 170 Z" />
          <path fill="var(--fluff-mouth)" d="M141 182 C144 175 156 175 159 182 C154 187 146 187 141 182 Z" />
        </>
      )
    case 'flat':
      return <path className="ln" fill="none" d="M150 162 L150 171 M138 174 C144 172.5 156 172.5 162 174" />
    case 'o':
      return (
        <>
          <path className="ln" fill="none" d="M150 162 L150 169" />
          <ellipse className="ln" cx={150} cy={175} rx={4.5} ry={5.5} fill="var(--fluff-mouth)" />
        </>
      )
    case 'yawn':
      return (
        <>
          <path className="ln" fill="none" d="M150 162 L150 168.5" />
          <path className="ln" fill={LINE} d="M137 171 C135 200 165 200 163 171 C157 167.5 143 167.5 137 171 Z" />
          <path fill="var(--fluff-mouth)" d="M141 190 C144 181 156 181 159 190 C154 195.5 146 195.5 141 190 Z" />
          <path className="th" style={{ stroke: FUR }} d="M142 173 L144 178 M158 173 L156 178" />
        </>
      )
  }
}

/** Grey collar under the chin, its ends tucked into the neck fur behind the jaw. */
const COLLAR = 'M88 189 C110 214 190 214 212 189 C190 230 110 230 88 189 Z'

/** The bell: touch it with the cursor and it rings (useMascotLife). */
function Bell() {
  return (
    <g className="fluff-bell" style={pivot(150, 219)}>
      <circle cx={150} cy={228} r={12} fill="transparent" />
      <circle className="lt" cx={150} cy={219.5} r={2.4} fill="var(--fluff-collar)" />
      <circle className="ln" cx={150} cy={228.5} r={7} fill={PINK} />
      <path className="th" d="M143.2 227.8 C147 229.6 153 229.6 156.8 227.8" />
      <path className="th" d="M150 231.2 L150 234.6" />
      <circle cx={150} cy={231.2} r={1.5} fill={LINE} />
      <ellipse cx={147} cy={224.8} rx={2} ry={1.3} fill={FUR} opacity={0.75} />
    </g>
  )
}

/**
 * The whole head (eyes on y 130; neck pivot 150, 200): the logo's head and face, layered so the face
 * can blink, change expression and slide across the skull as he turns (a cheap 3D turn).
 * follow (pointer and glances, JS springs) > drift (idle) > tilt (expression) > skull, face.
 */
export function Head({ e, collar = true }: { e: ExpressionDef; collar?: boolean }) {
  return (
    <g className="fluff-head fluff-follow" style={pivot(150, 200)} data-ears={e.ears[0] || e.ears[1] ? '' : undefined}>
      <g className="fluff-drift" style={pivot(150, 200)}>
        <g className="fluff-tilt" style={{ ...pivot(150, 200), transform: `rotate(${e.tilt}deg)` }}>
          {collar && <path className="ln" fill="var(--fluff-collar)" d={COLLAR} />}
          <use className="fluff-skull" href="#fluff-skull" />
          <g className="fluff-ears">
            <Ear side="l" angle={e.ears[0]} />
            <Ear side="r" angle={e.ears[1]} />
          </g>
          <g className="fluff-face">
            <g transform={LOGO_TO_HEAD}>
              <Layer id="muzzle" />
              <Layer id="chin" />
              {WHISKERS.map((w) => (
                <use key={w} href={`#${w}`} />
              ))}
            </g>
            <g className="fluff-eyes-open" style={pivot(150, EYE_Y + 6)}>
              <Eye side="l" set={e.eyes} />
              <Eye side="r" set={e.eyes} />
            </g>
            <g className="fluff-eyes-shut">
              <path className="ln ln-heavy" fill="none" d="M100 129 Q116 139 132 129 M168 129 Q184 139 200 129" />
              <path className="th" d="M100 129 L95.5 126 M200 129 L204.5 126" />
            </g>
            {e.mouth === 'smile' ? (
              <g transform={LOGO_TO_HEAD}>
                <Layer id="mouth" />
                <Layer id="nose" />
                <Layer id="tongue" />
              </g>
            ) : (
              <>
                <Mouth set={e.mouth} />
                {/* The logo's nose without its smile. */}
                <g clipPath="url(#fluff-clip-nose)">
                  <g transform={LOGO_TO_HEAD}>
                    <Layer id="mouth" />
                  </g>
                </g>
                <g transform={LOGO_TO_HEAD}>
                  <Layer id="nose" />
                </g>
              </>
            )}
          </g>
          {collar && <Bell />}
        </g>
      </g>
    </g>
  )
}

/* ---------- Paws ---------- */

/** Front paw from the front, resting; (x, y) is the middle of its sole. Pink toes peek under. */
export function Mitten({ x, y, t = '' }: { x: number; y: number; t?: string }) {
  return (
    <g transform={`translate(${x} ${y}) ${t}`}>
      <path
        className="ln"
        fill={FUR}
        d="M-14 0 C-15.5 -9 -8.5 -16.5 0 -16.5 C8.5 -16.5 15.5 -9 14 0 C10 2.6 -10 2.6 -14 0 Z"
      />
      <g fill={PINK} opacity={0.85}>
        <ellipse cx={-9.3} cy={-0.9} rx={2.5} ry={1.3} />
        <ellipse cx={0} cy={-0.1} rx={2.6} ry={1.3} />
        <ellipse cx={9.3} cy={-0.9} rx={2.5} ry={1.3} />
      </g>
      <path className="th" d="M-4.6 1.6 C-5.6 -1.4 -5.2 -4.3 -3.8 -6.6 M4.6 1.6 C5.6 -1.4 5.2 -4.3 3.8 -6.6" />
    </g>
  )
}

/** Hind foot peeking out in front of a haunch. */
export function HindFoot({ x, y, t = '' }: { x: number; y: number; t?: string }) {
  return (
    <g transform={`translate(${x} ${y}) ${t}`}>
      <path className="ln" fill={FUR} d="M-12 0 C-13 -7 -6 -11 0 -11 C6 -11 13 -7 12 0 C8 2 -8 2 -12 0 Z" />
      <path className="th" d="M-3.6 1.2 L-3.6 -3.6 M3.6 1.2 L3.6 -3.6" />
    </g>
  )
}

const SOLE = fur(
  [
    [-13, 7, 2.5],
    [-15.5, -5, 2],
    [-9, -16.5, 1],
    [0, -19.5, 1],
    [9, -16.5, 1],
    [15.5, -5, 2],
    [13, 7, 2.5],
    [6, 15, 3],
    [-6, 15, 3],
  ],
  { step: 6.5, seed: 33 },
)

/** A paw turned up to show its beans (asleep, or reaching). */
export function Beans({ x, y, t = '' }: { x: number; y: number; t?: string }) {
  return (
    <g transform={`translate(${x} ${y}) ${t}`}>
      <path className="ln" fill={FUR} d={SOLE} />
      <g fill={PINK} stroke="var(--fluff-mouth)" strokeWidth={0.8}>
        <path d="M-7 7.5 C-8.5 1.5 -4 -1 0 -1 C4 -1 8.5 1.5 7 7.5 C5.5 11 -5.5 11 -7 7.5 Z" />
        <ellipse cx={-9.5} cy={-4.5} rx={2.9} ry={3.5} transform="rotate(-22 -9.5 -4.5)" />
        <ellipse cx={-3.4} cy={-10} rx={2.9} ry={3.5} transform="rotate(-6 -3.4 -10)" />
        <ellipse cx={3.4} cy={-10} rx={2.9} ry={3.5} transform="rotate(6 3.4 -10)" />
        <ellipse cx={9.5} cy={-4.5} rx={2.9} ry={3.5} transform="rotate(22 9.5 -4.5)" />
      </g>
    </g>
  )
}

/** The tail, one continuous plume. useMascotLife bends it every frame. */
export function Tail({ rig }: { rig: TailRig }) {
  const s = rig.still
  return (
    <g className="fluff-tail">
      <path className="fluff-tail-fill" fill={FUR} d={s.line} />
      <path className="fluff-tail-shade" fill={SHADE} d={s.shade} />
      <path className="fluff-tail-marks th fluff-soft" d={s.marks} />
      <path className="fluff-tail-line ln" fill="none" d={s.line} />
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
      <g className="fluff-heart-2" transform="translate(-26 18)">
        <g className="fluff-heart">
          <path d={heart} transform="scale(.75)" />
        </g>
      </g>
      <g className="fluff-heart-3" transform="translate(14 22)">
        <g className="fluff-heart">
          <path d={heart} transform="scale(.6)" />
        </g>
      </g>
    </g>
  )
}
