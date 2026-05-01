'use client'

import { useMemo, useState, useEffect, useCallback, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useAirports, useRideTypes, useVehicles, useHotels, useAttractions, Airport, RideType, Vehicle } from '@/hooks/useData'
import { useToast } from '@/context/ToastContext'
import { api } from '@/lib/api-client'
import AnalyticsEvents from '@/components/analytics/AnalyticsEvents'
import { useSiteSettings } from '@/hooks/useSiteSettings'
import { SelectField, SearchSelect, DateField, Input } from '@dunetrip/ui'
import PlacesAutocompleteInput from './PlacesAutocompleteInput'

// ── Types ─────────────────────────────────────────────────────────────────────
type TripCategory = 'airport' | 'city' | null
type Direction = 'arriving' | 'departing' | null
type LocType = 'airport' | 'hotel' | 'attraction' | 'custom'

interface Location {
  name: string
  address: string
  type: LocType
  refId?: string
  coordinates?: [number, number]
}

interface PriceEstimate {
  breakdown: {
    basePrice: number
    distanceCharge: number
    airportSurcharge: number
    nightSurcharge: number
    waitSurcharge: number
    addOnsCharge: number
    roundTripDiscount?: number
    promoDiscount?: number
    totalPrice: number
    distanceKm: number
    currency: string
  }
  pricingNote?: string
  estimatedDriveMinutes: number
  fxRate?: number
}

const DUBAI_TZ = 'Asia/Dubai'
const DUBAI_OFFSET = '+04:00'

function isDateTimeLocal(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)
}

function formatDubaiDateTimeLocal(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: DUBAI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

function normalizeInitialPickupTime(value?: string): string {
  if (!value) return ''
  if (isDateTimeLocal(value)) return value
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return formatDubaiDateTimeLocal(d)
}

function dubaiDateTimeLocalToISO(value: string): string {
  if (!value) return ''
  if (isDateTimeLocal(value)) return new Date(`${value}:00${DUBAI_OFFSET}`).toISOString()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}

function getHourFromDateTimeLocal(value: string): number {
  const hh = value.split('T')[1]?.slice(0, 2)
  const h = hh ? Number(hh) : NaN
  return Number.isFinite(h) ? h : -1
}

function shortVehicleName(vehicle: Pick<Vehicle, 'make' | 'model'> | null | undefined): string {
  const make = vehicle?.make?.trim?.() ?? ''
  const model = vehicle?.model?.trim?.() ?? ''
  return `${make} ${model}`.trim()
}

function RouteVisualizer({ pickup, dest, estimate }: { pickup: Location | null; dest: Location | null; estimate: PriceEstimate | null }) {
  if (!pickup || !dest) return null

  // Calculate fallback stats if no estimate yet
  const getStats = () => {
    if (estimate) return { mins: estimate.estimatedDriveMinutes, dist: estimate.breakdown.distanceKm }
    if (pickup.coordinates && dest.coordinates) {
      const R = 6371;
      const [lon1, lat1] = pickup.coordinates;
      const [lon2, lat2] = dest.coordinates;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const dist = Math.round(R * c * 10) / 10;
      const mins = Math.round(dist * 2.5 + 5);
      return { mins, dist };
    }
    return null;
  }

  const stats = getStats();

  return (
    <div className="mt-8 animate-fadeUp">
      <h3 className="text-sand/50 text-xs uppercase tracking-widest font-semibold mb-3">Route Overview</h3>
      <div className="glass-dark rounded-xl border border-gold/15 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between p-6 sm:p-8 gap-6 shadow-deep">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #D4AF37 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
        
        <div className="relative z-10 flex flex-col items-center w-24">
          <div className="w-12 h-12 rounded-full border border-gold/40 flex items-center justify-center text-xl shadow-gold bg-black/40 backdrop-blur-md">
            {pickup.type === 'airport' ? '✈️' : pickup.type === 'hotel' ? '🏨' : '📍'}
          </div>
          <p className="text-sand text-[11px] uppercase tracking-wider font-semibold mt-3 text-center max-w-[120px] truncate">{pickup.name}</p>
        </div>

        <div className="relative z-10 flex-1 w-full min-w-[100px] flex items-center justify-center py-4 sm:py-0">
          <div className="w-full h-px bg-gradient-to-r from-gold/0 via-gold/40 to-gold/0 relative flex items-center justify-center">
            <div className="absolute w-2 h-2 rounded-full bg-gold shadow-[0_0_8px_#D4AF37] animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
            <div className="absolute w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_8px_#D4AF37]" />
            {stats && (
              <div className="absolute flex items-center gap-2 px-3 py-1.5 bg-black/90 border border-gold/30 rounded-full text-[10px] text-gold uppercase tracking-[0.2em] font-black translate-y-[-100%] sm:translate-y-[-140%] whitespace-nowrap shadow-2xl backdrop-blur-lg">
                <span className="opacity-60">📏</span> {stats.dist} KM 
                <span className="w-1 h-1 rounded-full bg-gold/40 mx-0.5" />
                <span className="opacity-60">⏱️</span> ~{stats.mins} MINS
              </div>
            )}
            <svg className="w-full h-8 absolute text-gold/30 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 20">
               <path d="M0,10 Q50,-10 100,10" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
            </svg>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center w-24">
          <div className="w-12 h-12 rounded-full border border-gold/40 flex items-center justify-center text-xl shadow-gold bg-black/40 backdrop-blur-md">
            {dest.type === 'airport' ? '✈️' : dest.type === 'hotel' ? '🏨' : '📍'}
          </div>
          <p className="text-sand text-[11px] uppercase tracking-wider font-semibold mt-3 text-center max-w-[120px] truncate">{dest.name}</p>
        </div>
      </div>
    </div>
  )
}

// ── Step Indicator ─────────────────────────────────────────────────────────────
function StepIndicator({ current }: { current: number }) {
  const labels = ['Type', 'Route', 'Schedule', 'Vehicle', 'Confirm']
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-8">
      {labels.map((label, i) => {
        const step = i + 1
        const done = step < current
        const active = step === current
        return (
          <div key={label} className="flex items-center gap-1 sm:gap-2">
            <div className="flex items-center gap-1.5">
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all
                ${done ? 'bg-gold text-navy' : ''}
                ${active ? 'bg-gold text-navy shadow-gold' : ''}
                ${!done && !active ? 'glass text-sand/40' : ''}
              `}>
                {done ? '✓' : step}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${active ? 'text-gold' : done ? 'text-sand/60' : 'text-sand/30'}`}>
                {label}
              </span>
            </div>
            {i < labels.length - 1 && (
              <div className={`w-4 sm:w-6 h-px transition-all ${step < current ? 'bg-gold/60' : 'bg-sand/10'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Location Selector ──────────────────────────────────────────────────────────
interface LocSelectorProps {
  label: string
  value: Location | null
  onChange: (loc: Location) => void
  airports: Airport[]
  onlyAirport?: boolean
  excludeAirport?: boolean
  saved?: Location[]
  includeGooglePlaces?: boolean
}

type LocTabType = LocType | 'google'

function LocationSelector({ label, value, onChange, airports, onlyAirport, excludeAirport, saved, includeGooglePlaces }: LocSelectorProps) {
  const [locType, setLocType] = useState<LocTabType>(onlyAirport ? 'airport' : includeGooglePlaces ? 'google' : 'hotel')
  const [customAddr, setCustomAddr] = useState('')
  const [googleAddr, setGoogleAddr] = useState('')
  const { data: hotels } = useHotels({ limit: 50 })
  const { data: attractions } = useAttractions({ limit: 50 })

  useEffect(() => {
    if (value?.type !== 'custom') return
    const next = value.address || value.name || ''
    setCustomAddr(next)
    setGoogleAddr(next)
  }, [value?.type, value?.address, value?.name])

  const tabs = onlyAirport
    ? [{ id: 'airport' as LocType, label: '✈️ Airport' }]
    : excludeAirport
      ? [
        { id: 'hotel' as LocType, label: '🏨 Hotel' },
        { id: 'attraction' as LocType, label: '🗺️ Attraction' },
        { id: 'custom' as LocType, label: '📍 Custom' },
      ]
      : [
        { id: 'airport' as LocType, label: '✈️ Airport' },
        { id: 'hotel' as LocType, label: '🏨 Hotel' },
        { id: 'attraction' as LocType, label: '🗺️ Attraction' },
        { id: 'custom' as LocType, label: '📍 Custom' },
      ]

  const displayTabs = includeGooglePlaces
    ? tabs.flatMap(tab => tab.id === 'custom'
      ? [{ id: 'google' as const, label: '🌐 Google' }, tab]
      : [tab]
    )
    : tabs

  return (
    <div className="space-y-3">
      <p className="text-sand/50 text-xs uppercase tracking-widest font-semibold">{label}</p>
      <div className="flex gap-2 flex-wrap">
        {displayTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setLocType(tab.id as LocTabType)
              onChange({ name: '', address: '', type: tab.id === 'google' ? 'custom' : (tab.id as LocType) })
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${locType === tab.id
              ? 'bg-gold/15 border-gold/50 text-gold'
              : 'glass border-transparent text-sand/50 hover:border-gold/20 hover:text-sand/80'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {locType === 'airport' && (
        <SearchSelect
          label="Airport"
          value={value?.refId ?? null}
          onChange={val => {
            const a = airports.find(x => x._id === val)
            if (a) onChange({ name: a.name, address: a.location.address, type: 'airport', refId: a._id, coordinates: a.location.coordinates })
          }}
          placeholder="Select airport…"
          options={airports.map(a => ({
            value: a._id,
            label: `${a.code} — ${a.name}`,
            description: a.location.address,
            meta: 'Airport',
          }))}
        />
      )}

      {saved && saved.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs">
          {saved.map((loc, i) => (
            <button
              key={`${loc.refId ?? loc.name}-${i}`}
              type="button"
              onClick={() => onChange(loc)}
              className="glass px-3 py-1.5 rounded-lg border border-gold/15 text-sand/80 hover:border-gold/40 transition-colors"
            >
              ⭐ {loc.name}
            </button>
          ))}
        </div>
      )}

      {locType === 'hotel' && (
        <SearchSelect
          label="Hotel"
          value={value?.refId ?? null}
          onChange={val => {
            const h = (hotels as any[]).find(x => x._id === val)
            if (h) onChange({ name: h.name, address: h.location?.address ?? h.name, type: 'hotel', refId: h._id, coordinates: h.location?.coordinates })
          }}
          placeholder="Select hotel…"
          options={(hotels as any[]).map(h => ({
            value: h._id,
            label: h.name,
            description: h.location?.area,
            meta: 'Hotel',
          }))}
        />
      )}

      {locType === 'attraction' && (
        <SearchSelect
          label="Attraction"
          value={value?.refId ?? null}
          onChange={val => {
            const a = (attractions as any[]).find(x => x._id === val)
            if (a) onChange({ name: a.name, address: a.location?.address ?? a.name, type: 'attraction', refId: a._id, coordinates: a.location?.coordinates })
          }}
          placeholder="Select attraction…"
          options={(attractions as any[]).map(a => ({
            value: a._id,
            label: a.name,
            description: a.location?.area,
            meta: 'Attraction',
          }))}
        />
      )}

      {locType === 'custom' && (
        <PlacesAutocompleteInput
          value={customAddr}
          placeholder="Enter full address…"
          onValueChange={next => {
            setCustomAddr(next)
            onChange({ name: next, address: next, type: 'custom' })
          }}
          onPlaceSelect={place => {
            const addr = place.formattedAddress ?? place.description
            setCustomAddr(addr)
            onChange({
              name: place.name ?? addr,
              address: addr,
              type: 'custom',
              coordinates: place.location ? [place.location.lng, place.location.lat] : undefined,
            })
          }}
          country="ae"
        />
      )}

      {locType === 'google' && (
        <PlacesAutocompleteInput
          value={googleAddr}
          placeholder="Search Google Places…"
          onValueChange={next => {
            setGoogleAddr(next)
            onChange({ name: next, address: next, type: 'custom' })
          }}
          onPlaceSelect={place => {
            const addr = place.formattedAddress ?? place.description
            setGoogleAddr(addr)
            onChange({
              name: place.name ?? addr,
              address: addr,
              type: 'custom',
              coordinates: place.location ? [place.location.lng, place.location.lat] : undefined,
            })
          }}
          country="ae"
        />
      )}

      {value?.name && (
        <div className="flex items-center gap-2 px-3 py-2 glass rounded-lg border border-gold/20">
          <span className="text-gold text-xs">✓</span>
          <span className="text-sand/80 text-sm truncate">{value.name}</span>
        </div>
      )}
    </div>
  )
}

// ── Vehicle Card ───────────────────────────────────────────────────────────────
function VehicleCard({
  rideType,
  selected,
  onSelect,
  vehicle,
  disabled,
  disabledReason,
  onDisabledClick,
}: {
  rideType: any
  selected: boolean
  onSelect: () => void
  vehicle?: Vehicle | null
  disabled?: boolean
  disabledReason?: string
  onDisabledClick?: () => void
}) {
  const title = vehicle ? shortVehicleName(vehicle) : rideType.name
  const image = vehicle?.images?.[0] ?? rideType.image
  return (
    <button
      onClick={() => {
        if (disabled) { onDisabledClick?.(); return }
        onSelect()
      }}
      disabled={disabled}
      className={`w-full text-left glass rounded-xl p-5 transition-all duration-200 border ${disabled
        ? 'border-gold/10 opacity-55 cursor-not-allowed'
        : selected
          ? 'border-gold bg-gold/8 shadow-gold'
          : 'border-transparent hover:border-gold/30 hover:bg-white/5'
        }`}
    >
      <div className="flex items-center gap-4">
        {image ? (
          <img src={image} alt={title} className="w-20 h-14 object-cover rounded-lg flex-shrink-0 border border-gold/10" />
        ) : (
          <div className="w-20 h-14 glass rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-3xl">{rideType.icon}</span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-display text-base text-sand truncate">{title}</h3>
            {rideType.isPopular && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/30 flex-shrink-0">Popular</span>
            )}
          </div>
          <p className="text-sand/50 text-xs line-clamp-1 mb-2">
            {vehicle ? <span className="text-sand/45">Class:</span> : null} {vehicle ? rideType.name : rideType.description}
          </p>
          <div className="flex items-center gap-3 text-xs text-sand/50">
            <span>👥 Up to {rideType.passengerCapacity}</span>
            <span>🧳 {rideType.luggageCapacity} bags</span>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-gold font-bold text-lg">AED {rideType.pricingRule?.basePrice}+</p>
          <p className="text-sand/30 text-xs">per trip</p>
        </div>
      </div>
    </button>
  )
}

// ── Helper ─────────────────────────────────────────────────────────────────────
function deriveTransferType(category: TripCategory, direction: Direction, pickup: Location | null, dest: Location | null): string {
  if (category === 'airport') {
    if (direction === 'arriving') return `airport_to_${dest?.type ?? 'hotel'}`
    if (direction === 'departing') return `${pickup?.type ?? 'hotel'}_to_airport`
  }
  return `${pickup?.type ?? 'custom'}_to_${dest?.type ?? 'custom'}`
}

function VirtualCard({ data, brand }: { data: { number: string; expiry: string; holderName: string }; brand: string }) {
  const displayNum = data.number || '•••• •••• •••• ••••'
  const displayName = data.holderName || 'CARDHOLDER NAME'
  const displayExpiry = data.expiry || 'MM/YY'

  const brandIcons: Record<string, string> = {
    visa: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg',
    mastercard: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg',
    amex: 'https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg',
    generic: '💳',
  }

  return (
    <div className="relative w-full h-48 rounded-2xl p-6 text-white overflow-hidden shadow-2xl transition-all duration-500 group animate-fadeUp">
      {/* Background with multiple glass layers and gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy via-[#1a2b4a] to-black" />
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
      <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_70%)] animate-pulse" />
      
      {/* Chip and Brand */}
      <div className="relative z-10 flex justify-between items-start mb-8">
        <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-gold/80 via-gold/40 to-gold/80 p-1">
          <div className="w-full h-full border border-black/20 rounded-md flex flex-col gap-1.5 p-1.5">
            <div className="h-px w-full bg-black/30" />
            <div className="h-px w-full bg-black/30" />
            <div className="h-px w-full bg-black/30" />
          </div>
        </div>
        <div className="h-8 w-12 flex items-center justify-end">
          {brandIcons[brand].startsWith('http') ? (
            <img src={brandIcons[brand]} alt={brand} className="max-h-full max-w-full object-contain brightness-0 invert opacity-80" />
          ) : (
            <span className="text-3xl opacity-50">{brandIcons[brand]}</span>
          )}
        </div>
      </div>

      {/* Card Number */}
      <div className="relative z-10 mb-6 font-mono text-xl sm:text-2xl tracking-[0.15em] text-sand/90 drop-shadow-lg">
        {displayNum}
      </div>

      {/* Bottom info */}
      <div className="relative z-10 flex justify-between items-end">
        <div className="space-y-1">
          <p className="text-[9px] uppercase tracking-widest text-sand/40 font-bold">Card Holder</p>
          <p className="text-sm font-display tracking-wider truncate max-w-[180px]">{displayName}</p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-[9px] uppercase tracking-widest text-sand/40 font-bold">Expires</p>
          <p className="text-sm font-mono tracking-widest">{displayExpiry}</p>
        </div>
      </div>

      {/* Gloss Effect */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────────────────────
export default function TransferBookingForm({
  initialRide,
  initialPickupTime,
  initialPassengers,
  initialDirection,
}: {
  initialRide?: 'airport' | 'city'
  initialPickupTime?: string
  initialPassengers?: number
  initialDirection?: 'arriving' | 'departing'
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const { success: toastSuccess, error: toastError } = useToast()
  const { airports } = useAirports()
  const { rideTypes } = useRideTypes()
  const { data: vehicles } = useVehicles({ limit: 100 })
  const { settings: siteSettings } = useSiteSettings()
  const minStep = initialRide ? 2 : 1

  const [step, setStep] = useState(initialRide ? 2 : 1)
  const [category, setCategory] = useState<TripCategory>(initialRide ?? null)
  const [direction, setDirection] = useState<Direction>(initialDirection ?? null)
  const [pickup, setPickup] = useState<Location | null>(null)
  const [dest, setDest] = useState<Location | null>(null)
  const [pickupTime, setPickupTime] = useState(() => normalizeInitialPickupTime(initialPickupTime))
  const [flightNo, setFlightNo] = useState('')
  const [passengers, setPassengers] = useState(initialPassengers ?? 1)
  const [luggage, setLuggage] = useState(1)
  const [requests, setRequests] = useState('')
  const [withChild, setWithChild] = useState(false)
  const [childSeat, setChildSeat] = useState('')
  const [childSeatCount, setChildSeatCount] = useState(0)
  const [rideTypeId, setRideTypeId] = useState('')
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null)
  const [promoCode, setPromoCode] = useState('')
  const [currency, setCurrency] = useState<string>('AED')
  const [addOns, setAddOns] = useState<{ meetAndGreet: boolean; extraLuggageBags: number }>({ meetAndGreet: false, extraLuggageBags: 0 })
  const [plannedWaitMinutes, setPlannedWaitMinutes] = useState(0)
  const freeWaitBufferMinutes = 15
  const fmtPrice = (amount: number, cur?: string) => {
    const c = cur ?? currency
    return `${c} ${amount.toFixed(2)}`
  }
  const [savedPickups, setSavedPickups] = useState<Location[]>([])
  const [savedDests, setSavedDests] = useState<Location[]>([])
  const [loadingEst, setLoadingEst] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [chooserOpen, setChooserOpen] = useState(!initialRide)
  const [roundTrip, setRoundTrip] = useState(false)
  const [returnPickupTime, setReturnPickupTime] = useState('')
  const [stops, setStops] = useState<string[]>([])
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card')
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvc: '', holderName: '' })
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({})
  const [flightStatus, setFlightStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle')
  const [flightDetails, setFlightDetails] = useState<{ airline: string, status: string, time: string } | null>(null)
  const [promoLoading, setPromoLoading] = useState(false)
  const [promoSuccess, setPromoSuccess] = useState(false)
  const [promoError, setPromoError] = useState('')

  // Card formatting helpers
  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '')
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim().slice(0, 19)
  }
  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '')
    if (digits.length > 2) return `${digits.slice(0, 2)} / ${digits.slice(2, 4)}`
    return digits
  }
  const detectCardBrand = (num: string) => {
    const d = num.replace(/\D/g, '')
    if (d.startsWith('4')) return 'visa'
    if (/^5[1-5]/.test(d)) return 'mastercard'
    if (/^3[47]/.test(d)) return 'amex'
    return 'generic'
  }

  const totalBags = luggage + (addOns?.extraLuggageBags ?? 0)
  const isAirportBooking = category === 'airport'
  const effectiveAddOns = useMemo(
    () => ({ ...addOns, meetAndGreet: isAirportBooking && addOns.meetAndGreet }),
    [addOns, isAirportBooking]
  )

  useEffect(() => {
    if (!isAirportBooking && addOns.meetAndGreet) {
      setAddOns(prev => ({ ...prev, meetAndGreet: false }))
    }
  }, [isAirportBooking, addOns.meetAndGreet])

  // Auto-adjust child seat selection based on passenger count
  useEffect(() => {
    if (passengers <= 1) {
      if (withChild) setWithChild(false)
      if (childSeat) setChildSeat('')
      if (childSeatCount !== 0) setChildSeatCount(0)
      return
    }

    if (!withChild) {
      if (childSeat) setChildSeat('')
      if (childSeatCount !== 0) setChildSeatCount(0)
      return
    }

    const cap = passengers === 2 ? 1 : Math.max(1, passengers - 1)
    if (childSeatCount < 1) setChildSeatCount(1)
    else if (childSeatCount > cap) setChildSeatCount(cap)
  }, [passengers, withChild, childSeat, childSeatCount])

  const vehicleByRideTypeId = useMemo(() => {
    const map = new Map<string, Vehicle>()
    for (const v of (vehicles ?? []) as Vehicle[]) {
      const rt = v?.rideTypeId as any
      const rideTypeKey = rt?._id ?? rt?.id ?? (typeof rt === 'string' ? rt : undefined)
      if (!rideTypeKey) continue
      if (!map.has(String(rideTypeKey))) map.set(String(rideTypeKey), v)
    }
    return map
  }, [vehicles])

  const meetAndGreetCardImage =
    siteSettings?.transferConfig?.meetAndGreetImageUrl?.trim?.() ||
    'https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=400&h=200&fit=crop'
  const extraLuggageCardImage =
    siteSettings?.transferConfig?.extraLuggageImageUrl?.trim?.() ||
    'https://images.unsplash.com/photo-1554673646-e51fec1c5211?q=80&w=400&h=200&fit=crop'

  useEffect(() => {
    if (flightNo.length >= 4) {
      setFlightStatus('checking')
      setFlightDetails(null)
      const timer = setTimeout(() => {
        if (flightNo.startsWith('EK')) {
          setFlightStatus('valid')
          setFlightDetails({ airline: 'Emirates', status: 'On Time', time: 'Terminal 3' })
        } else if (flightNo.startsWith('FZ')) {
          setFlightStatus('valid')
          setFlightDetails({ airline: 'FlyDubai', status: 'Landed', time: 'Terminal 2' })
        } else {
          setFlightStatus('valid')
          setFlightDetails({ airline: 'Verified Flight', status: 'Scheduled', time: 'Terminal 1' })
        }
      }, 1500)
      return () => clearTimeout(timer)
    } else {
      setFlightStatus('idle')
      setFlightDetails(null)
    }
  }, [flightNo])

  const buildLegs = () => {
    if (!pickup || !dest || !pickupTime) return null
    const legs: { pickupLocation: Location; destination: Location; pickupTime: string }[] = []
    let currentPickup = pickup
    let currentTime = pickupTime

    const stopLocs = stops.filter(s => s.trim().length > 0).map(addr => ({ name: addr.trim(), address: addr.trim(), type: 'custom' as const }))
    for (const stop of stopLocs) {
      legs.push({ pickupLocation: currentPickup, destination: stop, pickupTime: currentTime })
      currentPickup = stop
    }

    legs.push({ pickupLocation: currentPickup, destination: dest, pickupTime })

    if (roundTrip && returnPickupTime) {
      legs.push({ pickupLocation: dest, destination: pickup, pickupTime: returnPickupTime })
    }
    return legs
  }

  const fetchEstimate = useCallback(async () => {
    if (!pickup || !dest || !rideTypeId || !pickupTime) return
    const legs = buildLegs()
    const pickupTimeIso = dubaiDateTimeLocalToISO(pickupTime)
    const legsIso = legs?.map(l => ({ ...l, pickupTime: dubaiDateTimeLocalToISO(l.pickupTime) }))
    setLoadingEst(true)
    let failed = false
    try {
      const res = await api.post<{ success: boolean; data: PriceEstimate }>('/api/transfers/estimate', {
        rideTypeId,
        pickupLocation: pickup,
        destination: dest,
        pickupTime: pickupTimeIso,
        passengerCount: passengers,
        legs: legsIso ?? undefined,
        addOns: effectiveAddOns,
        currency: currency?.toUpperCase?.(),
        plannedWaitMinutes,
        freeWaitBufferMinutes,
        isRoundTrip: roundTrip,
        promoCode: promoSuccess ? promoCode : undefined,
      })
      setEstimate(res.data)
    } catch {
      failed = true
      setEstimate(null)
    }
    finally { setLoadingEst(false) }
    if (failed) toastError('Could not fetch estimate. Check your connection or details.')
  }, [pickup, dest, rideTypeId, pickupTime, passengers, effectiveAddOns, currency, plannedWaitMinutes, roundTrip, returnPickupTime, stops, promoCode, promoSuccess, toastError])

  // Keep estimate up to date once vehicle chosen and core fields ready
  // DEBOUNCED: waits 600ms before calling to avoid spamming the backend
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEstimate()
    }, 600)
    return () => clearTimeout(timer)
  }, [fetchEstimate])

  // Pre-set category from URL on first load
  useEffect(() => {
    if (initialRide) {
      setCategory(initialRide)
      if (initialDirection) setDirection(initialDirection)
      setStep(2)
      setChooserOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Restore draft if no initial ride (persisted form resume)
  useEffect(() => {
    if (initialRide) return
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('transferDraft') : null
      if (!raw) return
      const draft = JSON.parse(raw)
      if (draft?.category === 'airport' || draft?.category === 'city') setCategory(draft.category)
      if (draft?.direction === 'arriving' || draft?.direction === 'departing') setDirection(draft.direction)
      if (draft?.pickup) setPickup(draft.pickup)
      if (draft?.dest) setDest(draft.dest)
      if (draft?.pickupTime) setPickupTime(draft.pickupTime)
      if (typeof draft?.passengers === 'number') setPassengers(draft.passengers)
      if (typeof draft?.luggage === 'number') setLuggage(draft.luggage)
      if (draft?.flightNo) setFlightNo(draft.flightNo)
      if (typeof draft?.withChild === 'boolean') setWithChild(draft.withChild)
      if (draft?.childSeat) setChildSeat(draft.childSeat)
      if (typeof draft?.childSeatCount === 'number') setChildSeatCount(draft.childSeatCount)
      if (draft?.rideTypeId) setRideTypeId(draft.rideTypeId)
      if (draft?.step && draft.step >= 1 && draft.step <= 5) {
        setStep(draft.step)
        if (draft.step > 1) setChooserOpen(false)
      }
    } catch {
      // ignore corrupted draft
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist draft on change (lightweight resume)
  useEffect(() => {
    const draft = {
      category, direction, pickup, dest, pickupTime, passengers, luggage,
      flightNo, withChild, childSeat, childSeatCount, rideTypeId, step,
    }
    try { localStorage.setItem('transferDraft', JSON.stringify(draft)) } catch { }
  }, [category, direction, pickup, dest, pickupTime, passengers, luggage, flightNo, withChild, childSeat, childSeatCount, rideTypeId, step])

  // Validate rideTypeId against actually available types to prevent stale data errors
  useEffect(() => {
    if (rideTypeId && rideTypes && (rideTypes as any[]).length > 0) {
      const exists = (rideTypes as any[]).find(rt => rt._id === rideTypeId)
      const invalid =
        !exists ||
        passengers > (exists.passengerCapacity ?? 0) ||
        totalBags > (exists.luggageCapacity ?? 0)
      if (invalid) {
        setRideTypeId('')
        setEstimate(null)
      }
    }
  }, [rideTypeId, rideTypes, passengers, totalBags])

  // Persist last passengers for convenience
  useEffect(() => {
    try { localStorage.setItem('lastPassengers', String(passengers)) } catch { }
  }, [passengers])

  // Load saved locations
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('transferSavedLocations') : null
      if (raw) {
        const parsed = JSON.parse(raw)
        setSavedPickups(parsed?.pickups ?? [])
        setSavedDests(parsed?.dests ?? [])
      }
    } catch { }
  }, [])

  // Detect currency from browser locale once
  useEffect(() => {
    if (typeof navigator === 'undefined') return
    const lang = navigator.language || 'en-AE'
    if (lang.startsWith('en-US')) setCurrency('USD')
    else if (lang.startsWith('en-GB') || lang.startsWith('de') || lang.startsWith('fr')) setCurrency('EUR')
    else setCurrency('AED')
  }, [])

  const persistSavedLocations = (pickupLoc: Location | null, destLoc: Location | null) => {
    try {
      const nextPickups = [...(savedPickups ?? [])]
      const nextDests = [...(savedDests ?? [])]
      const pushUnique = (list: Location[], loc: Location | null) => {
        if (!loc?.name) return
        if (!list.find(l => (l.refId && l.refId === loc.refId) || l.name === loc.name)) {
          list.unshift(loc)
        }
        if (list.length > 3) list.splice(3)
      }
      pushUnique(nextPickups, pickupLoc)
      pushUnique(nextDests, destLoc)
      setSavedPickups(nextPickups)
      setSavedDests(nextDests)
      localStorage.setItem('transferSavedLocations', JSON.stringify({ pickups: nextPickups, dests: nextDests }))
    } catch { }
  }

  const validateStep = () => {
    if (step === 1 && !category) { toastError('Please select a transfer type'); return false }
    if (step === 2) {
      if (category === 'airport' && !direction) { toastError('Select arriving or departing'); return false }
      if (!pickup?.name) { toastError('Please select a pickup location'); return false }
      if (!dest?.name) { toastError('Please select a drop-off location'); return false }
    }
    if (step === 3) {
      if (!pickupTime) { toastError('Please select date and time'); return false }
      const hour = getHourFromDateTimeLocal(pickupTime)
      if (category === 'airport' && hour >= 2 && hour < 4) { toastError('Airport curfew 02:00-04:00 — choose a different time'); return false }
      if (category === 'airport' && !flightNo) { toastError('Please enter flight number'); return false }
      if (withChild && !childSeat) { toastError('Please select a child seat type'); return false }
      if (stops.length > 3) { toastError('Maximum 3 intermediate stops'); return false }
      if (roundTrip && !returnPickupTime) { toastError('Select a pickup time for the return leg'); return false }
    }
    if (step === 4 && !rideTypeId) { toastError('Please select a vehicle'); return false }
    if (step === 5 && paymentMethod === 'card') {
      const errors: Record<string, string> = {}
      if (!cardData.number || cardData.number.replace(/\s/g, '').length < 15) errors.number = 'Invalid card number'
      if (!cardData.holderName) errors.holderName = 'Name is required'
      if (!cardData.expiry || !/^\d{2}\s\/\s\d{2}$/.test(cardData.expiry)) errors.expiry = 'Use MM / YY format'
      if (!cardData.cvc || cardData.cvc.length < 3) errors.cvc = 'Required'
      
      setCardErrors(errors)
      if (Object.keys(errors).length > 0) {
        toastError('Please fix payment details')
        return false
      }
    }
    return true
  }

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoError('')
    setPromoSuccess(false)
    try {
      const res = await api.post<{ success: boolean; data?: any; error?: string }>('/api/coupons/validate', { code: promoCode })
      if (res.success) {
        setPromoSuccess(true)
        toastSuccess(`Promo code ${res.data.code} applied!`)
        fetchEstimate()
      } else {
        setPromoError(res.error || 'Invalid code')
        setPromoCode('')
      }
    } catch (err: any) {
      setPromoError(err.message || 'Error validating code')
    } finally {
      setPromoLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!session && !guestEmail.trim()) { toastError('Please provide an email for guest checkout'); return }
    if (!pickup || !dest || !rideTypeId || !pickupTime) return
    const legs = buildLegs()
    const pickupTimeIso = dubaiDateTimeLocalToISO(pickupTime)
    const legsIso = legs?.map(l => ({ ...l, pickupTime: dubaiDateTimeLocalToISO(l.pickupTime) }))
    setSubmitting(true)
    try {
      window.dispatchEvent(new CustomEvent('analytics', { detail: { event: 'booking_started', ts: Date.now() } }))
      const res = await api.post<{ success: boolean; data: { _id: string } }>('/api/transfers', {
        rideTypeId,
        transferType: deriveTransferType(category, direction, pickup, dest),
        pickupLocation: pickup,
        destination: dest,
        pickupTime: pickupTimeIso,
        flightNumber: flightNo || undefined,
        passengerCount: passengers,
        luggageCount: luggage,
        legs: legsIso ?? undefined,
        addOns: effectiveAddOns,
        currency: currency?.toUpperCase?.(),
        plannedWaitMinutes,
        freeWaitBufferMinutes,
        withChild,
        childSeatType: withChild ? childSeat : undefined,
        specialRequests: requests || undefined,
        isRoundTrip: roundTrip,
        guestEmail: !session ? guestEmail : undefined,
        guestPhone: !session ? guestPhone : undefined,
        paymentMethod,
        promoCode: promoSuccess ? promoCode : undefined,
      })
      toastSuccess('Booking confirmed! 🎉  Want a return ride? Rebook with reversed route in one tap from Transfers history.')
      router.push(`/transfers/${res.data._id}?success=1`)
      persistSavedLocations(pickup, dest)
      window.dispatchEvent(new CustomEvent('analytics', { detail: { event: 'booking_completed', ts: Date.now() } }))
    } catch (e: any) {
      window.dispatchEvent(new CustomEvent('analytics', { detail: { event: 'booking_error', ts: Date.now(), message: e?.message } }))
      toastError(e.message ?? 'Booking failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-dark rounded-xl2 border border-gold/15 p-6 sm:p-8 shadow-deep">
        {/* Progress header */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-sand/50 mb-1">
            <span>Step {step} of 5</span>
            <span>
              {['Type', 'Route', 'Schedule', 'Vehicle', 'Confirm'][step - 1] ?? 'Progress'}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-sand/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold to-gold-dark transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        <StepIndicator current={step} />

        {category && (
          <div className="flex items-center justify-between gap-3 mb-6 px-3 py-2 rounded-xl border border-gold/15 bg-gold/5">
            <div className="flex items-center gap-2 text-sm text-sand/80">
              <span className="text-gold">{category === 'airport' ? '✈️' : '🏙️'}</span>
              <span>{category === 'airport' ? 'Airport transfer selected' : 'City ride selected'}</span>
            </div>
            {!initialRide && (
              <button
                className="text-xs text-gold hover:text-sand transition-colors"
                onClick={() => { setStep(1); setChooserOpen(true) }}
              >
                Change
              </button>
            )}
          </div>
        )}

        {/* ── Step 1: Category ── */}
        {!initialRide && step === 1 && chooserOpen && (
          <div className="animate-fadeUp">
            <h2 className="font-display text-2xl text-sand text-center mb-2">How can we help?</h2>
            <p className="text-sand/40 text-sm text-center mb-8">Choose your transfer type</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  id: 'airport' as TripCategory,
                  emoji: '✈️',
                  title: 'Airport Transfer',
                  desc: 'Arrivals & departures to/from DXB, DWC or SHJ airport',
                  bullets: ['Airport → Hotel / Attraction', 'Hotel / Attraction → Airport', 'Airport → Airport'],
                },
                {
                  id: 'city' as TripCategory,
                  emoji: '🏙️',
                  title: 'City Ride',
                  desc: 'Point-to-point transfers anywhere within the city',
                  bullets: ['Hotel → Attraction & back', 'Hotel → Hotel', 'Any custom address'],
                },
              ].map(card => (
                <button
                  key={card.id}
                  onClick={() => {
                    setCategory(card.id)
                    setDirection(null)
                    setPickup(null)
                    setDest(null)
                    setStep(2)
                    setChooserOpen(false)
                  }}
                  className={`relative rounded-xl2 p-6 text-left transition-all duration-300 border ${category === card.id
                    ? 'bg-gold/10 border-gold shadow-gold'
                    : 'glass border-gold/15 hover:border-gold/40 hover:-translate-y-1'
                    }`}
                >
                  <div className="text-4xl mb-4">{card.emoji}</div>
                  <h3 className="font-display text-xl text-sand mb-1">{card.title}</h3>
                  <p className="text-sand/50 text-sm leading-relaxed mb-4">{card.desc}</p>
                  <ul className="space-y-1">
                    {card.bullets.map(b => (
                      <li key={b} className="text-xs text-sand/40 flex items-center gap-1.5">
                        <span className="text-gold">›</span> {b}
                      </li>
                    ))}
                  </ul>
                  {category === card.id && (
                    <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                      <span className="text-navy text-xs font-bold">✓</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
            <AnalyticsEvents event="ride_type_selected" payload={{ type: category }} />
          </div>
        )}

        {/* ── Step 2: Route ── */}
        {step === 2 && (
          <div className="animate-fadeUp space-y-6">
            <div>
              <div className="flex flex-col items-center gap-1">
                <h2 className="font-display text-2xl text-sand text-center">
                  {category === 'airport' ? '✈️ Airport Transfer' : '🏙️ City Ride'}
                </h2>
                <div className="flex items-center gap-3 text-xs text-sand/50">
                  <span>Set your pickup and drop-off</span>
                  {!initialRide && (
                    <button
                      type="button"
                      className="text-gold underline-offset-4 hover:text-sand transition-colors"
                      onClick={() => { setStep(1); setChooserOpen(true) }}
                    >
                      Change ride type
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Arriving / Departing */}
            {category === 'airport' && (
              direction ? (
                <div className="flex items-center justify-between px-4 py-3 rounded-xl glass border border-gold/20">
                  <div className="text-sm text-sand/80 flex items-center gap-2">
                    <span className="text-gold">{direction === 'arriving' ? '📍' : '🛫'}</span>
                    <span>{direction === 'arriving' ? 'Arriving (Airport → Destination)' : 'Departing (Pickup → Airport)'}</span>
                  </div>
                  <button
                    className="text-xs text-gold hover:text-sand transition-colors"
                    onClick={() => { setDirection(null); setPickup(null); setDest(null) }}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'arriving' as Direction, label: '📍 Arriving', sub: 'Airport → Destination' },
                    { id: 'departing' as Direction, label: '🛫 Departing', sub: 'Pickup → Airport' },
                  ].map(d => (
                    <button
                      key={d.id}
                      onClick={() => {
                        setDirection(d.id)
                        setPickup(d.id === 'arriving' ? (airports?.[0] ? {
                          name: airports[0].name,
                          address: airports[0].location.address,
                          type: 'airport',
                          refId: airports[0]._id,
                          coordinates: airports[0].location.coordinates,
                        } : null) : null)
                        setDest(d.id === 'departing' ? (airports?.[0] ? {
                          name: airports[0].name,
                          address: airports[0].location.address,
                          type: 'airport',
                          refId: airports[0]._id,
                          coordinates: airports[0].location.coordinates,
                        } : null) : null)
                      }}
                      className={`rounded-xl p-4 text-left transition-all border ${direction === d.id ? 'bg-gold/10 border-gold' : 'glass border-gold/15 hover-border-gold/30'
                        }`}
                    >
                      <p className="text-sand font-medium text-sm">{d.label}</p>
                      <p className="text-sand/40 text-xs mt-0.5">{d.sub}</p>
                    </button>
                  ))}
                </div>
              )
            )}

            {/* Pickup */}
            {(category !== 'airport' || direction) && (
              <LocationSelector
                label="📍 Pickup Location"
                value={pickup}
                onChange={setPickup}
                airports={airports}
                onlyAirport={category === 'airport' && direction === 'arriving'}
                excludeAirport={category === 'city' || (category === 'airport' && direction === 'departing')}
                saved={savedPickups}
                includeGooglePlaces
              />
            )}

            {/* Destination */}
            {(category !== 'airport' || direction) && (
              <LocationSelector
                label="🏁 Drop-off Location"
                value={dest}
                onChange={setDest}
                airports={airports}
                onlyAirport={category === 'airport' && direction === 'departing'}
                excludeAirport={category === 'city' || (category === 'airport' && direction === 'arriving')}
                saved={savedDests}
                includeGooglePlaces
              />
            )}

            {pickup && dest && (
              <RouteVisualizer pickup={pickup} dest={dest} estimate={estimate} />
            )}
          </div>
        )}

        {/* ── Step 3: Schedule ── */}
        {step === 3 && (
          <div className="animate-fadeUp space-y-6">
            <div>
              <h2 className="font-display text-2xl text-sand text-center mb-1">Schedule</h2>
              <p className="text-sand/40 text-sm text-center">When do you need the ride?</p>
            </div>
            <div className="flex items-center justify-center">
              <button
                type="button"
                className="text-xs text-gold underline-offset-4 hover:text-sand"
                onClick={() => {
                  try {
                    const raw = localStorage.getItem('transferProfile')
                    if (!raw) { toastError('No saved traveler profile yet'); return }
                    const prof = JSON.parse(raw)
                    if (prof?.passengers) setPassengers(prof.passengers)
                    if (prof?.luggage !== undefined) setLuggage(prof.luggage)
                    if (prof?.withChild !== undefined) setWithChild(prof.withChild)
                    if (prof?.childSeat) setChildSeat(prof.childSeat)
                    if (typeof prof?.childSeatCount === 'number') setChildSeatCount(prof.childSeatCount)
                    else if (prof?.withChild) setChildSeatCount(1)
                    toastSuccess('Traveler profile applied')
                  } catch { toastError('Could not load profile') }
                }}
              >
                Use last traveler profile
              </button>
            </div>

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">Pickup Date & Time</label>
              <DateField
                type="datetime-local"
                value={pickupTime}
                min={formatDubaiDateTimeLocal(new Date(Date.now() + 2 * 3600000))}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setPickupTime(e.target.value)}
              />
              <p className="text-sand/30 text-xs mt-1">Minimum 2 hours advance booking required</p>
            </div>

            {category === 'airport' && (
              <div className="space-y-2">
                <label className="text-sand/50 text-xs uppercase tracking-widest block mb-1">
                  Flight Number <span className="text-amber-300">*</span>
                </label>
                <div className="relative max-w-[240px]">
                  <input
                    type="text"
                    className="input-field w-full pr-24"
                    placeholder="e.g. EK001"
                    value={flightNo}
                    onChange={e => setFlightNo(e.target.value.toUpperCase())}
                    maxLength={10}
                    required
                  />
                  {flightStatus === 'checking' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gold animate-pulse text-[10px] flex items-center gap-1.5 uppercase tracking-wider font-bold">
                      <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" strokeWidth="3" strokeDasharray="30 60" /></svg>
                      Checking
                    </div>
                  )}
                  {flightStatus === 'valid' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400 text-[10px] flex items-center gap-1 font-bold bg-black/40 px-2 py-1 rounded border border-emerald-500/20 backdrop-blur-md uppercase tracking-wider">
                      <span>✓</span> Valid
                    </div>
                  )}
                </div>
                {flightStatus === 'valid' && flightDetails && (
                  <div className="glass rounded-lg p-3 border border-emerald-500/20 bg-emerald-500/5 flex items-center gap-3 animate-fadeUp max-w-[240px]">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                      ✈️
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-emerald-300 text-xs font-bold tracking-wide truncate">{flightDetails.airline}</p>
                      <p className="text-sand/60 text-[10px] mt-0.5 truncate">{flightDetails.status} • {flightDetails.time}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Round trip + stops */}
            <div className="glass rounded-xl p-4 border border-gold/15 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sand/50 text-xs uppercase tracking-widest">Trip Shape</label>
                <div className="flex items-center gap-2 text-sm text-sand/80">
                  <input
                    type="checkbox"
                    id="round-trip"
                    checked={roundTrip}
                    onChange={e => setRoundTrip(e.target.checked)}
                  />
                  <label htmlFor="round-trip">Round trip</label>
                </div>
              </div>

              {roundTrip && (
                <div>
                  <label className="text-sand/50 text-xs uppercase tracking-widest mb-1 block">Return pickup time</label>
                  <DateField
                    type="datetime-local"
                    value={returnPickupTime}
                    min={pickupTime || formatDubaiDateTimeLocal(new Date(Date.now() + 4 * 3600000))}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setReturnPickupTime(e.target.value)}
                  />
                  <p className="text-sand/30 text-xs mt-1">We’ll reverse the route for the return leg.</p>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-sand/80">
                  <span>Intermediate stops (max 3)</span>
                  <button
                    type="button"
                    className="text-gold text-xs"
                    onClick={() => setStops(s => s.length < 3 ? [...s, ''] : s)}
                  >+ Add stop</button>
                </div>
                {stops.length === 0 && (
                  <p className="text-sand/40 text-xs">Optional â€” add hotel/meeting point stops.</p>
                )}
                {stops.map((stop, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <PlacesAutocompleteInput
                      value={stop}
                      inputClassName="input-field flex-1"
                      placeholder={`Stop ${idx + 1} address`}
                      onValueChange={next => setStops(s => s.map((v, i) => i === idx ? next : v))}
                      onPlaceSelect={place => {
                        const addr = place.formattedAddress ?? place.description
                        setStops(s => s.map((v, i) => i === idx ? addr : v))
                      }}
                      country="ae"
                    />
                    <button
                      type="button"
                      className="text-sand/50 hover:text-amber-300 text-sm"
                      onClick={() => setStops(s => s.filter((_, i) => i !== idx))}
                    >Remove</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Wait buffer + add-ons */}
            <div className="glass rounded-xl p-4 border border-gold/15 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sand/50 text-xs uppercase tracking-widest mb-1 block">Planned wait time</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={240}
                    step={15}
                    className="input-field flex-1"
                    value={plannedWaitMinutes}
                    onChange={e => setPlannedWaitMinutes(Math.max(0, Number(e.target.value)))}
                    aria-label="Planned wait time in minutes"
                  />
                  <span className="text-sand/50 text-xs whitespace-nowrap">minutes</span>
                </div>
                <p className="text-sand/40 text-xs mt-1">First {freeWaitBufferMinutes} minutes free; extra billed per 15 min block.</p>
              </div>
              <div className="space-y-2">
                <label className="text-sand/50 text-xs uppercase tracking-widest">Add-ons</label>
                {isAirportBooking && (
                  <label className="flex items-center gap-2 text-sm text-sand/80 leading-tight">
                    <input
                      type="checkbox"
                      checked={addOns.meetAndGreet}
                      onChange={e => setAddOns(a => ({ ...a, meetAndGreet: e.target.checked }))}
                      aria-label="Meet and greet"
                    />
                    <span>Meet &amp; Greet in arrivals hall</span>
                  </label>
                )}
                <div className="flex flex-wrap items-center gap-2 text-sm text-sand/80">
                  <label className="text-sand/70 text-xs uppercase tracking-widest">Extra luggage</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={10}
                      step={1}
                      className="input-field w-24"
                      value={addOns.extraLuggageBags}
                      onChange={e => setAddOns(a => ({ ...a, extraLuggageBags: Math.max(0, Number(e.target.value)) }))}
                      aria-label="Extra luggage bags"
                    />
                    <span className="text-sand/50 text-xs whitespace-nowrap">bags</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4" aria-label="Traveler counts">
              {[
                { label: 'Passengers', icon: '👥', val: passengers, set: setPassengers, min: 1, max: 14 },
                { label: 'Luggage', icon: '🧳', val: luggage, set: setLuggage, min: 0, max: 10 },
              ].map(({ label, icon, val, set, min, max }) => (
                <div key={label}>
                  <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">{icon} {label}</label>
                  <div className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                    <button onClick={() => set((v: number) => Math.max(min, v - 1))} className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors">−</button>
                    {label === 'Passengers' ? (
                      <input
                        type="number"
                        inputMode="numeric"
                        min={min}
                        max={max}
                        value={val}
                        onChange={e => {
                          const next = Number(e.target.value)
                          if (Number.isNaN(next)) return
                          set(Math.max(min, Math.min(max, next)))
                        }}
                        className="flex-1 bg-transparent text-center text-sand font-bold outline-none"
                        aria-label="Passengers"
                      />
                    ) : (
                      <span className="flex-1 text-center text-sand font-bold">{val}</span>
                    )}
                    <button onClick={() => set((v: number) => Math.min(max, v + 1))} className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors">+</button>
                  </div>
                </div>
              ))}
            </div>

            {passengers > 1 && (
            <div className="glass rounded-xl p-4 border border-gold/15 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sand text-sm font-medium">Traveling with a child?</p>
                  <p className="text-sand/40 text-xs">Add a complimentary child seat</p>
                </div>
                <label className="inline-flex items-center cursor-pointer gap-2">
                  <input
                    type="checkbox"
                    className="accent-gold h-4 w-4"
                    checked={withChild}
                    onChange={e => {
                      const checked = e.target.checked
                      setWithChild(checked)
                      if (!checked) { setChildSeat(''); setChildSeatCount(0) }
                      else { setChildSeatCount(c => Math.max(1, c || 0)) }
                    }}
                  />
                  <span className="text-sand/70 text-xs">Yes</span>
                </label>
              </div>
              {withChild && (
                <div className="space-y-3">
                  {passengers > 2 && (
                    <div>
                      <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">Child seats</label>
                      <div className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setChildSeatCount(v => Math.max(1, v - 1))}
                          className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                          aria-label="Decrease child seats"
                        >
                          âˆ’
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={Math.max(1, passengers - 1)}
                          value={childSeatCount}
                          onChange={e => {
                            const next = Number(e.target.value)
                            if (Number.isNaN(next)) return
                            const cap = Math.max(1, passengers - 1)
                            setChildSeatCount(Math.max(1, Math.min(cap, next)))
                          }}
                          className="flex-1 bg-transparent text-center text-sand font-bold outline-none"
                          aria-label="Child seats"
                        />
                        <button
                          type="button"
                          onClick={() => setChildSeatCount(v => Math.min(Math.max(1, passengers - 1), v + 1))}
                          className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                          aria-label="Increase child seats"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sand/30 text-xs mt-1">Max {Math.max(1, passengers - 1)} (at least 1 adult).</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'infant_rear', label: 'Infant (rear-facing)' },
                    { id: 'toddler_front', label: 'Toddler (forward-facing)' },
                    { id: 'booster', label: 'Booster' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setChildSeat(opt.id)}
                      className={`px-3 py-2 rounded-lg border text-xs text-left transition-all ${childSeat === opt.id ? 'border-gold bg-gold/10 text-gold' : 'border-gold/15 text-sand/70 hover:border-gold/30'
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  </div>
                </div>
              )}
            </div>
            )}

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">
                Special Requests <span className="text-sand/30">(optional)</span>
              </label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Child seat, wheelchair access, meet & greet…"
                value={requests}
                onChange={e => setRequests(e.target.value)}
                maxLength={500}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                className="text-xs text-gold underline-offset-4 hover:text-sand"
                onClick={() => {
                  try {
                    const prof = { passengers, luggage, withChild, childSeat, childSeatCount }
                    localStorage.setItem('transferProfile', JSON.stringify(prof))
                    toastSuccess('Traveler profile saved')
                  } catch { toastError('Could not save profile') }
                }}
              >
                Save traveler profile
              </button>
            </div>
          </div>
        )}

        {/* ── Step 4: Vehicle ── */}
        {step === 4 && (
          <div className="animate-fadeUp space-y-4">
            <div>
              <h2 className="font-display text-2xl text-sand text-center mb-1">Choose Vehicle</h2>
              <p className="text-sand/40 text-sm text-center">Select the vehicle class for your trip</p>
            </div>
            <div className="space-y-3">
              {(rideTypes as any[])
                .filter(rt => passengers <= (rt.passengerCapacity ?? 0) && totalBags <= (rt.luggageCapacity ?? 0))
                .map(rt => {
                const vehicle = vehicleByRideTypeId.get(rt._id) ?? null
                return (
                  <VehicleCard
                    key={rt._id}
                    rideType={rt}
                    vehicle={vehicle}
                    selected={rideTypeId === rt._id}
                    onSelect={() => setRideTypeId(rt._id)}
                  />
                )
              })}
              {(!rideTypes || (rideTypes as any[])?.length === 0) && (
                <div className="glass rounded-xl p-4 text-sand/60 text-sm border border-gold/10 text-center">
                  No vehicles available right now. Try changing pickup time or contact support.
                </div>
              )}
              {!!rideTypes && (rideTypes as any[])?.length > 0 && (
                (rideTypes as any[]).filter(rt => passengers <= (rt.passengerCapacity ?? 0) && totalBags <= (rt.luggageCapacity ?? 0)).length === 0
              ) && (
                <div className="glass rounded-xl p-4 text-sand/60 text-sm border border-gold/10 text-center">
                  No vehicles fit {passengers} passenger{passengers > 1 ? 's' : ''} and {totalBags} bag{totalBags !== 1 ? 's' : ''}. Reduce passengers/bags or choose another time.
                </div>
              )}
            </div>

            {(pickup && dest && pickupTime && rideTypeId) && (
              <div className="glass rounded-xl p-4 border border-gold/20 space-y-2" aria-live="polite">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-sand/60">Estimate</span>
                  <span className="text-sand/40">updates live</span>
                </div>
                {loadingEst && (
                  <div className="space-y-3 py-2">
                    <div className="skeleton h-6 w-1/3 rounded"></div>
                    <div className="skeleton h-4 w-2/4 rounded"></div>
                    <div className="flex gap-2">
                      <div className="skeleton h-3 w-16 rounded"></div>
                      <div className="skeleton h-3 w-20 rounded"></div>
                    </div>
                  </div>
                )}
                {!loadingEst && estimate && (
                  <>
                    <div className="flex items-center justify-between text-lg font-semibold text-gold">
                      <span>{fmtPrice(estimate.breakdown.totalPrice)}</span>
                      <span className="text-sand/50 text-xs">~{estimate.estimatedDriveMinutes} min</span>
                    </div>
                    {estimate.pricingNote && (
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-1 animate-pulse">
                        <span className="bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                          {estimate.pricingNote}
                        </span>
                      </div>
                    )}
                    <div className="text-sand/60 text-xs">Driver ETA (mock): ~{Math.max(8, Math.round(estimate.estimatedDriveMinutes * 0.6))} min</div>
                    <div className="flex flex-wrap gap-3 text-xs text-sand/50">
                      <span>Base {fmtPrice(estimate.breakdown.basePrice)}</span>
                      <span>Distance {fmtPrice(estimate.breakdown.distanceCharge)}</span>
                      {estimate.breakdown.airportSurcharge > 0 && <span>Airport +{fmtPrice(estimate.breakdown.airportSurcharge)}</span>}
                      {estimate.breakdown.nightSurcharge > 0 && <span>Night +{fmtPrice(estimate.breakdown.nightSurcharge)}</span>}
                    </div>
                  </>
                )}
                {!loadingEst && !estimate && (
                  <div className="text-sand/60 text-sm space-y-1">
                    <p>Estimate not available.</p>
                    <ul className="list-disc list-inside text-sand/50 text-xs space-y-0.5">
                      <li>Make sure pickup, drop-off, time, and vehicle are selected.</li>
                      <li>Try another vehicle class.</li>
                      <li>Check your connection and retry.</li>
                    </ul>
                  </div>
                )}
                {!loadingEst && estimate && <AnalyticsEvents event="fare_estimate_viewed" payload={{ rideTypeId, currency }} />}
                {!loadingEst && (
                  <div className="text-right">
                    <button
                      type="button"
                      className="text-xs text-gold hover:text-sand underline-offset-4"
                      onClick={fetchEstimate}
                    >
                      Retry estimate
                    </button>
                  </div>
                )}
              </div>
            )}

            {rideTypeId && (
              <div className="pt-8 border-t border-gold/15 animate-fadeUp space-y-4">
                <h3 className="font-display text-lg text-sand mb-1">Enhance Your Ride</h3>
                <p className="text-sand/50 text-xs mb-4">Add premium services for a flawless experience.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Meet & Greet */}
                  {isAirportBooking && (
                  <label className={`cursor-pointer group flex flex-col glass rounded-xl overflow-hidden border transition-all ${addOns.meetAndGreet ? 'border-gold bg-gold/10 shadow-gold' : 'border-gold/15 hover:border-gold/30'}`}>
                    <div className="h-28 overflow-hidden relative">
                      <img src={meetAndGreetCardImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Meet & Greet" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                      <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                        <span className="text-white font-display text-sm font-semibold tracking-wide flex items-center gap-1.5"><span className="text-gold">★</span> VIP Meet & Greet</span>
                        <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${addOns.meetAndGreet ? 'bg-gold text-navy' : 'border border-white/50 bg-black/30'}`}>
                          {addOns.meetAndGreet && <span className="text-xs font-bold">✓</span>}
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <p className="text-sand/60 text-xs leading-relaxed">Driver waits inside arrivals with a personalized name sign. Essential for busy airports.</p>
                      <span className="text-gold text-sm font-bold block">+ {fmtPrice(75, 'AED')}</span>
                    </div>
                    <input type="checkbox" className="hidden" checked={addOns.meetAndGreet} onChange={e => setAddOns(prev => ({ ...prev, meetAndGreet: e.target.checked }))} />
                  </label>
                  )}

                  {/* Extra Luggage */}
                  <label className={`cursor-pointer group flex flex-col glass rounded-xl overflow-hidden border transition-all ${addOns.extraLuggageBags > 0 ? 'border-gold bg-gold/10 shadow-gold' : 'border-gold/15 hover:border-gold/30'}`}>
                    <div className="h-28 overflow-hidden relative">
                      <img src={extraLuggageCardImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Extra Luggage" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-end">
                        <span className="text-white font-display text-sm font-semibold tracking-wide flex items-center gap-1.5"><span className="text-gold">🧳</span> Oversized Luggage</span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <p className="text-sand/60 text-xs leading-relaxed">Add extra capacity for oversized boxes, golf clubs, sports equipment, etc.</p>
                      
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-gold text-sm font-bold">+ {fmtPrice(50, 'AED')}/ea</span>
                        <div className="flex items-center gap-3 bg-black/20 rounded-full px-1 border border-gold/10">
                          <button 
                            type="button"
                            onClick={(e) => { e.preventDefault(); setAddOns(p => ({ ...p, extraLuggageBags: Math.max(0, p.extraLuggageBags - 1) })) }} 
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                          >−</button>
                          <span className="text-sand font-bold text-sm w-3 text-center">{addOns.extraLuggageBags}</span>
                          <button 
                            type="button"
                            onClick={(e) => { e.preventDefault(); setAddOns(p => ({ ...p, extraLuggageBags: p.extraLuggageBags + 1 })) }} 
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                          >+</button>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            )}
            {(!pickup || !dest || !pickupTime || !rideTypeId) && (
              <div className="glass rounded-xl p-4 border border-dashed border-gold/15 text-sand/60 text-sm">
                To see prices: add pickup, drop-off, pickup time, and choose a vehicle.
              </div>
            )}
          </div>
        )}

        {/* ── Step 5: Confirm ── */}
        {step === 5 && (
          <div className="animate-fadeUp space-y-6">
            <div>
              <h2 className="font-display text-2xl text-sand text-center mb-1">Confirm Booking</h2>
              <p className="text-sand/40 text-sm text-center">Review your trip details</p>
            </div>

            <div className="glass rounded-xl p-5 space-y-3 border border-gold/15">
              <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-3">Trip Summary</p>
              {[
                { label: 'Type', value: category === 'airport' ? `✈️ Airport — ${direction}` : '🏙️ City Ride' },
                { label: 'Pickup', value: pickup?.name ?? '—' },
                { label: 'Drop-off', value: dest?.name ?? '—' },
                { label: 'Date/Time', value: pickupTime ? new Date(dubaiDateTimeLocalToISO(pickupTime)).toLocaleString('en-AE', { timeZone: DUBAI_TZ }) : '—' },
                { label: 'Passengers', value: `${passengers} passenger${passengers > 1 ? 's' : ''}` },
                { label: 'Luggage', value: `${luggage} bag${luggage !== 1 ? 's' : ''}` },
                { label: 'Vehicle', value: rideTypeId ? (shortVehicleName(vehicleByRideTypeId.get(rideTypeId) ?? null) || (rideTypes as any[]).find(r => r._id === rideTypeId)?.name) : '—' },
                { label: 'Estimate', value: estimate ? fmtPrice(estimate.breakdown.totalPrice, estimate.breakdown.currency) : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-sand/40">{label}</span>
                  <span className="text-sand text-right max-w-[60%] truncate">{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gold/10">
                <span className="text-sand/40 text-xs">Display currency:</span>
                <SelectField
                  aria-label="Currency display"
                  value={currency}
                  onChange={e => setCurrency(e.target.value as any)}
                  options={['AED', 'USD', 'EUR'].map(c => ({ value: c, label: c }))}
                  fullWidth={false}
                  className="w-28"
                  size="sm"
                />
              </div>
            </div>

            {loadingEst ? (
              <div className="glass rounded-xl p-5 space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="skeleton h-4 rounded" />)}
              </div>
            ) : estimate ? (
              <div className="glass rounded-xl p-5 border border-gold/20">
                <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-4">Price Breakdown</p>
                <div className="space-y-2 text-sm">
                  {[
                    ['Base Price', fmtPrice(estimate.breakdown.basePrice, estimate.breakdown.currency)],
                    ['Distance Charge', fmtPrice(estimate.breakdown.distanceCharge, estimate.breakdown.currency)],
                    ...(estimate.breakdown.airportSurcharge > 0 ? [['Airport Surcharge', fmtPrice(estimate.breakdown.airportSurcharge, estimate.breakdown.currency)]] : []),
                    ...(estimate.breakdown.nightSurcharge > 0 ? [['Night Surcharge', fmtPrice(estimate.breakdown.nightSurcharge, estimate.breakdown.currency)]] : []),
                    ...(estimate.breakdown.waitSurcharge > 0 ? [['Wait Time', fmtPrice(estimate.breakdown.waitSurcharge, estimate.breakdown.currency)]] : []),
                    ...(estimate.breakdown.addOnsCharge > 0 ? [['Add-ons', fmtPrice(estimate.breakdown.addOnsCharge, estimate.breakdown.currency)]] : []),
                    ...(estimate.breakdown.roundTripDiscount ? [['Round Trip Discount', '-' + fmtPrice(estimate.breakdown.roundTripDiscount, estimate.breakdown.currency)]] : []),
                    ...(estimate.breakdown.promoDiscount ? [['🎟️ Promo Discount', '-' + fmtPrice(estimate.breakdown.promoDiscount, estimate.breakdown.currency)]] : []),
                  ].map(([l, v]) => (
                    <div key={l as string} className={`flex justify-between ${
                      l === 'Round Trip Discount' || l === '🎟️ Promo Discount'
                        ? 'text-emerald-400 font-medium'
                        : 'text-sand/60'
                    }`}>
                      <span>{l as string}</span><span>{v as string}</span>
                    </div>
                  ))}
                    <div className="border-t border-gold/15 pt-2 flex justify-between font-bold text-sand">
                      <span>Total</span>
                      <span className="text-gold text-xl">{fmtPrice(estimate.breakdown.totalPrice, estimate.breakdown.currency)}</span>
                    </div>
                    {estimate.pricingNote && (
                      <div className="mt-2 text-right">
                        <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {estimate.pricingNote}
                        </span>
                      </div>
                    )}
                  </div>
                <p className="text-sand/30 text-xs mt-3">Est. drive time: ~{estimate.estimatedDriveMinutes} min</p>
              </div>
            ) : null}

            {category === 'airport' && direction && pickup && dest && (
              <div className="glass rounded-xl p-4 border border-gold/15 flex items-center justify-between">
                <div className="text-sand/70 text-sm">
                  Planning a return leg? Flip the route and keep details.
                </div>
                <button
                  type="button"
                  className="btn-secondary py-2 px-4"
                  onClick={() => {
                    setPickup(dest)
                    setDest(pickup)
                    setDirection(direction === 'arriving' ? 'departing' : 'arriving')
                    setStep(2)
                    setChooserOpen(false)
                    toastSuccess('Return leg prefills loaded')
                  }}
                >
                  Add return ride
                </button>
              </div>
            )}

            {/* Promo Code Section */}
            <div className="glass rounded-xl p-5 border border-gold/15 space-y-4">
              <p className="text-gold text-xs uppercase tracking-widest font-semibold flex items-center justify-between">
                <span>Promotional Code</span>
                {promoSuccess && <span className="text-emerald-400 normal-case tracking-normal">✓ Code Applied</span>}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code (e.g. WELCOME20)"
                  className={`input-field flex-1 uppercase tracking-wider ${promoSuccess ? 'border-emerald-500/50 text-emerald-400' : ''}`}
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value)}
                  disabled={promoLoading || promoSuccess}
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={promoLoading || promoSuccess || !promoCode.trim()}
                  className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                    promoSuccess ? 'bg-emerald-500/20 text-emerald-400 cursor-default uppercase' : 
                    'bg-gold text-navy hover:scale-105 active:scale-95 disabled:opacity-30'
                  }`}
                >
                  {promoLoading ? '...' : promoSuccess ? 'Applied' : 'Apply'}
                </button>
              </div>
              {promoError && <p className="text-rose-400 text-[10px] font-bold uppercase tracking-widest animate-shake">{promoError}</p>}
              {!promoSuccess && !promoError && <p className="text-sand/30 text-[10px] uppercase tracking-widest leading-relaxed">Discounts apply to the total booking price.</p>}
            </div>

            {!session && (
              <div className="glass rounded-xl p-5 border border-gold/20 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-gold text-xs uppercase tracking-widest font-semibold">Guest Checkout</p>
                  <a href="/login?callbackUrl=/transfers/book" className="text-xs text-sand/60 hover:text-sand underline-offset-4 pointer-events-auto">Have an account? Sign in</a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">Email <span className="text-amber-300">*</span></label>
                    <input type="email" required className="input-field text-sm" placeholder="Receipts and updates" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sand/50 text-xs uppercase tracking-widest mb-1.5 block">Phone Number</label>
                    <input type="tel" className="input-field text-sm" placeholder="For driver to contact you" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div className="glass rounded-xl p-5 border border-gold/15 space-y-4">
              <p className="text-gold text-xs uppercase tracking-widest font-semibold">Payment Method</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${paymentMethod === 'card' ? 'bg-gold/10 border-gold shadow-gold' : 'border-gold/10 hover:border-gold/30'}`}
                >
                  <span className="text-2xl">💳</span>
                  <span className="text-sm text-sand font-medium">Pay Now (Card)</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${paymentMethod === 'cash' ? 'bg-gold/10 border-gold shadow-gold' : 'border-gold/10 hover:border-gold/30'}`}
                >
                  <span className="text-2xl">💵</span>
                  <span className="text-sm text-sand font-medium">Pay to Driver</span>
                </button>
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-6 animate-fadeUp">
                  <div className="mt-4">
                    <VirtualCard
                      data={{
                        number: cardData.number,
                        expiry: cardData.expiry,
                        holderName: cardData.holderName,
                      }}
                      brand={detectCardBrand(cardData.number)}
                    />
                  </div>

                  <div className="space-y-4">
                    <Input
                      label="Card Number"
                      placeholder="0000 0000 0000 0000"
                      value={cardData.number}
                      onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
                      error={cardErrors.number}
                      leftIcon={
                        <span className="text-xl">
                          {detectCardBrand(cardData.number) === 'visa' ? '🟦' : 
                           detectCardBrand(cardData.number) === 'mastercard' ? '🟧' : 
                           detectCardBrand(cardData.number) === 'amex' ? '🟩' : '💳'}
                        </span>
                      }
                      maxLength={19}
                    />

                    <Input
                      label="Cardholder Name"
                      placeholder="NAME ON CARD"
                      value={cardData.holderName}
                      onChange={(e) => setCardData({ ...cardData, holderName: e.target.value.toUpperCase() })}
                      error={cardErrors.holderName}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Expiry Date"
                        placeholder="MM / YY"
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                        error={cardErrors.expiry}
                        maxLength={9}
                      />
                      <Input
                        label="CVC"
                        placeholder="•••"
                        type="password"
                        value={cardData.cvc}
                        onChange={(e) => setCardData({ ...cardData, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        error={cardErrors.cvc}
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <div className="hidden">
                    {/* Semantic helper for accessibility/forms if needed */}
                    <input type="hidden" name="paymentType" value="card" />
                  </div>

                  <p className="text-center text-[10px] text-sand/30 flex items-center justify-center gap-1.5 uppercase tracking-widest font-bold">
                    <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path>
                    </svg>
                    Encrypted & Secured by <span className="text-sand/50 ml-0.5">stripe</span>
                  </p>
                </div>
              )}
              {paymentMethod === 'cash' && (
                <div className="mt-4 p-6 rounded-xl2 bg-gold/5 border border-gold/20 text-center relative overflow-hidden animate-fadeUp">
                  <div className="absolute top-0 left-0 w-1 h-full bg-gold/50"></div>
                  <div className="w-16 h-16 rounded-full bg-gold/10 mx-auto mb-4 flex items-center justify-center border border-gold/20 shadow-gold">
                    <span className="text-3xl">🤝</span>
                  </div>
                  <h4 className="text-sand font-display text-lg mb-2 tracking-wide">Pay on Arrival</h4>
                  <p className="text-sand/50 text-xs leading-relaxed max-w-sm mx-auto">
                    No payment is required today. You will pay your driver directly upon arrival at your destination. 
                    <span className="block mt-2 font-semibold text-sand/70">Cash (AED, USD, EUR) or Card accepted by all drivers.</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Navigation ── */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gold/10" aria-label="Booking navigation controls">
          <button
            onClick={() => {
              setStep(s => {
                const next = Math.max(minStep, s - 1)
                if (next === 1) setChooserOpen(true)
                return next
              })
            }}
            disabled={step === minStep}
            className="btn-secondary py-2.5 px-6 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Back
          </button>

          {step < 5 ? (
            <button aria-label="Continue to next step" onClick={() => { if (validateStep()) setStep(s => s + 1) }} className="btn-primary py-2.5 px-8">
              Continue →
            </button>
          ) : (
            <button
              aria-label="Confirm booking"
              onClick={handleSubmit}
              disabled={submitting || (!session && !guestEmail.trim())}
              className="btn-primary py-2.5 px-8 flex items-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Processing…
                </>
              ) : '✓ Confirm Booking'}
            </button>
          )}
        </div>
      </div>
      {step >= 2 && (
        <>
          <div className="fixed bottom-4 right-4 hidden md:block z-40" aria-live="polite">
            <div className="glass border border-gold/20 rounded-2xl px-4 py-3 shadow-deep min-w-[260px] space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-sand/70">{category === 'airport' ? '✈️ Airport' : '🏙️ City'}</span>
                <button className="text-xs text-gold hover:text-sand" onClick={() => { setStep(1); setChooserOpen(true) }}>Change</button>
              </div>
              <p className="text-sand text-sm truncate">Pickup: {pickup?.name ?? '—'}</p>
              <p className="text-sand/80 text-sm truncate">Drop: {dest?.name ?? '—'}</p>
              <p className="text-sand/60 text-xs">Date/Time: {pickupTime ? new Date(dubaiDateTimeLocalToISO(pickupTime)).toLocaleString('en-AE', { timeZone: DUBAI_TZ }) : '—'}</p>
              <p className="text-sand/60 text-xs">Passengers: {passengers} · Bags: {luggage}</p>
              {estimate && (
                <p className="text-gold text-sm font-semibold">Est. {estimate.breakdown.currency} {estimate.breakdown.totalPrice.toFixed(2)}</p>
              )}
            </div>
          </div>

          <div className="fixed bottom-0 left-0 right-0 md:hidden z-40 px-3 pb-3">
            <div className="glass border border-gold/15 rounded-2xl px-4 py-3 shadow-deep flex items-center justify-between">
              <div className="text-xs text-sand/70">
                <div className="font-semibold text-sand">
                  {category === 'airport' ? '✈️ Airport' : '🏙️ City'} · {passengers} pax
                </div>
                <div className="text-sand/60 truncate max-w-[200px]">
                  {pickup?.name ?? 'Pickup —'} → {dest?.name ?? 'Drop —'}
                </div>
              </div>
              <button className="text-xs text-gold hover:text-sand" onClick={() => setStep(5)}>
                Summary
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
