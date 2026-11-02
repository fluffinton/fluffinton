/**
 * The Fluffinton logo: our odd-eyed white Persian's head on a Sky badge.
 *
 * - The cat's RIGHT eye is Persian Gold (it sits on the viewer's left); its LEFT eye is Sky.
 *   Never swap the eyes or make them match.
 * - Brand colours are fixed (not theme tokens): the badge reads the same in Day and Night.
 * - Under 32px the mark simplifies: no outline, pupils, glints or mouth; bigger eyes; the blue eye
 *   deepens to Sky Deep so it stays visible on the badge. `app/icon.svg` is that small version.
 * Spec: canvas board "05 Logo" and DESIGN_SYSTEM.md §7.
 */
const C = {
  badge: '#5cb9f7',
  skyDeep: '#1a6aa6',
  innerEar: '#bce2fc',
  coat: '#ffffff',
  line: '#0f2236',
  gold: '#f2b33d',
}

/* Same geometry as the hero cat (160×200 drawing), scaled into the 64×64 badge. */
const EARS = 'M43 46Q42 24 56 18Q65 25 68 34Z M117 46Q118 24 104 18Q95 25 92 34Z'
const INNER_EARS = 'M48 40Q48 28 56 24Q61 29 63 34Z M112 40Q112 28 104 24Q99 29 97 34Z'
const HEAD =
  'M80 24C98 24 112 32 118 46C126 50 128 60 123 66C128 72 124 82 116 84C110 94 96 100 80 100C64 100 50 94 44 84C36 82 32 72 37 66C32 60 34 50 42 46C48 32 62 24 80 24Z'
const FIT = 'translate(-5.6 6.77) scale(0.47)'

type MarkProps = {
  /** px number, or a CSS length such as "100%" (inherits the parent's size). */
  size?: number | string
  /** Give a title when the mark stands alone as a link or image; omit when text says "Fluffinton" next to it. */
  title?: string
  className?: string
}

export function LogoMark({ size = 40, title, className = '' }: MarkProps) {
  const small = typeof size === 'number' && size < 32
  const a11y = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const }

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`block shrink-0 ${className}`} {...a11y}>
      <circle cx="32" cy="32" r="32" fill={C.badge} />
      <g transform={FIT}>
        {small ? (
          <>
            <path d={`${EARS} ${HEAD}`} fill={C.coat} />
            <circle cx="65" cy="60" r="12" fill={C.gold} />
            <circle cx="95" cy="60" r="12" fill={C.skyDeep} />
          </>
        ) : (
          <>
            <path d={EARS} fill={C.coat} stroke={C.line} strokeWidth={3.4} strokeLinejoin="round" />
            <path d={INNER_EARS} fill={C.innerEar} />
            <path d={HEAD} fill={C.coat} stroke={C.line} strokeWidth={3.4} strokeLinejoin="round" />
            <circle cx="65" cy="60" r="10" fill={C.gold} stroke={C.line} strokeWidth={2.6} />
            <circle cx="95" cy="60" r="10" fill={C.badge} stroke={C.line} strokeWidth={2.6} />
            <ellipse cx="65" cy="60" rx="3.4" ry="7" fill={C.line} />
            <ellipse cx="95" cy="60" rx="3.4" ry="7" fill={C.line} />
            <circle cx="61.6" cy="56" r="2.4" fill={C.coat} />
            <circle cx="91.6" cy="56" r="2.4" fill={C.coat} />
            <path d="M76 71H84L80 75.5Z" fill={C.badge} />
            <path
              d="M80 75.5V78M80 78Q76.5 81.5 73 79M80 78Q83.5 81.5 87 79"
              fill="none"
              stroke={C.line}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </svg>
  )
}

/** Primary horizontal lockup: 40px badge + 27px italic Fraunces wordmark (header size). */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={40} />
      <span className="font-display text-[27px] font-[480] tracking-[-0.02em] italic font-wonk">Fluffinton</span>
    </span>
  )
}
