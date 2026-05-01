import { NextRequest, NextResponse } from 'next/server'

const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? ''

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams.get('input')?.trim()
  if (!input || input.length < 2) {
    return NextResponse.json({ predictions: [] })
  }

  if (!GOOGLE_API_KEY) {
    return NextResponse.json({ predictions: [], error: 'Missing Google API key' }, { status: 500 })
  }

  try {
    // Use the legacy Place Autocomplete endpoint (well-supported, simple)
    const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json')
    url.searchParams.set('input', input)
    url.searchParams.set('key', GOOGLE_API_KEY)
    url.searchParams.set('components', 'country:ae')
    url.searchParams.set('types', 'establishment|geocode')
    url.searchParams.set('language', 'en')

    const res = await fetch(url.toString(), { next: { revalidate: 60 } })
    const data = await res.json()

    if (data.status === 'REQUEST_DENIED') {
      console.error('[Places API] Request denied:', data.error_message)
      return NextResponse.json({ predictions: [], error: data.error_message }, { status: 403 })
    }

    const predictions = (data.predictions ?? []).map((p: any) => ({
      place_id: p.place_id,
      description: p.description,
      structured_formatting: p.structured_formatting ?? null,
    }))

    return NextResponse.json({ predictions })
  } catch (err: any) {
    console.error('[Places API] Error:', err.message)
    return NextResponse.json({ predictions: [], error: 'Failed to fetch' }, { status: 500 })
  }
}

// Place Details endpoint for getting coordinates after selection
export async function POST(req: NextRequest) {
  const body = await req.json()
  const placeId = body.placeId

  if (!placeId || !GOOGLE_API_KEY) {
    return NextResponse.json({ result: null })
  }

  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/details/json')
    url.searchParams.set('place_id', placeId)
    url.searchParams.set('key', GOOGLE_API_KEY)
    url.searchParams.set('fields', 'place_id,name,formatted_address,geometry')

    const res = await fetch(url.toString(), { next: { revalidate: 300 } })
    const data = await res.json()

    if (data.status !== 'OK' || !data.result) {
      return NextResponse.json({ result: null })
    }

    const r = data.result
    return NextResponse.json({
      result: {
        placeId: r.place_id,
        name: r.name,
        formattedAddress: r.formatted_address,
        location: r.geometry?.location
          ? { lat: r.geometry.location.lat, lng: r.geometry.location.lng }
          : null,
      },
    })
  } catch {
    return NextResponse.json({ result: null })
  }
}
