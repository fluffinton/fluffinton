import { FluffArt } from '@/components/mascot/FluffArt'

/**
 * The founders, drawn from their photos in the Casper style: bold Cocoa outline, flat colour,
 * one shade each (keep the 1 : 1.18 frame). Skin, hair and clothes are their own fixed colours,
 * like the cat's; the backgrounds are Casper colours.
 */
const svgProps = {
  viewBox: '0 0 400 472',
  'aria-hidden': true,
  className: 'absolute inset-0 size-full transition-transform duration-[900ms] ease-fluff group-hover:scale-[1.05]',
} as const
const ink = { stroke: 'var(--fluff-line)', strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const W = 3.5

/** A little four-point sparkle centred on (x, y). */
const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`

/* ---------- Heshan ---------- */

const HESHAN = {
  skin: '#8e5b3e',
  skinShade: '#744830',
  hair: '#1f1511',
  shirt: '#3e3e41',
  shirtShade: '#2f2f32',
  collar: '#4b4b4f',
  glass: '#e6f0f6',
  treat: '#d9a26f',
  treatDark: '#b4784b',
}

/** Heshan - Chief Treat Officer: buzz cut, short beard, his charcoal polo, and the treat jar in both hands. */
export function PortraitHeshan() {
  return (
    <svg {...svgProps}>
      <rect x="-40" y="-40" width="480" height="552" style={{ fill: 'var(--fluff-eye-sky)' }} />
      <g style={{ fill: 'var(--fluff-fur)' }} opacity="0.8">
        <path d={sparkle(84, 112, 12)} />
        <path d={sparkle(326, 92, 9)} />
        <path d={sparkle(338, 236, 7)} />
      </g>

      {/* Neck */}
      <path d="M178 230V306H222V230Z" strokeWidth={W} fill={HESHAN.skin} style={ink} />
      <path d="M178 244Q200 270 222 244V270Q200 284 178 270Z" fill={HESHAN.skinShade} />

      {/* Polo: body, a darker side, the open neck, collar, placket and the antler logo */}
      <path
        d="M34 480C38 390 76 336 138 316L178 302H222L262 316C324 336 362 390 366 480Z"
        strokeWidth={W}
        fill={HESHAN.shirt}
        style={ink}
      />
      <path d="M300 340C338 368 356 420 358 480H316C318 430 312 380 300 340Z" fill={HESHAN.shirtShade} />
      <g fill="none" strokeWidth="2.4" style={ink} opacity="0.55">
        <path d="M96 352Q86 410 82 480" />
        <path d="M304 352Q314 410 318 480" />
      </g>
      <path d="M182 302L200 334L218 302Z" strokeWidth={W} fill={HESHAN.skin} style={ink} />
      <path d="M190 330H210V398L200 408L190 398Z" strokeWidth={W} fill={HESHAN.shirtShade} style={ink} />
      <g fill={HESHAN.collar} strokeWidth="2" style={ink}>
        <circle cx="200" cy="352" r="4" />
        <circle cx="200" cy="378" r="4" />
      </g>
      <path d="M180 298L150 322L186 352L200 330Z" strokeWidth={W} fill={HESHAN.collar} style={ink} />
      <path d="M220 298L250 322L214 352L200 330Z" strokeWidth={W} fill={HESHAN.collar} style={ink} />
      <path
        d="M296 372V358M296 366L288 358V350M296 366L304 358V350M288 356L283 352M304 356L309 352"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        stroke="var(--fluff-fur)"
      />

      {/* The treat jar, held up in both hands */}
      <g transform="translate(0 -26)">
        <path
          d="M156 362H244C254 362 260 370 260 380V516H140V380C140 370 146 362 156 362Z"
          strokeWidth={W}
          fill={HESHAN.glass}
          style={ink}
        />
        <g strokeWidth="2.2" style={ink}>
          {[
            [160, 384, 0],
            [182, 388, 1],
            [206, 384, 0],
            [230, 388, 1],
            [172, 402, 1],
            [220, 402, 0],
            [196, 404, 1],
          ].map(([x, y, dark]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="9" fill={dark ? HESHAN.treatDark : HESHAN.treat} />
          ))}
        </g>
        <path d="M148 384V470" fill="none" strokeWidth="5" stroke="#fff" strokeLinecap="round" opacity="0.6" />
        <rect
          x="168"
          y="388"
          width="64"
          height="44"
          rx="10"
          strokeWidth="2.6"
          fill="var(--color-fluff-fur)"
          style={ink}
        />
        <g style={{ fill: 'var(--fluff-line)' }}>
          <ellipse cx="200" cy="441" rx="8" ry="6.5" />
          <circle cx="189" cy="431" r="3" />
          <circle cx="196" cy="426" r="3" />
          <circle cx="204" cy="426" r="3" />
          <circle cx="211" cy="431" r="3" />
        </g>
        <rect
          x="148"
          y="338"
          width="104"
          height="28"
          rx="9"
          strokeWidth={W}
          fill="var(--fluff-eye-hazel)"
          style={ink}
        />
        <path
          d="M166 346V358M184 346V358M200 346V358M216 346V358M234 346V358"
          fill="none"
          strokeWidth="2"
          style={ink}
          opacity="0.45"
        />
        <path
          d="M112 516C110 456 120 430 140 420C154 412 170 418 172 430C174 440 166 446 158 448C168 452 170 462 162 468C170 472 168 482 160 486Z"
          strokeWidth={W}
          fill={HESHAN.skin}
          style={ink}
        />
        <path
          d="M288 516C290 456 280 430 260 420C246 412 230 418 228 430C226 440 234 446 242 448C232 452 230 462 238 468C230 472 232 482 240 486Z"
          strokeWidth={W}
          fill={HESHAN.skin}
          style={ink}
        />
        <path
          d="M158 448L144 446M162 468L146 466M242 448L256 446M238 468L254 466"
          fill="none"
          strokeWidth="2.2"
          style={ink}
        />
      </g>

      {/* Ears, then the face */}
      <ellipse cx="146" cy="184" rx="11" ry="17" strokeWidth={W} fill={HESHAN.skin} style={ink} />
      <ellipse cx="254" cy="184" rx="11" ry="17" strokeWidth={W} fill={HESHAN.skin} style={ink} />
      <path
        d="M148 176C148 128 170 104 200 104C230 104 252 128 252 176C252 222 232 250 200 254C168 250 148 222 148 176Z"
        strokeWidth={W}
        fill={HESHAN.skin}
        style={ink}
      />

      {/* Buzz cut, a little higher at the temples */}
      <path
        d="M150 162C146 122 168 96 200 96C232 96 254 122 250 162C246 146 238 134 226 128C214 134 186 134 174 128C162 134 154 146 150 162Z"
        strokeWidth={W}
        fill={HESHAN.hair}
        style={ink}
      />

      {/* Short beard along the jaw and chin, with a moustache */}
      <path
        d="M150 192C154 226 172 252 200 256C228 252 246 226 250 192C244 208 236 214 228 216C222 230 212 238 200 238C188 238 178 230 172 216C164 214 156 208 150 192Z"
        strokeWidth="2.6"
        fill={HESHAN.hair}
        style={ink}
      />
      <path
        d="M180 214C188 204 212 204 220 214C212 211 188 211 180 214Z"
        strokeWidth="2.4"
        fill={HESHAN.hair}
        style={ink}
      />
      <path d="M188 222Q200 226 212 222" fill="none" strokeWidth="2.6" style={ink} />

      <g fill="none" strokeWidth="4.5" stroke={HESHAN.hair} strokeLinecap="round">
        <path d="M164 157Q178 150 191 155" />
        <path d="M209 155Q222 150 236 157" />
      </g>
      <g fill={HESHAN.hair}>
        <ellipse cx="179" cy="172" rx="5.2" ry="6.4" />
        <ellipse cx="221" cy="172" rx="5.2" ry="6.4" />
      </g>
      <g fill="#fff">
        <circle cx="181" cy="169.4" r="1.9" />
        <circle cx="223" cy="169.4" r="1.9" />
      </g>
      <path
        d="M200 178Q195 194 202 198M194 198Q200 202 208 198"
        fill="none"
        strokeWidth="2.2"
        stroke={HESHAN.skinShade}
        strokeLinecap="round"
      />
    </svg>
  )
}

/* ---------- Saumya ---------- */

const SAUMYA = {
  skin: '#c99270',
  skinShade: '#ab7555',
  hair: '#24150f',
  hairShine: '#43281d',
  saree: '#2b3a7a',
  sareeShade: '#1f2b5e',
  blouse: '#36488c',
  silver: '#dcdfe6',
  silverShade: '#a9aebb',
  lips: '#a8566a',
}

/** A chandbali earring hanging from (x, y): a stud, a drop and two silver crescent tiers. */
function Chandbali({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="2.2" style={ink}>
      <circle cx="0" cy="0" r="3.6" fill={SAUMYA.silver} />
      <path d="M-4 5H4L2 13H-2Z" fill={SAUMYA.silver} />
      <path d="M-11 14C-11 27 11 27 11 14C7 20 -7 20 -11 14Z" fill={SAUMYA.silver} />
      <path d="M-15 26C-15 44 15 44 15 26C10 34 -10 34 -15 26Z" fill={SAUMYA.silverShade} />
      <g fill={SAUMYA.silver} strokeWidth="1.6">
        <circle cx="-9" cy="44" r="2.4" />
        <circle cx="0" cy="47" r="2.6" />
        <circle cx="9" cy="44" r="2.4" />
      </g>
    </g>
  )
}

/**
 * Saumya - Head of Cuddles & Calm: navy saree with the pallu over her left shoulder, silver
 * chandbalis, and Fluffinton peeking from behind that shoulder, paws hooked over the pallu.
 */
export function PortraitSaumya() {
  return (
    <svg {...svgProps}>
      <rect x="-40" y="-40" width="480" height="552" style={{ fill: 'var(--fluff-nose)' }} />
      <g style={{ fill: 'var(--fluff-fur)' }} opacity="0.8">
        <path d={sparkle(70, 104, 12)} />
        <path d={sparkle(330, 90, 9)} />
        <path d={sparkle(52, 246, 7)} />
      </g>

      <g transform="translate(-22 0)">
        {/* Hair, the part that falls behind her neck and shoulders */}
        <path
          d="M130 302C118 262 120 220 124 180C128 124 156 96 192 96C230 96 258 124 260 180C263 222 266 266 254 304C240 314 222 310 214 296L170 296C160 310 142 312 130 302Z"
          strokeWidth={W}
          fill={SAUMYA.hair}
          style={ink}
        />

        {/* Fluffinton behind her left shoulder: head first, the shoulder over his chin */}
        <FluffArt x={304} y={296} scale={0.5} rotate={28} />

        {/* Neck and shoulders */}
        <path d="M172 214V300H210V214Z" strokeWidth={W} fill={SAUMYA.skin} style={ink} />
        <path d="M172 236Q191 258 210 236V256Q191 270 172 256Z" fill={SAUMYA.skinShade} />
        <path
          d="M58 480C62 396 90 334 146 308C160 301 174 297 191 297C208 297 222 301 236 308C292 334 320 396 326 480Z"
          strokeWidth={W}
          fill={SAUMYA.skin}
          style={ink}
        />
        <path
          d="M150 330Q168 340 184 336M200 336Q216 340 228 332"
          fill="none"
          strokeWidth="2"
          style={ink}
          opacity="0.5"
        />

        {/* Sleeveless blouse: a thin strap on her right shoulder, a straight neckline */}
        <path d="M124 312L130 382" fill="none" strokeWidth="9" stroke={SAUMYA.blouse} strokeLinecap="round" />
        <path
          d="M84 480C84 430 96 396 120 382L272 372C292 392 300 430 302 480Z"
          strokeWidth={W}
          fill={SAUMYA.blouse}
          style={ink}
        />

        {/* The pallu: over her left shoulder and down across the front in soft pleats */}
        <path
          d="M226 302C258 300 294 318 310 350C322 380 326 430 328 480H120C154 432 192 384 212 346C220 330 224 316 226 302Z"
          strokeWidth={W}
          fill={SAUMYA.saree}
          style={ink}
        />
        <path d="M300 344C316 380 320 430 322 480H296C298 430 300 384 300 344Z" fill={SAUMYA.sareeShade} />
        <g fill="none" strokeWidth="2.4" style={ink} opacity="0.55">
          <path d="M244 326C228 376 196 428 170 480" />
          <path d="M270 334C256 386 234 436 220 480" />
          <path d="M292 352C286 396 278 440 272 480" />
        </g>

        <FluffArt x={304} y={296} scale={0.5} rotate={28} part="paws" />

        {/* Face */}
        <path
          d="M142 168C142 128 162 110 191 110C220 110 240 128 240 168C240 210 220 240 191 242C162 240 142 210 142 168Z"
          strokeWidth={W}
          fill={SAUMYA.skin}
          style={ink}
        />
        <g style={{ fill: 'var(--fluff-nose)' }} opacity="0.6">
          <ellipse cx="160" cy="196" rx="10" ry="5.5" />
          <ellipse cx="222" cy="196" rx="10" ry="5.5" />
        </g>
        <g fill="none" strokeWidth="3" stroke={SAUMYA.hair} strokeLinecap="round">
          <path d="M158 156Q169 149 181 155" />
          <path d="M201 155Q213 149 224 156" />
        </g>
        <g fill={SAUMYA.hair}>
          <ellipse cx="170" cy="173" rx="5.2" ry="6.6" />
          <ellipse cx="212" cy="173" rx="5.2" ry="6.6" />
        </g>
        <g fill="#fff">
          <circle cx="172" cy="170.4" r="1.9" />
          <circle cx="214" cy="170.4" r="1.9" />
        </g>
        <g fill="none" strokeWidth="2" style={ink}>
          <path d="M163 168Q170 162 178 167M159 166L163 168" />
          <path d="M204 167Q212 162 219 168M223 166L219 168" />
        </g>
        <path
          d="M192 180Q188 194 194 197"
          fill="none"
          strokeWidth="2.2"
          stroke={SAUMYA.skinShade}
          strokeLinecap="round"
        />
        <path d="M176 210Q191 224 207 209Q191 216 176 210Z" strokeWidth="2.2" fill={SAUMYA.lips} style={ink} />

        {/* Hair framing her face from a soft side part */}
        <path
          d="M198 104C168 104 148 124 142 160C138 196 140 232 134 268C150 250 156 214 158 180C161 146 176 124 198 118Z"
          strokeWidth={W}
          fill={SAUMYA.hair}
          style={ink}
        />
        <path
          d="M198 104C226 106 242 126 246 160C250 198 248 234 256 270C240 254 234 218 232 186C229 150 218 126 198 118Z"
          strokeWidth={W}
          fill={SAUMYA.hair}
          style={ink}
        />
        <path
          d="M186 112Q164 122 156 150"
          fill="none"
          strokeWidth="3"
          stroke={SAUMYA.hairShine}
          strokeLinecap="round"
        />

        <Chandbali x={146} y={202} />
        <Chandbali x={238} y={202} />
      </g>
    </svg>
  )
}
