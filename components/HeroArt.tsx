/**
 * Hero illustrations - inline SVG so every fill reads a theme token and the
 * Day/Night swap recolours them for free. Purely decorative unless wrapped in a button.
 */
import type { Ref } from 'react'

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
      className="pointer-events-none absolute right-[62%] top-[62%] -z-10 aspect-[400/260] w-[150%] overflow-visible"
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
      <circle cx="50" cy="50" r="44" strokeWidth="1.2" style={{ fill: 'var(--yarn-alt)', stroke: 'var(--line-strong)' }} />
      <g fill="none" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" style={{ stroke: 'var(--primary)' }}>
        <path d="M6 50A44 14 0 0 0 94 50" transform="rotate(32 50 50)" />
        <path d="M6 50A44 28 0 0 0 94 50" transform="rotate(32 50 50)" />
        <path d="M6 50A44 20 0 0 1 94 50" transform="rotate(-50 50 50)" />
      </g>
      <path d="M84 72C96 84 104 96 122 98" fill="none" strokeWidth="2" strokeLinecap="round" opacity="0.8" style={{ stroke: 'var(--primary)' }} />
    </svg>
  )
}

/** Shared outline style for the cat's filled shapes. */
const coat = { fill: 'var(--cat-fill)', stroke: 'var(--cat-line)' }
/** Fine fur strokes. */
const fur = { stroke: 'var(--cat-line)' }

/**
 * The house cat: an odd-eyed white Persian.
 * - Round flat face, cheek fluff, chest ruff, small buried ears, plumed tail.
 * - Cat's RIGHT eye is Persian Gold (appears on the viewer's left); left eye is Fluffinton Sky.
 * - Coat is white by day, moonlit mist at night, always with a fine Midnight outline.
 * - Pupils are moved by Hero via `pupilsRef`; at night the eyes close (CSS in globals.css).
 */
export function Cat({ pupilsRef, asleep }: { pupilsRef?: Ref<SVGGElement>; asleep?: boolean }) {
  return (
    <svg
      viewBox="0 0 160 200"
      aria-hidden="true"
      data-asleep={asleep === undefined ? undefined : String(asleep)}
      className="block h-auto w-full overflow-visible"
    >
      {/* Tail, body, ears (behind the head) */}
      <g
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={coat}
      >
        <path
          className="cat-tail animate-tail"
          d="M118 186C138 192 154 182 153 164C159 156 157 144 149 140C153 130 147 118 137 118C131 110 119 114 121 124C129 128 135 136 133 146C131 156 137 162 133 172C129 179 123 181 114 181Z"
        />
        <path d="M44 196C34 196 28 188 31 178C26 170 27 158 33 151C29 141 33 128 41 122C40 112 46 104 54 100H106C114 104 120 112 119 122C127 128 131 141 127 151C133 158 134 170 129 178C132 188 126 196 116 196Z" />
        <path d="M43 46Q42 24 56 18Q65 25 68 34Z" />
        <path d="M117 46Q118 24 104 18Q95 25 92 34Z" />
      </g>
      {/* Inner ears */}
      <path
        d="M48 40Q48 28 56 24Q61 29 63 34Z"
        style={{ fill: "var(--primary)" }}
      />
      <path
        d="M112 40Q112 28 104 24Q99 29 97 34Z"
        style={{ fill: "var(--primary)" }}
      />
      {/* Chest ruff, side and tail fur */}
      <g
        fill="none"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
        style={fur}
      >
        <path d="M50 102Q54 116 62 118Q64 131 72 132Q76 145 80 145Q84 145 88 132Q96 131 98 118Q106 116 110 102" />
        <path d="M36 160Q42 164 42 172" />
        <path d="M124 160Q118 164 118 172" />
        <path d="M142 126Q148 134 146 144" />
        <path d="M147 152Q151 162 145 171" />
      </g>
      {/* Paws + fluffy round head */}
      <g strokeWidth="2" strokeLinejoin="round" style={coat}>
        <ellipse cx="64" cy="192" rx="12" ry="7.5" />
        <ellipse cx="96" cy="192" rx="12" ry="7.5" />
        <path d="M80 24C98 24 112 32 118 46C126 50 128 60 123 66C128 72 124 82 116 84C110 94 96 100 80 100C64 100 50 94 44 84C36 82 32 72 37 66C32 60 34 50 42 46C48 32 62 24 80 24Z" />
      </g>
      {/* Toes, forehead and cheek tufts */}
      <g
        fill="none"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.5"
        style={fur}
      >
        <path d="M60 189V195M68 189V195M92 189V195M100 189V195" />
        <path d="M74 28Q77 33 75 38M86 28Q83 33 85 38" />
        <path d="M44 70Q49 72 52 77M116 70Q111 72 108 77M76 96Q80 92 84 96" />
      </g>
      {/* Sky collar + tag */}
      <path
        d="M54 99Q80 111 106 99"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ stroke: "var(--primary)" }}
      />
      <circle
        cx="80"
        cy="108"
        r="4.5"
        strokeWidth="1.5"
        style={{ fill: "var(--primary-soft)", stroke: "var(--primary)" }}
      />
      {/* Eyes - open by day */}
      <g className="cat-eyes-open animate-blink">
        <circle
          cx="65"
          cy="60"
          r="9.5"
          strokeWidth="1.6"
          style={{ fill: "var(--eye-gold)", stroke: "var(--cat-line)" }}
        />
        <circle
          cx="95"
          cy="60"
          r="9.5"
          strokeWidth="1.6"
          style={{ fill: "var(--eye-blue)", stroke: "var(--cat-line)" }}
        />
        <g ref={pupilsRef}>
          <ellipse
            cx="65"
            cy="60"
            rx="3.2"
            ry="6.6"
            style={{ fill: "var(--cat-line)" }}
          />
          <ellipse
            cx="95"
            cy="60"
            rx="3.2"
            ry="6.6"
            style={{ fill: "var(--cat-line)" }}
          />
        </g>
        <circle cx="61.8" cy="56.4" r="2.2" fill="#fff" />
        <circle cx="91.8" cy="56.4" r="2.2" fill="#fff" />
      </g>
      {/* Eyes - closed at night */}
      <g
        className="cat-eyes-closed"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        style={fur}
      >
        <path d="M56 61Q65 68 74 61" />
        <path d="M86 61Q95 68 104 61" />
      </g>
      {/* Nose, mouth, whiskers */}
      <path d="M76.5 70H83.5L80 74Z" style={{ fill: "var(--primary)" }} />
      <path
        d="M80 74V76.5M80 76.5Q77 79.5 74 77.5M80 76.5Q83 79.5 86 77.5"
        fill="none"
        strokeWidth="1.3"
        strokeLinecap="round"
        style={fur}
      />
      <g
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
        style={fur}
      >
        <path d="M54 76L26 72M54 80L28 84M56 84L33 93" />
        <path d="M106 76L134 72M106 80L132 84M104 84L127 93" />
      </g>
    </svg>
  );
}

/** Cloud cushion the cat sinks into. */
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
  [1075, 440, 2.2], [1150, 480, 1.6], [1215, 430, 2.6], [1290, 505, 1.8], [1350, 455, 2.4], [1395, 540, 1.6],
  [1120, 560, 2.2], [1240, 590, 1.7], [1360, 640, 2.1], [1170, 700, 1.5], [1300, 720, 2], [1405, 760, 1.9],
]
/** Paw prints walking toward the cushion. [x, y]. */
const PAWS: [number, number][] = [
  [330, 879], [459, 851], [588, 868], [717, 840], [846, 857], [975, 829],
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

export function Heart() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="block size-full" fill="currentColor">
      <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.8 4.5 6.6 4.5c2.2 0 3.7 1.2 5.4 3.1 1.7-1.9 3.2-3.1 5.4-3.1 3.8 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21Z" />
    </svg>
  )
}
