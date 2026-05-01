'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useHotels, Hotel } from '@/hooks/useData'
import { SkeletonGrid } from '@/components/ui/SkeletonLoader'
import { SelectField } from '@dunetrip/ui'
import ConciergeDiscoveryHUD from '@/components/site/ConciergeDiscoveryHUD'
import { calculateDistance, formatDistance } from '@/lib/utils/DistanceUtils'

const FALLBACK_CATEGORIES = ['All','budget','midrange','luxury','ultra-luxury']
const STARS = [0, 3, 4, 5, 7]

import HotelCard from '@/components/hotels/HotelCard'

export default function HotelsPage() {
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('')
  const [area,     setArea]     = useState('All Areas')
  const [sortBy,   setSortBy]   = useState('recommended')
  const [stars,    setStars]    = useState(0)
  const [page,     setPage]     = useState(1)

  // Simulation: User's entry point (e.g. Dubai Intl Airport / Terminal 3)
  const userCoords: [number, number] = [55.3644, 25.2528]

  const { data: hotels, loading, error, pagination } = useHotels({
    search:   search   || undefined,
    category: category || undefined,
    area:     area !== 'All Areas' ? area : undefined,
    sortBy:   sortBy   !== 'recommended' ? sortBy : undefined,
    stars:    stars    || undefined,
    page,
    limit: 9,
  })

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">Browse Properties</p>
          <h1 className="font-display text-display-lg text-sand">
            Dubai <span className="text-gold-gradient">Hotels</span>
          </h1>
          <p className="text-sand/50 mt-3 max-w-xl mx-auto">
            Explore Dubai's finest hotels. Book a direct transfer from the airport to any property.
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

        {/* Filters */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-5 mb-12 opacity-80">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1 relative">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand/30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="Search hotels…"
                className="input-field pl-10"
              />
            </div>
            <SelectField
              value={category}
              onChange={e => { setCategory(e.target.value); setPage(1) }}
              options={FALLBACK_CATEGORIES.map(c => ({
                value: c === 'All' ? '' : c,
                label: c === 'All' ? 'All Categories' : c,
              }))}
            />
            <SelectField
              value={String(stars)}
              onChange={e => { setStars(Number(e.target.value)); setPage(1) }}
              options={[
                { value: '0', label: 'All Star Ratings' },
                ...[3,4,5,7].map(s => ({ value: String(s), label: `${s}★ Hotels` })),
              ]}
            />
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-sand/40 text-sm mb-6">
            {pagination.total} hotel{pagination.total !== 1 ? 's' : ''} found
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <SkeletonGrid count={9} />
        ) : error ? (
          <div className="text-center py-16 text-sand/40" role="alert" aria-live="polite">{error}</div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-sand/50">No hotels match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map(h => <HotelCard key={h._id} hotel={h} userCoords={userCoords} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button onClick={() => setPage(p => p - 1)} disabled={!pagination.hasPrevPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">← Prev</button>
            <span className="glass px-5 py-2.5 rounded-xl text-sand/60 text-sm">
              {page} / {pagination.totalPages}
            </span>
            <button onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNextPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
