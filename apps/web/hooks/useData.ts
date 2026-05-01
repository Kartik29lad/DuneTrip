'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { api, PaginatedResponse, ApiResponse } from '@/lib/api-client'

type PaginationState = PaginatedResponse<unknown>['pagination']

const memoryCache = new Map<string, { data: unknown; pagination?: PaginationState; ts: number }>()
const CACHE_TTL_MS = 30_000 // 30s warm cache for list endpoints

// ── Generic list hook ────────────────────────────────────────────────────────
function useList<T>(endpoint: string, initialParams: Record<string, unknown> = {}) {
  const [data,       setData]       = useState<T[]>([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginationState>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [params,     setParams]     = useState(initialParams)
  const debounceRef                = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setParams(initialParams)
  }, [JSON.stringify(initialParams)])

  const fetch = useCallback(async (overrides?: Record<string, unknown>) => {
    const merged = { ...params, ...overrides } as Record<string, string | number | boolean | undefined>
    const key = `${endpoint}::${JSON.stringify(merged)}`

    const cached = memoryCache.get(key)
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      setData(cached.data as T[])
      if (cached.pagination) setPagination(cached.pagination)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await api.get<PaginatedResponse<T>>(endpoint, merged)
      setData(res.data)
      setPagination(res.pagination)
      memoryCache.set(key, { data: res.data, pagination: res.pagination, ts: Date.now() })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [endpoint, params])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => { fetch() }, 220)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [fetch])

  return { data, loading, error, pagination, params, setParams, refetch: fetch }
}

// ── Hotels ────────────────────────────────────────────────────────────────────
export interface Hotel {
  _id: string
  name: string
  slug: string
  description: string
  shortDescription: string
  stars: number
  category: 'budget' | 'midrange' | 'luxury' | 'ultra-luxury'
  coverImage?: string
  images: string[]
  gallery?: { url: string; alt?: string; isVisible?: boolean; sortOrder?: number }[]
  location: {
    address: string
    area: string
    city: string
    country?: string
    coordinates: [number, number]
  }
  amenities: string[]
  tags: string[]
  phone?: string
  website?: string
  email?: string
  contacts?: { label: string; type: 'phone' | 'email' | 'link' | 'whatsapp'; value: string; isVisible?: boolean; sortOrder?: number }[]
  highlights?: { text: string; icon?: string; isVisible?: boolean; sortOrder?: number }[]
  policies?: { title: string; content: string; isVisible?: boolean; sortOrder?: number }[]
  faq?: { question: string; answer: string; isVisible?: boolean; sortOrder?: number }[]
  seo?: { title?: string; description?: string; ogImage?: string }
  relatedHotels?: string[]
  nearbyAttractions?: string[]
  checkInTime?: string
  checkOutTime?: string
  transferPrice?: number
  distanceFromAirport?: number
  rating: number
  reviewCount: number
  isFeatured: boolean
  isActive: boolean
  sections?: { title: string; content: string; image?: string }[]
}

export function useHotels(initialParams = {}) {
  return useList<Hotel>('/api/hotels', initialParams)
}

export function useHotel(slug: string) {
  const [hotel,   setHotel]   = useState<Hotel | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api.get<ApiResponse<Hotel>>(`/api/hotels/${slug}`)
      .then(res => setHotel(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [slug])

  return { hotel, loading, error }
}

// ── Attractions ───────────────────────────────────────────────────────────────
export interface Attraction {
  _id: string
  name: string
  slug: string
  description: string
  shortDescription: string
  category: string
  coverImage?: string
  images: string[]
  location: { address: string; area: string; city: string; coordinates: [number, number] }
  admissionFee?: { adult?: number; child?: number; currency: string }
  openingHours?: Record<string, string>
  duration?: string
  tags: string[]
  transferPrice?: number
  distanceFromAirport?: number
  rating: number
  reviewCount: number
  isFeatured: boolean
  tips?: string
  sections?: { title: string; content: string; image?: string }[]
}

export function useAttractions(initialParams = {}) {
  return useList<Attraction>('/api/attractions', initialParams)
}

export function useAttraction(slug: string) {
  const [attraction, setAttraction] = useState<Attraction | null>(null)
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api.get<ApiResponse<Attraction>>(`/api/attractions/${slug}`)
      .then(res => setAttraction(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [slug])

  return { attraction, loading, error }
}

// ── Airports ──────────────────────────────────────────────────────────────────
export interface AirportTerminal {
  name: string
  description?: string
  airlines?: string
  facilities?: string
  pickupZone?: string
  sortOrder?: number
}

export interface AirportFacility {
  label: string
  available: boolean
  note?: string
}

export interface AirportTransport {
  type: string
  details: string
  operatingHours?: string
}

export interface AirportDuneTripService {
  label: string
  detail: string
}

export interface Airport {
  _id: string
  name: string
  slug: string
  code: string
  icaoCode?: string
  city: string
  country?: string
  description: string
  shortDescription?: string
  coverImage?: string
  images: string[]
  location: {
    address: string
    area?: string
    city?: string
    coordinates: [number, number]
  }
  technicalSpecs?: { key: string; value: string }[]
  terminals: AirportTerminal[]
  facilities?: AirportFacility[]
  transport?: AirportTransport[]
  dunetripServices?: AirportDuneTripService[]
  amenities: string[]
  sections?: { title: string; content: string; image?: string }[]
  importantNotes?: string
  transferHighlights?: { destination: string; duration: string; price: string }[]
  seo?: { title?: string; description?: string; ogImage?: string }
  isActive?: boolean
}

export function useAirports() {
  const [airports, setAirports] = useState<Airport[]>([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    api.get<ApiResponse<Airport[]>>('/api/airports')
      .then(res => setAirports(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [])

  return { airports, loading, error }
}

export function useAirport(slug: string) {
  const [airport, setAirport] = useState<Airport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api.get<ApiResponse<Airport>>(`/api/airports/${slug}`)
      .then(res => setAirport(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [slug])

  return { airport, loading, error }
}

// ── Ride Types ────────────────────────────────────────────────────────────────
export interface RideType {
  _id: string
  name: string
  slug: string
  description: string
  icon?: string
  coverImage?: string
  images: string[]
  passengerCapacity: number
  luggageCapacity: number
  features: string[]
  sections?: { title: string; content: string; image?: string }[]
  pricingRule: {
    basePrice: number
    pricePerKm: number
    minimumPrice: number
    airportSurcharge?: number
  }
  isPopular: boolean
  rideTypeId?: string // Used for backward compatibility in some views
}

// ── Vehicles ──────────────────────────────────────────────────────────────────
export interface Vehicle {
  _id: string
  make: string
  model: string
  year: number
  color: string
  plateNumber: string
  vin?: string
  rideTypeId: RideType // Populated
  passengerCapacity: number
  luggageCapacity: number
  images: string[]
  isActive: boolean
  maintenanceStatus: 'ready' | 'service_due' | 'in_service'
  specifications: Record<string, string>
  interiorFeatures: string[]
  technology: string[]
  safetyFeatures: string[]
  amenities: string[]
  bestFor: string[]
  createdAt: string
  updatedAt: string
}

export function useVehicles(initialParams = {}) {
  return useList<Vehicle>('/api/vehicles', initialParams)
}

export function useVehicle(id: string) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    api.get<ApiResponse<Vehicle>>(`/api/vehicles/${id}`)
      .then(res => setVehicle(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [id])

  return { vehicle, loading, error }
}

export function useRideTypes() {
  const [rideTypes, setRideTypes] = useState<RideType[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState<string | null>(null)

  useEffect(() => {
    api.get<ApiResponse<RideType[]>>('/api/ride-types')
      .then(res => setRideTypes(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [])

  return { rideTypes, loading, error }
}

export function useRideType(slug: string) {
  const [rideType, setRideType] = useState<RideType | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api.get<ApiResponse<RideType>>(`/api/ride-types/${slug}`)
      .then(res => setRideType(res.data))
      .catch(e  => setError(e.message))
      .finally(()=> setLoading(false))
  }, [slug])

  return { rideType, loading, error }
}

// ── Price estimate ─────────────────────────────────────────────────────────
export interface PriceEstimate {
  breakdown: {
    basePrice: number
    distanceCharge: number
    airportSurcharge: number
    nightSurcharge: number
    totalPrice: number
    currency: string
    distanceKm: number
  }
  estimatedDriveMinutes: number
  rideTypeName: string
  currency: string
}

export function usePriceEstimate() {
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  const fetch = useCallback(async (payload: Record<string, unknown>) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.post<ApiResponse<PriceEstimate>>('/api/transfers/estimate', payload)
      setEstimate(res.data)
      return res.data
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Estimate failed')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { estimate, loading, error, fetch }
}

// ── User bookings ──────────────────────────────────────────────────────────
export interface TransferBooking {
  _id: string
  bookingRef: string
  status: string
  transferType: string
  pickupLocation: { name: string; address: string; type: string }
  destination: { name: string; address: string; type: string }
  pickupTime: string
  flightNumber?: string
  passengerCount: number
  luggageCount: number
  price: number
  currency: string
  rideTypeId: { name: string; slug: string; icon?: string }
  driverId?: { name: string; phone: string; avatar?: string }
  createdAt: string
}

export function useUserBookings(params = {}) {
  return useList<TransferBooking>('/api/user/bookings', params)
}
