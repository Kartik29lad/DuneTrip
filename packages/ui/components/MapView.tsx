'use client'

declare const google: any

import { useEffect, useRef, useState } from 'react'

export interface LatLng {
  lat: number
  lng: number
}

export interface MapViewProps {
  origin?:      LatLng | string
  destination?: LatLng | string
  center?:      LatLng
  zoom?:        number
  height?:      string
  className?:   string
  showRoute?:   boolean
  apiKey?:      string
  markers?:     Array<{ position: LatLng; label?: string; title?: string }>
  onLoad?:      () => void
}

declare global {
  interface Window {
    google: typeof google
    initGoogleMap?: () => void
  }
}

function coordsToString(loc: LatLng | string): string {
  if (typeof loc === 'string') return loc
  return `${loc.lat},${loc.lng}`
}

export function MapView({
  origin,
  destination,
  center,
  zoom      = 12,
  height    = '400px',
  className = '',
  showRoute = true,
  apiKey,
  markers   = [],
  onLoad,
}: MapViewProps) {
  const mapRef    = useRef<HTMLDivElement>(null)
  const [error,   setError]   = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const key = apiKey ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY

  // Embed mode (no JS API key) — use iframe for route previews
  if (showRoute && origin && destination) {
    const src = `https://www.google.com/maps/embed/v1/directions?key=${key}&origin=${encodeURIComponent(coordsToString(origin))}&destination=${encodeURIComponent(coordsToString(destination))}&mode=driving&language=en`
    return (
      <div className={`map-container overflow-hidden ${className}`} style={{ height }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-mid z-10">
            <div className="text-center">
              <div className="text-3xl mb-2 animate-float">🗺️</div>
              <p className="text-sand/40 text-sm">Loading map…</p>
            </div>
          </div>
        )}
        <iframe
          title="Route map"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={src}
          onLoad={() => { setLoading(false); onLoad?.() }}
          onError={() => { setError('Map unavailable'); setLoading(false) }}
        />
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-mid">
            <div className="text-center">
              <p className="text-4xl mb-2">📍</p>
              <p className="text-sand/50 text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Static map embed for single-location view
  if (center || (markers.length === 1 && markers[0].position)) {
    const loc  = center ?? markers[0].position
    const mSrc = `https://www.google.com/maps/embed/v1/place?key=${key}&q=${loc.lat},${loc.lng}&zoom=${zoom}`
    return (
      <div className={`map-container overflow-hidden relative ${className}`} style={{ height }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-mid z-10">
            <div className="text-3xl animate-float">🗺️</div>
          </div>
        )}
        <iframe
          title="Location map"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={mSrc}
          onLoad={() => { setLoading(false); onLoad?.() }}
        />
      </div>
    )
  }

  // Fallback placeholder
  return (
    <div
      className={`map-container flex items-center justify-center bg-navy-mid ${className}`}
      style={{ height }}
    >
      <div className="text-center p-8">
        <div className="text-5xl mb-3 opacity-40">🗺️</div>
        <p className="text-sand/40 text-sm">Select pickup and destination to preview route</p>
      </div>
    </div>
  )
}


