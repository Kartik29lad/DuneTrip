// ─── Shared DuneTrip Type Definitions ─────────────────────────────────────────
import { z } from 'zod'

// ── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthUser {
  _id:       string
  name:      string
  email:     string
  phone?:    string
  avatar?:   string
  role:      'user' | 'admin' | 'customer' | 'driver'
  isActive:  boolean
  emailVerified?: boolean
  phoneVerified?: boolean
  kycStatus?: 'pending' | 'verified' | 'rejected'
  fraudFlag?: boolean
  createdAt: string
}

// ── Location ──────────────────────────────────────────────────────────────────
export interface GeoLocation {
  type:        'Point'
  coordinates: [number, number]   // [lng, lat]
}

export interface AddressLocation {
  address:     string
  area:        string
  city:        string
  country?:    string
  coordinates: [number, number]
}

// ── Airport ───────────────────────────────────────────────────────────────────
export interface Airport {
  _id:         string
  name:        string
  slug:        string
  code:        string
  city:        string
  country:     string
  description: string
  coverImage?: string
  location:    AddressLocation
  terminals:   { name: string; description?: string }[]
  amenities:   string[]
  isActive:    boolean
}

// ── Hotel ─────────────────────────────────────────────────────────────────────
export type HotelCategory = 'budget' | 'midrange' | 'luxury' | 'ultra-luxury'

export interface Hotel {
  _id:                 string
  name:                string
  slug:                string
  description:         string
  shortDescription:    string
  stars:               number
  category:            HotelCategory
  coverImage?:         string
  images:              string[]
  location:            AddressLocation
  amenities:           string[]
  tags:                string[]
  phone?:              string
  website?:            string
  checkInTime?:        string
  checkOutTime?:       string
  transferPrice?:      number
  distanceFromAirport?: number
  rating:              number
  reviewCount:         number
  isFeatured:          boolean
  isActive:            boolean
}

// ── Attraction ────────────────────────────────────────────────────────────────
export type AttractionCategory =
  | 'adventure' | 'cultural' | 'shopping' | 'dining'
  | 'landmark'  | 'entertainment' | 'beach' | 'nature'

export interface Attraction {
  _id:                 string
  name:                string
  slug:                string
  description:         string
  shortDescription:    string
  category:            AttractionCategory
  coverImage?:         string
  images:              string[]
  location:            AddressLocation
  admissionFee?:       { adult?: number; child?: number; currency: string }
  openingHours?:       Record<string, string>
  duration?:           string
  tips?:               string
  tags:                string[]
  transferPrice?:      number
  distanceFromAirport?: number
  rating:              number
  reviewCount:         number
  isFeatured:          boolean
  isActive:            boolean
}

// ── Ride Type ─────────────────────────────────────────────────────────────────
export interface PricingRule {
  basePrice:        number
  pricePerKm:       number
  minimumPrice:     number
  airportSurcharge: number
  nightSurcharge:   number
  waitFeePer15?:    number
  meetAndGreetFee?: number
  extraLuggageFeePerBag?: number
  currency:         string
}

export interface RideType {
  _id:               string
  name:              string
  slug:              string
  description:       string
  icon?:             string
  passengerCapacity: number
  luggageCapacity:   number
  features:          string[]
  pricingRule:       PricingRule
  isPopular:         boolean
  isActive:          boolean
}

// ── Transfer Booking ──────────────────────────────────────────────────────────
export type TransferType =
  | 'airport_to_hotel'
  | 'hotel_to_airport'
  | 'airport_to_airport'
  | 'airport_to_attraction'
  | 'attraction_to_airport'

export type BookingStatus =
  | 'scheduled'
  | 'driver_assigned'
  | 'driver_arriving'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

export interface BookingLocation {
  name:        string
  address:     string
  type:        'airport' | 'hotel' | 'attraction' | 'custom'
  refId?:      string
  coordinates?: [number, number]
}

export interface TransferBooking {
  _id:             string
  bookingRef:      string
  userId:          string | AuthUser
  rideTypeId:      string | RideType
  driverId?:       string | Driver
  vehicleId?:      string | Vehicle
  transferType:    TransferType
  status:          BookingStatus
  pickupLocation:  BookingLocation
  destination:     BookingLocation
  pickupTime:      string
  flightNumber?:   string
  passengerCount:  number
  luggageCount:    number
  price:           number
  currency:        string
  specialRequests?: string
  isRoundTrip:     boolean
  statusHistory:   { status: BookingStatus; timestamp: string; note?: string }[]
  createdAt:       string
  updatedAt:       string
}

// ── Driver ────────────────────────────────────────────────────────────────────
export interface Driver {
  _id:           string
  userId:        string | AuthUser
  name:          string
  email:         string
  phone:         string
  licenseNumber: string
  avatar?:       string
  vehicleId?:    string | Vehicle
  isAvailable:   boolean
  isVerified:    boolean
  rating:        number
  totalTrips:    number
  createdAt:     string
}

// ── Vehicle ───────────────────────────────────────────────────────────────────
export interface Vehicle {
  _id:                string
  make:               string
  model:              string
  year:               number
  color:              string
  plateNumber:        string
  vin?:               string
  rideTypeId?:        string | RideType
  passengerCapacity:  number
  luggageCapacity:    number
  images?:            string[]
  isActive:           boolean
  maintenanceStatus?: 'ready' | 'service_due' | 'in_service'
  registrationExpiry?: string
  insuranceExpiry?:    string
  lastServiceDate?:    string
  nextServiceDate?:    string
  notes?:              string
  specifications?:    Record<string, string>
  interiorFeatures?:  string[]
  technology?:        string[]
  safetyFeatures?:    string[]
  amenities?:         string[]
  bestFor?:           string[]
  assignedDriver?:     {
    _id?:           string
    name?:          string
    email?:         string
    phone?:         string
    licenseNumber?: string
    isAvailable?:   boolean
    isVerified?:    boolean
  } | null
  tripStats?: {
    totalTrips?: number
    lastTripAt?: string | null
  }
  createdAt?: string
  updatedAt?: string
}

// ── Review ────────────────────────────────────────────────────────────────────
export interface Review {
  _id:        string
  userId:     string | AuthUser
  bookingId:  string | TransferBooking
  targetId:   string
  targetModel: 'Driver' | 'Hotel' | 'Attraction'
  rating:     number
  comment?:   string
  aspects:    { cleanliness?: number; punctuality?: number; professionalism?: number; value?: number }
  isPublished: boolean
  createdAt:  string
}

// ── API Responses ─────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success:   boolean
  message:   string
  data:      T
}

export interface PaginatedResponse<T> {
  success:    boolean
  message:    string
  data:       T[]
  pagination: {
    total:        number
    page:         number
    limit:        number
    totalPages:   number
    hasNextPage:  boolean
    hasPrevPage:  boolean
  }
}

// ── Price Estimate ────────────────────────────────────────────────────────────
export interface PriceBreakdown {
  basePrice:        number
  distanceCharge:   number
  airportSurcharge: number
  nightSurcharge:   number
  totalPrice:       number
  currency:         string
  distanceKm:       number
}

export interface PriceEstimate {
  breakdown:             PriceBreakdown
  estimatedDriveMinutes: number
  rideTypeName:          string
  currency:              string
}

// ── Trip Planner ──────────────────────────────────────────────────────────────
export interface TripActivity {
  time:            string
  activity:        string
  location:        string
  tip?:            string
  transferNeeded?: boolean
}

export interface TripDay {
  day:        number
  title:      string
  activities: TripActivity[]
}

export interface TripPlan {
  title:           string
  overview:        string
  bestTimeToVisit: string
  days:            TripDay[]
  travelTips:      string[]
}
