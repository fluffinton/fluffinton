import { HEAD_LAYERS, LOGO_TO_HEAD, PUPILS } from './logo-face'

/**
 * Shapes every Fluffinton on the page shares, defined once (like LogoSprite, which must come first:
 * the skull is built from its tagged layers). Server component: render it only in app/layout.tsx.
 *
 * - #fluff-skull       the logo's head without its face, in head units
 * - #fluff-clip-skull  the skull minus its ears; #fluff-clip-ear-l / -r: each ear, cut along its base
 *                      through plain fur (with a little overlap there, so no gap opens as it moves)
 * - #fluff-clip-eye-l / -r  each eye's opening: the logo's iris crescent plus the pupil it wraps
 * - #fluff-clip-nose   the logo's nose without its smile (for the other mouths)
 *
 * An ear moves by a shear about the line through its two junctions with the head (outer edge meets
 * cheek, inner edge meets crown: EAR_HINGE, mirrored in globals.css), so its outline never breaks.
 */
const EAR = {
  l: {
    top: 'M113 64 L106 50 L106 6 L26 6 L26 96 L60 99',
    cut: 'L70 101 L80 107 L92 106 L106 92 Z',
    lap: 'L70 104 L80 111 L92 110 L108 95 Z',
  },
  r: {
    top: 'M189 63 L194 50 L194 6 L274 6 L274 96 L240 99',
    cut: 'L230 101 L220 107 L208 106 L194 92 Z',
    lap: 'L230 104 L220 111 L208 110 L192 95 Z',
  },
}
export default function MascotSprite() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="absolute">
      <defs>
        <g id="fluff-skull" transform={LOGO_TO_HEAD}>
          {HEAD_LAYERS.map((id) => (
            <use key={id} href={`#${id}`} />
          ))}
        </g>
        <clipPath id="fluff-clip-skull">
          <path
            clipRule="evenodd"
            d={`M-60 -60 H360 V360 H-60 Z ${EAR.l.top} ${EAR.l.cut} ${EAR.r.top} ${EAR.r.cut}`}
          />
        </clipPath>
        <clipPath id="fluff-clip-ear-l">
          <path d={`${EAR.l.top} ${EAR.l.lap}`} />
        </clipPath>
        <clipPath id="fluff-clip-ear-r">
          <path d={`${EAR.r.top} ${EAR.r.lap}`} />
        </clipPath>
        {(['l', 'r'] as const).map((side) => (
          <clipPath key={side} id={`fluff-clip-eye-${side}`}>
            <use href={`#logo-eye-${side}-iris`} transform={LOGO_TO_HEAD} />
            <circle cx={PUPILS[side].cx} cy={PUPILS[side].cy} r={PUPILS[side].r} />
          </clipPath>
        ))}
        <clipPath id="fluff-clip-nose">
          <rect x={120} y={130} width={60} height={34} />
        </clipPath>
      </defs>
    </svg>
  )
}
