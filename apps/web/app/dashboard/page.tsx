'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api-client'
import { TransferBooking } from '@/hooks/useData'
import { SkeletonBookingCard } from '@/components/ui/SkeletonLoader'

function StatCard({ label, value, icon, href }: { label: string; value: string | number; icon: string; href?: string }) {
  const content = (
    <div className="glass rounded-xl p-5 hover:border-gold/30 transition-all group">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {href && <svg className="w-4 h-4 text-sand/20 group-hover:text-gold/60 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>}
      </div>
      <p className="font-display text-2xl text-sand">{value}</p>
      <p className="text-sand/40 text-xs uppercase tracking-wider mt-1">{label}</p>
    </div>
  )
  return href ? <Link href={href}>{content}</Link> : <div>{content}</div>
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [recentBookings, setRecentBookings] = useState<TransferBooking[]>([])
  const [summary, setSummary] = useState<Record<string, number>>({})
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login?callbackUrl=/dashboard'); return }
    if (status === 'authenticated') {
      api.get<{ success: boolean; data: TransferBooking[]; pagination: { total: number }; meta?: { summary: Record<string, number> } }>('/api/user/bookings', { limit: 3 })
        .then(r => {
          setRecentBookings(r.data)
          setTotal(r.pagination.total)
          if (r.meta?.summary) setSummary(r.meta.summary)
        })
        .catch(() => {})
        .finally(() => setLoading(false))
    }
  }, [status, router])

  if (status === 'loading') return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-sand/40">Loading…</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 animate-fadeUp">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-gold text-sm uppercase tracking-widest font-semibold mb-1">Dashboard</p>
              <h1 className="font-display text-3xl text-sand">
                Welcome back, {session?.user?.name?.split(' ')[0]} 👋
              </h1>
              <p className="text-sand/50 mt-1 text-sm">{session?.user?.email}</p>
            </div>
            <Link href="/transfers/book" className="btn-primary py-2.5 px-6 inline-flex items-center gap-2 self-start sm:self-center">
              <span>+</span> New Transfer
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 animate-fadeUp">
          <StatCard label="Total Bookings" value={total} icon="📋" href="/dashboard/bookings" />
          <StatCard label="Upcoming"       value={(summary['scheduled'] ?? 0) + (summary['driver_assigned'] ?? 0) + (summary['driver_arriving'] ?? 0) + (summary['in_progress'] ?? 0)}  icon="⏰" />
          <StatCard label="Completed"      value={summary['completed'] ?? 0}  icon="✅" />
          <StatCard label="Cancelled"      value={summary['cancelled'] ?? 0}  icon="❌" />
        </div>

        {/* Recent Bookings */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-6 mb-6 animate-fadeUp">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl text-sand">Recent Bookings</h2>
            <Link href="/dashboard/bookings" className="text-gold/70 hover:text-gold text-sm transition-colors">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <SkeletonBookingCard key={i} />)}
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-4xl mb-3">✈️</p>
              <p className="text-sand/50 text-sm mb-4">No transfers yet. Book your first one!</p>
              <Link href="/transfers/book" className="btn-primary px-6 py-2.5">Book a Transfer</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBookings.map(b => (
                <Link key={b._id} href={`/transfers/${b._id}`} className="block glass rounded-xl p-5 hover:border-gold/30 transition-all group">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className="font-display text-base text-sand group-hover:text-gold transition-colors">{b.bookingRef}</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full border badge-${b.status}`}>
                          {b.status.replace(/_/g,' ')}
                        </span>
                      </div>
                      <p className="text-sand/60 text-sm">
                        {b.pickupLocation.name} → {b.destination.name}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-gold font-bold">AED {b.price.toFixed(0)}</p>
                      <p className="text-sand/40 text-xs">{new Date(b.pickupTime).toLocaleDateString('en-AE')}</p>
                      <Link
                        href={`/transfers/book?ride=${b.transferType.includes('airport') ? 'airport' : 'city'}&pickupTime=${encodeURIComponent(new Date(Date.now() + 2*3600*1000).toISOString().slice(0,16))}`}
                        className="text-gold/70 hover:text-gold text-xs inline-flex items-center gap-1 mt-2"
                      >
                        Rebook
                      </Link>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fadeUp">
          {[
            { href: '/dashboard/bookings', icon: '📋', label: 'All Bookings', desc: 'View and manage transfers' },
            { href: '/dashboard/profile',  icon: '👤', label: 'My Profile',   desc: 'Update your account info' },
            { href: '/trip-planner',       icon: '🤖', label: 'AI Planner',   desc: 'Plan your next trip' },
          ].map(link => (
            <Link key={link.href} href={link.href} className="glass rounded-xl p-5 hover:border-gold/30 transition-all group flex items-center gap-4">
              <span className="text-3xl">{link.icon}</span>
              <div>
                <p className="text-sand font-medium group-hover:text-gold transition-colors">{link.label}</p>
                <p className="text-sand/40 text-xs mt-0.5">{link.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
