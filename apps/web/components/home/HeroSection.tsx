'use client'

import React, { Fragment, useMemo, useState, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { DateField } from '@dunetrip/ui'
import { PlaneIcon, BuildingIcon, CalendarIcon, UsersIcon } from '@/components/ui/Icons'

interface HeroRideCategory {
  id: string
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface HeroDirection {
  value: string | number
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface HeroPassengerOption {
  value: number
  label: string
  isEnabled?: boolean
  sortOrder?: number
}

interface HeroContent {
  badge: string
  title: string
  subtitle: string
  cityHints: string[]
  stats: Array<{ value: string; label: string }>
}

interface HeroSectionProps {
  content?: HeroContent
  transferConfig?: {
    rideCategories: HeroRideCategory[]
    airportDirections: HeroDirection[]
    passengerOptions: HeroPassengerOption[]
    minimumAdvanceHours: number
    helperText?: string
  }
}

const DEFAULT_CONTENT: HeroContent = {
  badge: 'Pre-scheduled luxury transfers across Dubai',
  title: 'Your Journey Through Dubai\nStarts Here',
  subtitle: 'Airport transfers, city rides, luxury hotels and iconic attractions - all in one place.',
  cityHints: ['Hotel to Attraction', 'Hotel to Hotel', 'Custom to Custom', 'Attraction to Hotel'],
  stats: [
    { value: '50K+', label: 'Transfers' },
    { value: '4.9★', label: 'Rating' },
    { value: '24/7', label: 'Support' },
  ],
}

const DEFAULT_TRANSFER_CONFIG = {
  rideCategories: [
    { id: 'airport', label: 'Airport Transfer', description: 'To / from DXB, DWC, SHJ', isEnabled: true, sortOrder: 0 },
    { id: 'city', label: 'City Ride', description: 'Anywhere in Dubai', isEnabled: true, sortOrder: 1 },
  ],
  airportDirections: [
    { value: 'arriving', label: 'Arriving', description: 'Airport to Destination', isEnabled: true, sortOrder: 0 },
    { value: 'departing', label: 'Departing', description: 'Pickup to Airport', isEnabled: true, sortOrder: 1 },
  ],
  passengerOptions: Array.from({ length: 14 }, (_, index) => ({
    value: index + 1,
    label: `${index + 1} Passenger${index === 0 ? '' : 's'}`,
    isEnabled: true,
    sortOrder: index,
  })),
  minimumAdvanceHours: 2,
  helperText: 'Instant confirmation · 2-hour minimum advance booking · No hidden fees',
}

const CATEGORY_ICONS: Record<string, any> = {
  airport: PlaneIcon,
  city: BuildingIcon,
}

export default function HeroSection({
  content = DEFAULT_CONTENT,
  transferConfig = DEFAULT_TRANSFER_CONFIG,
}: HeroSectionProps) {
  const router = useRouter()
  const [category, setCategory] = useState<string | null>(null)
  const [direction, setDirection] = useState<string | null>(null)
  const [date, setDate] = useState('')
  const [passengers, setPassengers] = useState(1)

  const rideCategories = [...transferConfig.rideCategories]
    .filter(item => item.isEnabled !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  const airportDirections = [...transferConfig.airportDirections]
    .filter(item => item.isEnabled !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  const passengerOptions = [...transferConfig.passengerOptions]
    .filter(item => item.isEnabled !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  const selectedCategory = rideCategories.find(item => item.id === category) ?? null
  const passengerBounds = useMemo(() => {
    const values = passengerOptions
      .map(option => option.value)
      .filter(value => typeof value === 'number' && Number.isFinite(value))
    const min = values.length ? Math.max(1, Math.min(...values)) : 1
    const max = values.length ? Math.max(min, Math.max(...values)) : 14
    return { min, max }
  }, [passengerOptions])

  const handleBook = () => {
    const params = new URLSearchParams()
    if (category) params.set('ride', category)
    if (category === 'airport' && direction) params.set('direction', direction)
    if (date) params.set('pickupTime', date)
    if (passengers) params.set('passengers', String(passengers))
    const query = params.toString()
    router.push(`/transfers/book${query ? `?${query}` : ''}`)
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-navy">
        <div className="absolute inset-0 bg-desert-radial" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c9a84c' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-gold/8 rounded-full blur-2xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="flex justify-center mb-8">
          <div className="glass px-5 py-2 rounded-full inline-flex items-center gap-2.5 border-gold/30 animate-fadeUp">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold" />
            <span className="text-gold/90 text-sm font-medium tracking-wide">
              {content.badge}
            </span>
          </div>
        </div>

        <div className="text-center mb-10 animate-fadeUp">
          <h1 className="font-display text-display-xl text-sand mb-5">
            {content.title.split('\n').map((line, index) => (
              <Fragment key={`${line}-${index}`}>
                {index > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </h1>
          <p className="text-sand/60 text-lg max-w-xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        <div className="glass-dark rounded-xl3 p-6 lg:p-8 shadow-deep border border-gold/20 animate-fadeUp max-w-3xl mx-auto">
          <p className="text-sand/40 text-xs uppercase tracking-widest text-center mb-5 font-semibold">
            Where are you going?
          </p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {rideCategories.map(card => (
              <button
                key={card.id}
                onClick={() => {
                  setCategory(prev => prev === card.id ? null : card.id)
                  setDirection(null)
                }}
                className={`relative rounded-xl p-4 text-left transition-all duration-200 border ${
                  category === card.id
                    ? 'bg-gold/10 border-gold shadow-gold'
                    : 'glass border-gold/15 hover:border-gold/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors ${category === card.id ? 'text-gold' : 'text-gold/40'}`}>
                    {React.createElement(CATEGORY_ICONS[card.id] || BuildingIcon, { size: 24 })}
                  </div>
                  <div>
                    <p className="text-sand font-semibold text-sm">{card.label}</p>
                    <p className="text-sand/40 text-xs mt-0.5">{card.description}</p>
                  </div>
                </div>
                {category === card.id && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-gold flex items-center justify-center">
                    <span className="text-navy text-xs font-bold">✓</span>
                  </div>
                )}
              </button>
            ))}
          </div>

          {category === 'airport' && airportDirections.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-5">
              {airportDirections.map(item => (
                <button
                  key={String(item.value)}
                  onClick={() => {
                    const nextValue = String(item.value)
                    setDirection(prev => prev === nextValue ? null : nextValue)
                  }}
                  className={`rounded-xl p-3 text-left transition-all border ${
                    direction === String(item.value)
                      ? 'bg-gold/10 border-gold'
                      : 'glass border-gold/15 hover:border-gold/30'
                  }`}
                >
                  <p className="text-sand text-xs font-semibold">{item.label}</p>
                  <p className="text-sand/40 text-xs mt-0.5">{item.description}</p>
                </button>
              ))}
            </div>
          )}

          {category === 'city' && content.cityHints.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {content.cityHints.map(hint => (
                <span key={hint} className="text-xs px-3 py-1 glass rounded-full text-sand/50 border border-gold/10">
                  {hint}
                </span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-sand/40 text-[10px] uppercase tracking-wider mb-2 font-bold flex items-center gap-2">
                <CalendarIcon size={14} className="text-gold/40" />
                Pickup Date & Time
              </label>
              <DateField
                type="datetime-local"
                value={date}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setDate(e.target.value)}
                min={new Date(Date.now() + transferConfig.minimumAdvanceHours * 3600000).toISOString().slice(0, 16)}
              />
            </div>
            <div>
              <label className="text-sand/40 text-[10px] uppercase tracking-wider mb-2 font-bold flex items-center gap-2">
                <UsersIcon size={14} className="text-gold/40" />
                Passengers
              </label>
              <div className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                <button
                  type="button"
                  onClick={() => setPassengers(v => Math.max(passengerBounds.min, v - 1))}
                  className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                  aria-label="Decrease passengers"
                >
                  −
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={passengerBounds.min}
                  max={passengerBounds.max}
                  value={passengers}
                  onChange={e => {
                    const next = Number(e.target.value)
                    if (Number.isNaN(next)) return
                    setPassengers(Math.max(passengerBounds.min, Math.min(passengerBounds.max, next)))
                  }}
                  className="flex-1 bg-transparent text-center text-sand font-bold outline-none"
                  aria-label="Passengers"
                />
                <button
                  type="button"
                  onClick={() => setPassengers(v => Math.min(passengerBounds.max, v + 1))}
                  className="w-7 h-7 rounded-full glass flex items-center justify-center text-sand/60 hover:text-gold transition-colors"
                  aria-label="Increase passengers"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleBook}
            className="btn-primary w-full py-3.5 text-base font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {selectedCategory ? `Book ${selectedCategory.label}` : 'Book a Transfer'}
          </button>

          <p className="text-sand/25 text-xs text-center mt-3">
            {transferConfig.helperText ?? DEFAULT_TRANSFER_CONFIG.helperText}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 mt-12 max-w-sm mx-auto animate-fadeUp">
          {content.stats.map(stat => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-2xl font-semibold text-gold">{stat.value}</p>
              <p className="text-sand/40 text-xs uppercase tracking-wider mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float opacity-40">
        <svg className="w-6 h-6 text-sand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  )
}
