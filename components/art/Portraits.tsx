import { FluffArt } from '@/components/mascot/FluffArt'

/**
 * Illustrated placeholder portraits for the two founders - swap for real photos when ready
 * (keep the 1 : 1.18 frame). Drawn in the house style: flat token colours, fine outline.
 */
const line = { stroke: 'var(--art-line)' }
const svgProps = {
  viewBox: '0 0 400 472',
  'aria-hidden': true,
  className: 'absolute inset-0 size-full transition-transform duration-[900ms] ease-fluff group-hover:scale-[1.05]',
} as const

/** Heshan - Chief Treat Officer: holding the treat jar, treats in mid-air. */
export function PortraitHeshan() {
  return (
    <svg {...svgProps}>
      <circle cx="200" cy="176" r="74" strokeWidth="2.5" style={{ ...line, fill: 'var(--primary-soft)' }} />
      <path
        d="M72 472C72 362 132 300 200 300S328 362 328 472Z"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary)' }}
      />
      <rect
        x="160"
        y="352"
        width="80"
        height="94"
        rx="18"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--surface)' }}
      />
      <rect
        x="153"
        y="336"
        width="94"
        height="22"
        rx="9"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <g style={{ fill: 'var(--primary)' }}>
        <ellipse cx="200" cy="404" rx="12" ry="10" />
        <circle cx="189" cy="389" r="4.4" />
        <circle cx="196" cy="382" r="4.4" />
        <circle cx="204" cy="382" r="4.4" />
        <circle cx="211" cy="389" r="4.4" />
      </g>
      {[
        [326, 128, 8],
        [300, 96, 6],
        [88, 140, 7],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} strokeWidth="2" style={{ ...line, fill: 'var(--treat)' }} />
      ))}
    </svg>
  )
}

/** Saumya - Head of Cuddles & Calm: with Fluffinton peeking over her shoulder. */
export function PortraitSaumya() {
  return (
    <svg {...svgProps}>
      <circle cx="200" cy="176" r="74" strokeWidth="2.5" style={{ ...line, fill: 'var(--surface)' }} />
      {/* He sits behind her shoulder: head first, the shoulder over his chin, his paws on top. */}
      <FluffArt x={252} y={292} scale={0.34} rotate={14} />
      <path
        d="M72 472C72 362 132 300 200 300S328 362 328 472Z"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <FluffArt x={252} y={292} scale={0.34} rotate={14} part="paws" />
      <path
        d="M112 112c4 8 10 12 18 12-8 0-14 4-18 12-4-8-10-12-18-12 8 0 14-4 18-12z"
        style={{ fill: 'var(--primary)' }}
      />
      <path
        d="M318 168c3 6 7 9 13 9-6 0-10 3-13 9-3-6-7-9-13-9 6 0 10-3 13-9z"
        style={{ fill: 'var(--primary-soft)' }}
      />
    </svg>
  )
}
