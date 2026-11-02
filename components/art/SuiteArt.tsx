/**
 * Suite illustrations - flat shapes with a fine outline, coloured only by tokens so they follow Day/Night.
 * All share a 400×300 viewBox and fill their (positioned) media frame.
 */
const line = { stroke: 'var(--art-line)' }
const svgProps = {
  viewBox: '0 0 400 300',
  'aria-hidden': true,
  className: 'absolute inset-0 size-full transition-transform duration-[900ms] ease-fluff group-hover:scale-[1.06]',
} as const

export function WindowSeatArt() {
  return (
    <svg {...svgProps}>
      <path
        d="M120 222V122A80 80 0 0 1 280 122V222Z"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <circle cx="236" cy="96" r="18" fill="#fff" opacity="0.85" />
      <path d="M200 42V222M120 150H280" fill="none" strokeWidth="2.5" style={line} />
      <path
        d="M150 112l7 6 7-6M170 96l6 5 6-5"
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={line}
      />
      <rect
        x="96"
        y="222"
        width="208"
        height="16"
        rx="8"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--surface)' }}
      />
      <path
        d="M150 222C150 206 170 202 182 210C192 200 214 202 220 214C232 208 250 212 250 222Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...line, fill: 'var(--primary)' }}
      />
    </svg>
  )
}

export function CloudLoftArt() {
  return (
    <svg {...svgProps}>
      <rect
        x="110"
        y="196"
        width="180"
        height="44"
        rx="22"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <rect
        x="126"
        y="154"
        width="148"
        height="44"
        rx="22"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--surface)' }}
      />
      <rect
        x="142"
        y="112"
        width="116"
        height="44"
        rx="22"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      {/* A pair of ears peeking over the top cushion */}
      <path
        d="M176 114L184 92L196 110M224 114L216 92L204 110"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...line, fill: 'var(--cat-fill)' }}
      />
      <path d="M180 108L185 97L191 106M220 108L215 97L209 106" style={{ fill: 'var(--primary)' }} />
      <circle cx="310" cy="80" r="6" style={{ fill: 'var(--primary)' }} />
      <circle cx="90" cy="120" r="4" style={{ fill: 'var(--primary)' }} />
    </svg>
  )
}

export function ReadingNookArt() {
  return (
    <svg {...svgProps}>
      <path d="M268 230V96" fill="none" strokeWidth="2.5" style={line} />
      <path
        d="M246 96H290L280 70H256Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <path d="M252 230H284" fill="none" strokeWidth="2.5" strokeLinecap="round" style={line} />
      <path
        d="M122 220V132C122 110 138 98 160 98H200C222 98 236 110 236 132V220"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <rect
        x="104"
        y="160"
        width="36"
        height="66"
        rx="18"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary)' }}
      />
      <rect
        x="218"
        y="160"
        width="36"
        height="66"
        rx="18"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary)' }}
      />
      <rect
        x="136"
        y="182"
        width="86"
        height="34"
        rx="12"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--surface)' }}
      />
      <path d="M126 226V238M232 226V238" fill="none" strokeWidth="2.5" strokeLinecap="round" style={line} />
      <rect x="300" y="210" width="44" height="10" rx="3" strokeWidth="2" style={{ ...line, fill: 'var(--primary)' }} />
      <rect x="304" y="198" width="38" height="12" rx="3" strokeWidth="2" style={{ ...line, fill: 'var(--surface)' }} />
    </svg>
  )
}

export function PenthousePerchArt() {
  return (
    <svg {...svgProps}>
      <rect
        x="192"
        y="70"
        width="16"
        height="170"
        rx="6"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--surface)' }}
      />
      <path
        d="M196 92h8M196 112h8M196 132h8M196 152h8M196 172h8M196 192h8M196 212h8"
        fill="none"
        strokeWidth="1.5"
        opacity="0.5"
        style={line}
      />
      <rect
        x="120"
        y="228"
        width="160"
        height="16"
        rx="8"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary)' }}
      />
      <rect
        x="200"
        y="160"
        width="96"
        height="14"
        rx="7"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <rect
        x="110"
        y="118"
        width="96"
        height="14"
        rx="7"
        strokeWidth="2.5"
        style={{ ...line, fill: 'var(--primary-soft)' }}
      />
      <path
        d="M156 70C156 52 176 46 200 46C224 46 244 52 244 70Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...line, fill: 'var(--primary)' }}
      />
      <path d="M270 174V214" fill="none" strokeWidth="1.5" style={line} />
      <circle cx="270" cy="224" r="11" strokeWidth="2" style={{ ...line, fill: 'var(--primary)' }} />
    </svg>
  )
}
