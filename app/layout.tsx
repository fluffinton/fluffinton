import type { Metadata, Viewport } from 'next'
import { DM_Mono, Fraunces, Instrument_Sans } from 'next/font/google'
import LogoSprite from '@/components/LogoSprite'
import MascotSprite from '@/components/mascot/MascotSprite'
import SmoothScroll from '@/components/SmoothScroll'
import './globals.css'

/* Display serif - variable, with the SOFT (rounded serifs) and WONK axes the brand relies on. */
const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
  display: 'swap',
})

/* UI + body sans - variable 400–700. */
const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
})

/* Meta mono - indices, eyebrows, prices, code. */
const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Fluffinton - Cat boarding',
  description: 'Sun-warmed suites, slow mornings and a care team that learns every whisker.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8faf5' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1520' },
  ],
}

/**
 * Runs before first paint:
 *  - picks the theme (saved choice → OS preference) so there is no light/dark flash;
 *  - adds `js` so [data-reveal] content stays hidden until GSAP sets the intro state.
 * Keep the storage key in sync with components/ThemeToggle.tsx.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('fluffinton-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){d.dataset.theme='light'}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${instrumentSans.variable} ${dmMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      {/* Extensions like Grammarly add attributes to <body> before React loads; ignore that mismatch. */}
      <body className="bg-canvas text-ink" suppressHydrationWarning>
        <LogoSprite />
        <MascotSprite />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  )
}
