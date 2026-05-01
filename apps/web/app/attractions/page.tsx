'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useAttractions, Attraction } from '@/hooks/useData'
import { SkeletonGrid } from '@/components/ui/SkeletonLoader'
import ConciergeDiscoveryHUD from '@/components/site/ConciergeDiscoveryHUD'
import { calculateDistance, formatDistance } from '@/lib/utils/DistanceUtils'

const CATEGORIES = [
  { id: '',              label: 'All',           emoji: '✨' },
  { id: 'landmark',      label: 'Landmarks',     emoji: '🏙️' },
  { id: 'adventure',     label: 'Adventure',     emoji: '🏄' },
  { id: 'cultural',      label: 'Cultural',      emoji: '🎭' },
  { id: 'shopping',      label: 'Shopping',      emoji: '🛍️' },
  { id: 'beach',         label: 'Beach',         emoji: '🏖️' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎡' },
  { id: 'dining',        label: 'Dining',        emoji: '🍽️' },
]

function AttractionCard({ attraction, userCoords }: { attraction: Attraction, userCoords?: [number, number] }) {
  const distance = userCoords && attraction.location?.coordinates 
    ? calculateDistance(
        { lat: userCoords[1], lng: userCoords[0] }, 
        { lat: attraction.location.coordinates[1], lng: attraction.location.coordinates[0] }
      )
    : null

  return (
    <Link href={`/attractions/${attraction.slug}`} className="group block">
      <div className="glass rounded-xl2 overflow-hidden hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-52 overflow-hidden bg-navy-mid">
          {attraction.coverImage ? (
            <Image src={attraction.coverImage} alt={attraction.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,33vw" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy-mid to-navy flex items-center justify-center text-5xl opacity-30">🗺️</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
          <div className="absolute top-3 left-3">
            <span className="glass text-xs font-semibold px-2.5 py-1 rounded-full border border-gold/20 text-gold capitalize">
              {attraction.category}
            </span>
          </div>
          {attraction.admissionFee !== undefined && (
            <div className="absolute bottom-3 right-3">
              <span className="glass text-xs font-medium px-2.5 py-1 rounded-full text-sand/80">
                {attraction.admissionFee?.adult === 0 ? 'Free' : `AED ${attraction.admissionFee?.adult}`}
              </span>
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg text-sand group-hover:text-gold transition-colors mb-1 leading-snug">{attraction.name}</h3>
          <p className="text-sand/40 text-xs mb-1 flex items-center gap-1.5">
            <span>📍 {attraction.location.area}</span>
            {distance !== null && (
              <>
                <span className="w-1 h-1 rounded-full bg-gold/30" />
                <span className="text-gold font-bold">{formatDistance(distance)} away</span>
              </>
            )}
          </p>
          <p className="text-sand/25 text-[10px] mb-3 uppercase tracking-tighter">
            {attraction.duration && <>⏱ {attraction.duration}</>}
          </p>
          <p className="text-sand/60 text-sm line-clamp-2 mb-4 leading-relaxed">{attraction.shortDescription}</p>
          <div className="flex items-center justify-between">
            {attraction.transferPrice ? (
              <span className="text-xs text-sand/40">
                Transfer <span className="text-gold font-medium">AED {attraction.transferPrice}</span>
              </span>
            ) : <span />}
            <span className="text-gold text-sm font-medium group-hover:underline underline-offset-2">Explore →</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function AttractionsPage() {
  const [category, setCategory] = useState('')
  const [search,   setSearch]   = useState('')
  const [area,     setArea]     = useState('All Areas')
  const [sortBy,   setSortBy]   = useState('recommended')
  const [page,     setPage]     = useState(1)
  
  // Simulation: User's "Base Stay" coordinates (e.g. Burj Al Arab)
  const userCoords: [number, number] = [55.1852, 25.1412]

  const { data: attractions, loading, error, pagination } = useAttractions({
    category: category || undefined,
    search:   search   || undefined,
    area:     area !== 'All Areas' ? area : undefined,
    sortBy:   sortBy   !== 'recommended' ? sortBy : undefined,
    page,
    limit: 9,
  })

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">Must-See Dubai</p>
          <h1 className="font-display text-display-lg text-sand">
            Top <span className="text-gold-gradient">Attractions</span>
          </h1>
          <p className="text-sand/50 mt-3 max-w-xl mx-auto">
            From the world's tallest tower to desert safaris. Book a direct transfer to any attraction.
          </p>
        </div>

        {/* Concierge HUD */}
        <div className="mb-12">
          <ConciergeDiscoveryHUD 
            showDistanceOption 
            onFilter={(s) => {
              setSearch(s.search)
              setArea(s.area)
              setSortBy(s.sortBy)
              setPage(1)
            }}
          />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 justify-center mb-12 opacity-80">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => { setCategory(c.id); setPage(1) }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                category === c.id
                  ? 'bg-gold text-navy font-semibold shadow-gold'
                  : 'glass text-sand/60 hover:text-sand hover:border-gold/30'
              }`}
            >
              <span>{c.emoji}</span>{c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-8 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-sand/30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search attractions…"
            className="input-field pl-11"
          />
        </div>

        {!loading && (
          <p className="text-sand/40 text-sm mb-6">
            {pagination.total} attraction{pagination.total !== 1 ? 's' : ''} found
          </p>
        )}

        {loading ? <SkeletonGrid count={9} /> :
          error ? <div className="text-center py-16 text-sand/40" role="alert" aria-live="polite">{error}</div> :
          attractions.length === 0 ? (
            <div className="text-center py-16"><p className="text-4xl mb-4">🔍</p><p className="text-sand/50">No attractions found.</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {attractions.map(a => <AttractionCard key={a._id} attraction={a} userCoords={userCoords} />)}
            </div>
          )
        }

        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button onClick={() => setPage(p => p - 1)} disabled={!pagination.hasPrevPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">← Prev</button>
            <span className="glass px-5 py-2.5 rounded-xl text-sand/60 text-sm">{page} / {pagination.totalPages}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNextPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
