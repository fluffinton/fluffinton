'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
const ADDRESS = '25/32G Gramburg Place, Maharagama, Sri Lanka'
/** Where the pin sits: by BLEHMA on 2nd Lane, just off Granburg Place (Google spells it "Granburg"). */
const POSITION = { lat: 6.85172, lng: 79.93065 }
const ZOOM = 16
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS)}`

/* The map in house colours: cool mist land, sky water, quiet labels; no business pins or transit. */
const QUIET: google.maps.MapTypeStyle[] = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
]
const DAY: google.maps.MapTypeStyle[] = [
  ...QUIET,
  { elementType: 'geometry', stylers: [{ color: '#f2f7fb' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#4e5d6e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#ffffff' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#bce2fc' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#d3dfea' }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#ddf0fe' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#8fcffa' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#e6eef5' }] },
]
const NIGHT: google.maps.MapTypeStyle[] = [
  ...QUIET,
  { elementType: 'geometry', stylers: [{ color: '#0f1c2a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9fb0c2' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1520' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#123a59' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#1b2e40' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#142434' }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#17507c' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#123a59' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#142434' }] },
]
const stylesFor = () => (document.documentElement.dataset.theme === 'dark' ? NIGHT : DAY)

/** Loads the Maps JavaScript API once per page, on first need. Rejects on a bad key or a failed load. */
let loading: Promise<void> | null = null
function loadMaps(key: string) {
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as unknown as Record<string, unknown>
    w.__fluffintonMaps = () => resolve()
    w.gm_authFailure = () => reject(new Error('Google Maps rejected the key'))
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&v=weekly&loading=async&callback=__fluffintonMaps`
    s.async = true
    s.onerror = () => reject(new Error('Google Maps failed to load'))
    document.head.append(s)
  })
  return loading
}

/** The Sky paw pin from the illustrated placeholder, as real HTML on the map. Tip of the pin = the address. */
const PIN = `<svg width="46" height="56" viewBox="258 58 68 86" aria-hidden="true">
  <path d="M262 92C262 74 276 62 292 62S322 74 322 92C322 116 292 140 292 140S262 116 262 92Z" stroke-width="2.5" stroke-linejoin="round" style="fill:var(--primary);stroke:var(--art-line)"/>
  <g style="fill:var(--on-primary)"><ellipse cx="292" cy="94" rx="7" ry="6"/><circle cx="283" cy="84" r="2.6"/><circle cx="289" cy="80" r="2.6"/><circle cx="295" cy="80" r="2.6"/><circle cx="301" cy="84" r="2.6"/></g>
</svg>`

function addPin(map: google.maps.Map) {
  class Pin extends google.maps.OverlayView {
    el = document.createElement('div')
    onAdd() {
      this.el.innerHTML = PIN
      this.el.style.cssText =
        'position:absolute;transform:translate(-50%,-100%);filter:drop-shadow(0 8px 10px rgb(15 34 54 / .25))'
      this.getPanes()?.overlayMouseTarget.append(this.el)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.from(this.el.firstElementChild, { y: -26, autoAlpha: 0, duration: 0.7, ease: 'pounce', delay: 0.3 })
      }
    }
    draw() {
      const p = this.getProjection()?.fromLatLngToDivPixel(POSITION)
      if (p) Object.assign(this.el.style, { left: `${p.x}px`, top: `${p.y}px` })
    }
    onRemove() {
      this.el.remove()
    }
  }
  new Pin().setMap(map)
}

/**
 * Visit map: a house-styled Google map with the paw pin, loaded only when the card nears the screen.
 * Without a key, or if Google refuses it, the illustrated placeholder stays and the directions link still works.
 * Follows the Day/Night switch.
 */
export default function VisitMap({ className = '' }: { className?: string }) {
  const card = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = card.current
    if (!KEY || !host) return
    let map: google.maps.Map | null = null
    let themeWatch: MutationObserver | null = null
    let cancelled = false

    const start = () =>
      loadMaps(KEY)
        .then(() => google.maps.importLibrary('maps'))
        .then(() => {
          if (cancelled || !canvas.current) return
          map = new google.maps.Map(canvas.current, {
            center: POSITION,
            zoom: ZOOM,
            styles: stylesFor(),
            disableDefaultUI: true,
            zoomControl: true,
            clickableIcons: false,
            gestureHandling: 'cooperative', // the page keeps scrolling; ctrl/⌘ + scroll zooms
            keyboardShortcuts: canvas.current.clientWidth >= 480, // on small maps that link pushes Google's attribution off the edge
            backgroundColor: 'transparent',
          })
          addPin(map)
          google.maps.event.addListenerOnce(map, 'tilesloaded', () => !cancelled && setReady(true))
          themeWatch = new MutationObserver(() => map?.setOptions({ styles: stylesFor() }))
          themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
        })
        .catch(() => setReady(false))

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        start()
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(host)

    return () => {
      cancelled = true
      io.disconnect()
      themeWatch?.disconnect()
    }
  }, [])

  return (
    <div
      ref={card}
      data-visit-card
      role="group"
      aria-label={`Map: Fluffinton, ${ADDRESS}`}
      className={`relative h-60 overflow-hidden rounded-[20px] border border-line bg-surface ${className}`}
    >
      {/* Illustrated placeholder: shown until the map has drawn, and kept if it can't load */}
      <svg
        viewBox="0 0 520 240"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <rect width="520" height="240" style={{ fill: 'var(--canvas-alt)' }} />
        <path
          d="M-10 70C120 90 220 40 330 80S470 150 540 120M60 -10C90 80 70 160 110 260M300 -10C280 90 340 170 320 260M-10 190C140 170 300 210 540 180"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          style={{ stroke: 'var(--surface)' }}
        />
        <circle cx="420" cy="60" r="34" style={{ fill: 'var(--primary-soft)' }} />
        <path
          d="M262 92C262 74 276 62 292 62S322 74 322 92C322 116 292 140 292 140S262 116 262 92Z"
          strokeWidth="2.5"
          strokeLinejoin="round"
          style={{ fill: 'var(--primary)', stroke: 'var(--art-line)' }}
        />
        <g style={{ fill: 'var(--on-primary)' }}>
          <ellipse cx="292" cy="94" rx="7" ry="6" />
          <circle cx="283" cy="84" r="2.6" />
          <circle cx="289" cy="80" r="2.6" />
          <circle cx="295" cy="80" r="2.6" />
          <circle cx="301" cy="84" r="2.6" />
        </g>
      </svg>
      <div
        ref={canvas}
        className={`absolute inset-0 transition-opacity duration-700 ease-silk ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <a
        href={DIRECTIONS}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="link"
        className="absolute top-3.5 left-3.5 z-[1] inline-flex h-11 items-center gap-2 rounded-full bg-surface px-4 text-[14px] font-semibold text-ink shadow-[0_6px_14px_-6px_rgb(15_34_54/0.35)] transition-colors duration-500 ease-silk hover:text-primary-deep"
      >
        Get directions
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
        <span className="sr-only">(opens Google Maps in a new tab)</span>
      </a>
    </div>
  )
}
