import { LOGO_ART } from './logo-art'

/**
 * The logo's shapes, defined once per page. Every <Logo /> draws them with <use href="#fluffinton-logo">.
 * Server component: keep it imported only from app/layout.tsx so the artwork never reaches the client bundle.
 */
export default function LogoSprite() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="absolute">
      <defs>
        <g id="fluffinton-logo" dangerouslySetInnerHTML={{ __html: LOGO_ART }} />
      </defs>
    </svg>
  )
}
