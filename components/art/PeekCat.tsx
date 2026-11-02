/**
 * The house Persian peeking over the footer's glass panel: the hero cat's head and body (no tail).
 * The body sits behind the panel and shows through its blur. Same geometry and eye rules as the hero `Cat` (gold on the viewer's left,
 * sky on the right) and the same night behaviour (eyes close via .cat-eyes-open/.cat-eyes-closed).
 *
 * Hooks for Footer's GSAP:
 * - [data-ear]    each ear, flicked on the peek and now and then while idle
 * - [data-eyes]   the open/closed eyes, swapped for [data-happy] (^ ^) when the nose is booped
 * - [data-glance] pupils, glanced left/right on the peek
 * - [data-look]   pupils, nudged toward the pointer
 * - [data-nose]   squished on a boop
 */
const coat = { fill: 'var(--cat-fill)', stroke: 'var(--cat-line)' }
const fur = { stroke: 'var(--cat-line)' }

/** Crop of the hero cat's 160×200 drawing: ear tips to the bottom of the body, tail left out. */
export const PEEK_VIEWBOX = { x: 20, y: 10, w: 120, h: 190 }
/** Where the panel's top edge crosses the drawing (just under the mouth), in drawing units. */
export const PEEK_LEDGE = 86

export default function PeekCat() {
  const { x, y, w, h } = PEEK_VIEWBOX
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" className="block size-full">
      {/* Body, chest ruff and collar - mostly behind the panel */}
      <path
        d="M44 196C34 196 28 188 31 178C26 170 27 158 33 151C29 141 33 128 41 122C40 112 46 104 54 100H106C114 104 120 112 119 122C127 128 131 141 127 151C133 158 134 170 129 178C132 188 126 196 116 196Z"
        strokeWidth="1.1"
        strokeLinejoin="round"
        style={coat}
      />
      <path
        d="M50 102Q54 116 62 118Q64 131 72 132Q76 145 80 145Q84 145 88 132Q96 131 98 118Q106 116 110 102"
        fill="none"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.45"
        style={fur}
      />
      <path
        d="M54 99Q80 111 106 99"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ stroke: 'var(--primary)' }}
      />
      <circle
        cx="80"
        cy="108"
        r="4.5"
        strokeWidth="1.2"
        style={{ fill: 'var(--primary-soft)', stroke: 'var(--primary)' }}
      />

      {/* Ears pivot from their base so a flick reads as a twitch, not a slide */}
      <g data-ear>
        <path d="M43 46Q42 24 56 18Q65 25 68 34Z" strokeWidth="1.1" strokeLinejoin="round" style={coat} />
        <path d="M48 40Q48 28 56 24Q61 29 63 34Z" style={{ fill: 'var(--primary)' }} />
      </g>
      <g data-ear>
        <path d="M117 46Q118 24 104 18Q95 25 92 34Z" strokeWidth="1.1" strokeLinejoin="round" style={coat} />
        <path d="M112 40Q112 28 104 24Q99 29 97 34Z" style={{ fill: 'var(--primary)' }} />
      </g>

      <path
        d="M80 24C98 24 112 32 118 46C126 50 128 60 123 66C128 72 124 82 116 84C110 94 96 100 80 100C64 100 50 94 44 84C36 82 32 72 37 66C32 60 34 50 42 46C48 32 62 24 80 24Z"
        strokeWidth="1.1"
        strokeLinejoin="round"
        style={coat}
      />

      {/* Forehead and cheek tufts */}
      <g fill="none" strokeWidth="0.8" strokeLinecap="round" opacity="0.45" style={fur}>
        <path d="M74 28Q77 33 75 38M80 27V33M86 28Q83 33 85 38" />
        <path d="M44 70Q49 72 52 77M116 70Q111 72 108 77" />
      </g>

      {/* Sky blush - the palette has no warm tones, so the cheeks glow cool */}
      <g opacity="0.35" style={{ fill: 'var(--primary)' }}>
        <ellipse cx="55" cy="72" rx="6.5" ry="3.6" />
        <ellipse cx="105" cy="72" rx="6.5" ry="3.6" />
      </g>

      <g data-eyes>
        <g className="cat-eyes-open animate-blink">
          <circle
            cx="65"
            cy="60"
            r="9.5"
            strokeWidth="1"
            style={{ fill: 'var(--eye-gold)', stroke: 'var(--cat-line)' }}
          />
          <circle
            cx="95"
            cy="60"
            r="9.5"
            strokeWidth="1"
            style={{ fill: 'var(--eye-blue)', stroke: 'var(--cat-line)' }}
          />
          <g data-glance>
            <g data-look>
              <ellipse cx="65" cy="60" rx="3.2" ry="6.6" style={{ fill: 'var(--cat-line)' }} />
              <ellipse cx="95" cy="60" rx="3.2" ry="6.6" style={{ fill: 'var(--cat-line)' }} />
            </g>
          </g>
          <circle cx="61.8" cy="56.4" r="2.2" fill="#fff" />
          <circle cx="91.8" cy="56.4" r="2.2" fill="#fff" />
          <circle cx="68" cy="63.4" r="0.9" fill="#fff" opacity="0.8" />
          <circle cx="98" cy="63.4" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g className="cat-eyes-closed" fill="none" strokeWidth="1.6" strokeLinecap="round" style={fur}>
          <path d="M56 61Q65 68 74 61" />
          <path d="M86 61Q95 68 104 61" />
        </g>
      </g>
      {/* Happy squint after a boop */}
      <g data-happy fill="none" strokeWidth="1.8" strokeLinecap="round" style={{ ...fur, opacity: 0 }}>
        <path d="M57 63Q65 54 73 63" />
        <path d="M87 63Q95 54 103 63" />
      </g>

      <path data-nose d="M76.5 70H83.5L80 74Z" style={{ fill: 'var(--primary)' }} />
      <path
        d="M80 74V76.5M80 76.5Q77 79.5 74 77.5M80 76.5Q83 79.5 86 77.5"
        fill="none"
        strokeWidth="1"
        strokeLinecap="round"
        style={fur}
      />
      <g fill="none" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" style={fur}>
        {/* Kept inside the head: past it they would vanish into the navy footer */}
        <path d="M54 76L39 73.5M54 80L40 83" />
        <path d="M106 76L121 73.5M106 80L120 83" />
      </g>
    </svg>
  )
}

/** A front paw hooked over the panel's edge: the toes sit above it, the pad tucks over. */
export function LedgePaw() {
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true" className="block size-full overflow-visible">
      <path
        d="M4 22C2 12 10 4 20 4C30 4 38 12 36 22C35 27 30 29 20 29C10 29 5 27 4 22Z"
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={coat}
      />
      <path
        d="M14 18V25M20 17V26M26 18V25"
        fill="none"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.5"
        style={fur}
      />
    </svg>
  )
}
