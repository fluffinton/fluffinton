/**
 * Hero illustrations - inline SVG so every fill reads a theme token and the
 * Day/Night swap recolours them for free. Purely decorative unless wrapped in a button.
 */
const yarnArc = (ry: number, sweep: 0 | 1) => `M12 100A88 ${ry} 0 0 ${sweep} 188 100`

/** Big Fluffinton Sky yarn ball - front wraps darker, back wraps lighter. */
export function YarnBall() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="block size-full overflow-visible">
      <circle cx="100" cy="100" r="88" style={{ fill: 'var(--primary)' }} />
      <g fill="none" strokeWidth="3.4" strokeLinecap="round" opacity="0.5" style={{ stroke: 'var(--yarn-line)' }}>
        {[24, 46, 68].map((ry) => (
          <path key={ry} d={yarnArc(ry, 0)} transform="rotate(-28 100 100)" />
        ))}
        <path d={yarnArc(30, 0)} transform="rotate(78 100 100)" />
      </g>
      <g fill="none" strokeWidth="3.4" strokeLinecap="round" opacity="0.85" style={{ stroke: 'var(--yarn-hi)' }}>
        {[36, 60, 82].map((ry) => (
          <path key={ry} d={yarnArc(ry, 1)} transform="rotate(48 100 100)" />
        ))}
      </g>
      <circle cx="70" cy="64" r="15" fill="#fff" opacity="0.32" />
    </svg>
  )
}

/** Loose thread trailing from the big ball - drawn on by the intro ([data-draw]). */
export function Thread() {
  return (
    <svg
      viewBox="0 0 400 260"
      aria-hidden="true"
      className="pointer-events-none absolute top-[62%] right-[62%] -z-10 aspect-[400/260] w-[150%] overflow-visible"
    >
      <path
        data-draw
        pathLength={1}
        d="M400 4C350 40 330 96 285 112C240 128 205 82 238 64C272 46 282 132 222 160C160 190 90 168 0 248"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.55"
        style={{ stroke: 'var(--primary-deep)', strokeDasharray: 1 }}
      />
    </svg>
  )
}

/** Small Cloud White (mist at night) ball with Sky thread. */
export function SmallYarn() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="block size-full overflow-visible">
      <circle
        cx="50"
        cy="50"
        r="44"
        strokeWidth="1.2"
        style={{ fill: 'var(--yarn-alt)', stroke: 'var(--line-strong)' }}
      />
      <g fill="none" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" style={{ stroke: 'var(--primary)' }}>
        <path d="M6 50A44 14 0 0 0 94 50" transform="rotate(32 50 50)" />
        <path d="M6 50A44 28 0 0 0 94 50" transform="rotate(32 50 50)" />
        <path d="M6 50A44 20 0 0 1 94 50" transform="rotate(-50 50 50)" />
      </g>
      <path
        d="M84 72C96 84 104 96 122 98"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
        style={{ stroke: 'var(--primary)' }}
      />
    </svg>
  )
}

/** Cloud cushion Fluffinton sinks into. */
export function Cushion() {
  return (
    <svg viewBox="0 0 360 140" aria-hidden="true" className="pointer-events-none relative -mt-[8%] block w-full">
      <ellipse cx="180" cy="132" rx="150" ry="9" fill="var(--ink)" opacity="0.1" />
      <path
        d="M34 72C12 72 8 42 32 36C42 12 82 16 94 28C112 10 152 12 164 28C184 10 224 12 236 28C254 10 298 14 306 36C332 40 352 64 332 82C348 102 322 124 298 114C282 130 242 128 230 114C212 130 172 128 158 114C142 130 102 128 90 114C72 128 32 124 34 102C14 100 12 76 34 72Z"
        strokeWidth="2"
        style={{ fill: 'var(--cushion)', stroke: 'var(--cushion-edge)' }}
      />
      <g style={{ fill: 'var(--cushion-edge)' }}>
        <circle cx="120" cy="76" r="3" />
        <circle cx="180" cy="72" r="3" />
        <circle cx="240" cy="76" r="3" />
      </g>
    </svg>
  )
}

/* ---------- Window light (hero) ---------- */

/** Dust motes inside the light patch. [x, y, r] in the 1440×900 hero frame. */
const MOTES: [number, number, number][] = [
  [1075, 440, 2.2],
  [1150, 480, 1.6],
  [1215, 430, 2.6],
  [1290, 505, 1.8],
  [1350, 455, 2.4],
  [1395, 540, 1.6],
  [1120, 560, 2.2],
  [1240, 590, 1.7],
  [1360, 640, 2.1],
  [1170, 700, 1.5],
  [1300, 720, 2],
  [1405, 760, 1.9],
]
/** Paw prints walking toward the cushion. [x, y]. */
const PAWS: [number, number][] = [
  [330, 879],
  [459, 851],
  [588, 868],
  [717, 840],
  [846, 857],
  [975, 829],
]

/**
 * Light through a four-pane window, landing on the wall behind the cat, with a pool under the cushion.
 * Pale Sky by day, navy moonlight by night (--beam). Dust motes (--mote) and a paw-print trail (--paw)
 * are animated by Hero via [data-mote] / [data-paw]. Anchored bottom-right like the cat.
 */
export function WindowLight() {
  const frame = { viewBox: '0 0 1440 900', preserveAspectRatio: 'xMaxYMax slice', 'aria-hidden': true } as const
  return (
    <>
      <svg {...frame} data-light className="absolute inset-0 size-full blur-[5px]">
        <g opacity="0.9" style={{ fill: 'var(--beam)' }}>
          <path d="M1040 400H1190L1230 590H1080Z" />
          <path d="M1206 400H1356L1396 590H1246Z" />
          <path d="M1083 606H1233L1273 796H1123Z" />
          <path d="M1249 606H1399L1439 796H1289Z" />
        </g>
        <ellipse cx="1210" cy="842" rx="190" ry="20" opacity="0.9" style={{ fill: 'var(--beam)' }} />
      </svg>
      <svg {...frame} data-light className="absolute inset-0 size-full">
        <g style={{ fill: 'var(--mote)' }}>
          {MOTES.map(([x, y, r], i) => (
            <circle key={i} data-mote cx={x} cy={y} r={r} opacity="0.4" />
          ))}
        </g>
        <g style={{ fill: 'var(--paw)' }}>
          {PAWS.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(84) scale(1.25)`}>
              <g data-paw opacity="0">
                <ellipse cx="0" cy="4" rx="7" ry="6" />
                <circle cx="-6.5" cy="-4" r="2.7" />
                <circle cx="-2.2" cy="-8.5" r="2.7" />
                <circle cx="2.8" cy="-8.5" r="2.7" />
                <circle cx="7" cy="-4" r="2.7" />
              </g>
            </g>
          ))}
        </g>
      </svg>
    </>
  )
}

/** Four-point sparkle. */
export function Sparkle({ deep = false }: { deep?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-full">
      <path
        d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z"
        style={{ fill: deep ? 'var(--primary-deep)' : 'var(--primary)' }}
      />
    </svg>
  )
}
