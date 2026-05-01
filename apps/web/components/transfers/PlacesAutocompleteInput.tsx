'use client'

declare const google: any

import { useEffect, useMemo, useRef, useState } from 'react'

type PlaceResult = {
  placeId: string
  description: string
  name?: string
  formattedAddress?: string
  location?: { lat: number; lng: number }
}

type Prediction = {
  place_id: string
  description: string
  structured_formatting?: {
    main_text?: string
    secondary_text?: string
  }
}

let googleMapsPlacesLoader: Promise<void> | null = null

function loadGoogleMapsPlaces(apiKey?: string | undefined): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.google?.maps?.places) return Promise.resolve()

  if (!googleMapsPlacesLoader) {
    googleMapsPlacesLoader = new Promise<void>((resolve, reject) => {
      const key = apiKey
      if (!key) return resolve()

      const existing = document.getElementById('google-maps-js') as HTMLScriptElement | null
      if (existing) {
        existing.addEventListener('load', () => resolve())
        existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps JS')))
        return
      }

      const script = document.createElement('script')
      script.id = 'google-maps-js'
      script.async = true
      script.defer = true
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&v=weekly`
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Google Maps JS'))
      document.head.appendChild(script)
    })
  }

  return googleMapsPlacesLoader
}

export default function PlacesAutocompleteInput({
  value,
  onValueChange,
  onPlaceSelect,
  placeholder,
  inputClassName = 'input-field',
  country,
  disabled,
}: {
  value: string
  onValueChange: (next: string) => void
  onPlaceSelect?: (place: PlaceResult) => void
  placeholder?: string
  inputClassName?: string
  country?: string
  disabled?: boolean
}) {
  const [ready, setReady] = useState(false)
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [statusHint, setStatusHint] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const serviceRef = useRef<any>(null)
  const placesRef = useRef<any>(null)

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
  const hasKey = Boolean(apiKey)

  useEffect(() => {
    let active = true
    setStatusHint(null)

    if (window.google?.maps?.places) {
      serviceRef.current = new window.google.maps.places.AutocompleteService()
      placesRef.current = new window.google.maps.places.PlacesService(document.createElement('div'))
      setReady(true)
      return
    }

    if (!hasKey) {
      setReady(false)
      return
    }

    loadGoogleMapsPlaces(apiKey)
      .then(() => {
        if (!active) return
        if (!window.google?.maps?.places) return
        serviceRef.current = new window.google.maps.places.AutocompleteService()
        placesRef.current = new window.google.maps.places.PlacesService(document.createElement('div'))
        setReady(true)
      })
      .catch(() => {
        if (!active) return
        setReady(false)
      })

    return () => {
      active = false
    }
  }, [hasKey, apiKey])

  const debouncedQuery = useRef<number | null>(null)

  const requestOptions = useMemo(() => {
    const base: any = {}
    if (country) base.componentRestrictions = { country }
    return base
  }, [country])

  const fetchPredictions = (input: string) => {
    if (!ready || !serviceRef.current) return
    if (!input.trim()) {
      setPredictions([])
      setOpen(false)
      setStatusHint(null)
      return
    }

    setLoading(true)
    serviceRef.current.getPlacePredictions(
      { input, ...requestOptions },
      (results: Prediction[] | null, status: string) => {
        setLoading(false)
        if (status && status !== 'OK') {
          const hint =
            status === 'REQUEST_DENIED' ? 'Google API key denied (check referrer restrictions / billing).' :
              status === 'OVER_QUERY_LIMIT' ? 'Google API quota exceeded.' :
                status === 'INVALID_REQUEST' ? 'Invalid request.' :
                  status === 'ZERO_RESULTS' ? null :
                    status
          setStatusHint(hint)
        } else {
          setStatusHint(null)
        }

        const next = Array.isArray(results) ? results : []
        setPredictions(next)
        setOpen(next.length > 0)
      },
    )
  }

  const handleInputChange = (next: string) => {
    onValueChange(next)
    if (!ready) return

    if (debouncedQuery.current) window.clearTimeout(debouncedQuery.current)
    debouncedQuery.current = window.setTimeout(() => fetchPredictions(next), 250)
  }

  const closeSoon = () => {
    window.setTimeout(() => setOpen(false), 120)
  }

  const selectPrediction = (p: Prediction) => {
    const description = p.description ?? ''
    onValueChange(description)
    setOpen(false)
    setPredictions([])

    if (!onPlaceSelect || !placesRef.current || !p.place_id) return
    placesRef.current.getDetails(
      {
        placeId: p.place_id,
        fields: ['place_id', 'name', 'formatted_address', 'geometry'],
      },
      (place: any, status: any) => {
        if (status !== window.google?.maps?.places?.PlacesServiceStatus?.OK || !place) return
        const loc = place.geometry?.location
        onPlaceSelect({
          placeId: place.place_id ?? p.place_id,
          description,
          name: place.name ?? undefined,
          formattedAddress: place.formatted_address ?? undefined,
          location: loc ? { lat: loc.lat(), lng: loc.lng() } : undefined,
        })
      },
    )
  }

  return (
    <div ref={rootRef} className="relative">
      <input
        type="text"
        className={inputClassName}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={e => handleInputChange(e.target.value)}
        onFocus={() => { if (predictions.length > 0) setOpen(true) }}
        onBlur={() => closeSoon()}
        autoComplete="off"
      />

      {open && (
        <div className="absolute left-0 right-0 mt-2 z-50 glass-dark rounded-xl border border-gold/20 shadow-deep overflow-hidden">
          <div className="max-h-72 overflow-auto">
            {predictions.map(p => (
              <button
                key={p.place_id}
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => selectPrediction(p)}
                className="w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sand text-sm truncate">
                      {p.structured_formatting?.main_text ?? p.description}
                    </p>
                    {(p.structured_formatting?.secondary_text || (p.structured_formatting?.main_text && p.description)) && (
                      <p className="text-sand/40 text-xs truncate mt-0.5">
                        {p.structured_formatting?.secondary_text ?? p.description}
                      </p>
                    )}
                  </div>
                  <span className="text-gold/60 text-xs whitespace-nowrap">Google</span>
                </div>
              </button>
            ))}
          </div>
          <div className="px-4 py-2 flex items-center justify-between text-[10px] text-sand/30">
            <span>{loading ? 'Searching…' : 'Suggestions'}</span>
            {!ready && hasKey && <span>Loading…</span>}
            {statusHint && <span className="text-amber-300/80">{statusHint}</span>}
            {!hasKey && <span className="text-amber-300/80">Missing `NEXT_PUBLIC_GOOGLE_MAPS_KEY`</span>}
          </div>
        </div>
      )}
    </div>
  )
}
