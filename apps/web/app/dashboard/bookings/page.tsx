'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useUserBookings, TransferBooking } from '@/hooks/useData'
import { SkeletonBookingCard } from '@/components/ui/SkeletonLoader'

const STATUS_OPTIONS = ['all','scheduled','driver_assigned','driver_arriving','in_progress','completed','cancelled']

function BookingRow({ booking }: { booking: TransferBooking }) {
  return (
    <Link href={`/transfers/${booking._id}`} className="block glass rounded-xl p-5 hover:border-gold/30 transition-all group animate-fadeUp">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="font-display text-lg text-sand group-hover:text-gold transition-colors">{booking.bookingRef}</span>
            <span className={`text-xs px-2.5 py-1 rounded-full border badge-${booking.status}`}>
              {booking.status.replace(/_/g,' ')}
            </span>
          </div>
          <div className="flex items-start gap-2 text-sand/60 text-sm mb-2">
            <svg className="w-4 h-4 mt-0.5 text-gold/40 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
            <span className="truncate">{booking.pickupLocation.name} → {booking.destination.name}</span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-sand/40">
            <span>📅 {new Date(booking.pickupTime).toLocaleString('en-AE', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            <span>👥 {booking.passengerCount} pax</span>
            <span>🧳 {booking.luggageCount} bags</span>
            {booking.flightNumber && <span>✈️ {booking.flightNumber}</span>}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-gold font-bold text-xl">AED {booking.price.toFixed(0)}</p>
          <p className="text-sand/30 text-xs mt-0.5">
            {new Date(booking.createdAt).toLocaleDateString('en-AE')}
          </p>
          <span className="text-gold/60 text-xs group-hover:text-gold transition-colors mt-2 block">View Details →</span>
        </div>
      </div>
    </Link>
  )
}

export default function BookingsHistoryPage() {
  const { status }   = useSession()
  const router       = useRouter()
  const [filter, setFilter] = useState('all')
  const [page,   setPage]   = useState(1)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login?callbackUrl=/dashboard/bookings')
  }, [status, router])

  const { data: bookings, loading, error, pagination } = useUserBookings({
    status: filter === 'all' ? undefined : filter,
    page,
    limit: 8,
  })

  if (status === 'loading') return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-sand/40">Loading…</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fadeUp">
          <div>
            <Link href="/dashboard" className="text-sand/40 hover:text-sand text-sm mb-2 inline-flex items-center gap-1 transition-colors">
              ← Dashboard
            </Link>
            <h1 className="font-display text-3xl text-sand">My Bookings</h1>
          </div>
          <Link href="/transfers/book" className="btn-primary py-2.5 px-6 inline-flex items-center gap-2 self-start">
            <span>+</span> New Transfer
          </Link>
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-2 mb-6 animate-fadeUp">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => { setFilter(s); setPage(1) }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${
                filter === s
                  ? 'bg-gold text-navy font-semibold'
                  : 'glass text-sand/50 hover:text-sand'
              }`}
            >
              {s.replace(/_/g,' ')}
            </button>
          ))}
        </div>

        {/* Count */}
        {!loading && (
          <p className="text-sand/40 text-sm mb-5">
            {pagination.total} booking{pagination.total !== 1 ? 's' : ''}
          </p>
        )}

        {/* List */}
        {loading ? (
          <div className="space-y-4">{[1,2,3,4].map(i => <SkeletonBookingCard key={i} />)}</div>
        ) : error ? (
          <div className="text-center py-16 text-sand/40">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 glass rounded-xl2">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sand/50 mb-4">
              {filter === 'all' ? 'No bookings yet.' : `No ${filter.replace(/_/g,' ')} bookings.`}
            </p>
            <Link href="/transfers/book" className="btn-primary px-6 py-2.5 inline-block">Book a Transfer</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => <BookingRow key={b._id} booking={b} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setPage(p => p-1)} disabled={!pagination.hasPrevPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">← Prev</button>
            <span className="glass px-5 py-2.5 rounded-xl text-sand/60 text-sm">{page} / {pagination.totalPages}</span>
            <button onClick={() => setPage(p => p+1)} disabled={!pagination.hasNextPage} className="btn-secondary px-5 py-2.5 disabled:opacity-30">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
