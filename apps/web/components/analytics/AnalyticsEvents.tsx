'use client'

import { useEffect } from 'react'

type EventName =
  | 'ride_type_selected'
  | 'fare_estimate_viewed'
  | 'booking_started'
  | 'booking_completed'
  | 'booking_error'

interface Props {
  event: EventName
  payload?: Record<string, any>
}

export default function AnalyticsEvents({ event, payload }: Props) {
  useEffect(() => {
    const detail = { event, payload, ts: Date.now() }
    // Stub: replace with real analytics provider (GA, Segment, etc.)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('analytics', { detail }))
    }
  }, [event, payload])

  return null
}
