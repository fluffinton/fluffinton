/**
 * The Fluffinton logo: Casper, our odd-eyed white kitten, face on.
 * Source of truth: brand/logo.svg. Usage rules: brand/logo.md §1 and DESIGN_SYSTEM.md §7.
 *
 * - Casper's RIGHT eye is hazel (it sits on the viewer's left); his LEFT eye is sky blue.
 *   Never swap the eyes, recolour, stretch, crop or rotate the logo.
 * - Multi-colour, so the artwork keeps its own fills (not theme tokens).
 * - On dark backgrounds it sits inside a Cream circle (`variant="badge"`). `auto` is plain in Day, badge in Night.
 * - The shapes are defined once per page by <LogoSprite /> (app/layout.tsx); every logo draws them with <use>,
 *   so the 135 KB artwork stays out of the client bundle and appears in the HTML only once.
 */

/* brand/logo.svg's viewBox. scripts/brand-assets.mjs warns if it changes. */
const ART_VIEWBOX = '129 227 1791 1570'
const RATIO = 1791 / 1570
/* Smallest circle around the face (r 970) plus ~9% clear space. */
const BADGE = { cx: 1020, cy: 886, r: 1060 }
const BADGE_VIEWBOX = `${BADGE.cx - BADGE.r} ${BADGE.cy - BADGE.r} ${BADGE.r * 2} ${BADGE.r * 2}`
const CREAM = '#fcebd9'

type Variant = 'plain' | 'badge' | 'auto'

type LogoProps = {
  /** Height: px number, or a CSS length such as "100%" (inherits the parent's height). */
  size?: number | string
  /** plain = the face alone · badge = the face in a Cream circle (dark backgrounds) · auto = plain in Day, badge in Night. */
  variant?: Variant
  /** Give a title when the logo stands alone as a link or image; omit when text says "Fluffinton" next to it. */
  title?: string
  className?: string
}

function Art({
  size,
  badge,
  title,
  className,
}: {
  size: number | string
  badge: boolean
  title?: string
  className: string
}) {
  const ratio = badge ? 1 : RATIO
  const a11y = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const }
  const dims =
    typeof size === 'number'
      ? { width: Math.round(size * ratio * 10) / 10, height: size }
      : { style: { height: size, width: 'auto', aspectRatio: ratio } }

  return (
    <svg viewBox={badge ? BADGE_VIEWBOX : ART_VIEWBOX} className={`shrink-0 ${className}`} {...dims} {...a11y}>
      {badge && <circle cx={BADGE.cx} cy={BADGE.cy} r={BADGE.r} fill={CREAM} />}
      <use href="#fluffinton-logo" />
    </svg>
  )
}

export function Logo({ size = 40, variant = 'plain', title, className = '' }: LogoProps) {
  if (variant !== 'auto')
    return <Art size={size} badge={variant === 'badge'} title={title} className={`block ${className}`} />
  return (
    <>
      <Art size={size} badge={false} title={title} className={`block dark:hidden ${className}`} />
      <Art size={size} badge title={title} className={`hidden dark:block ${className}`} />
    </>
  )
}

/** Horizontal lockup: 40px logo + 27px italic Fraunces wordmark (header size). */
export function LogoLockup({ variant = 'auto', className = '' }: { variant?: Variant; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Logo size={40} variant={variant} />
      <span className="font-display text-[27px] font-[480] tracking-[-0.02em] italic font-wonk">Fluffinton</span>
    </span>
  )
}
