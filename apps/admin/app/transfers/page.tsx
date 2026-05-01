'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SearchSelect } from '@dunetrip/ui'
import { LayoutGrid, List, MapPin, Calendar, Clock, User as UserIcon, Car, CreditCard, ChevronRight, AlertCircle } from 'lucide-react'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

interface Transfer {
  _id: string; bookingRef: string; status: string; transferType: string
  pickupLocation: { name: string }; destination: { name: string }
  pickupTime: string; passengerCount: number; price: number
  userId: { _id: string; name: string; email: string; phone?: string }
  rideTypeId: { name: string }; driverId?: { name: string; phone?: string; rating?: number }; createdAt: string
  category?: string
  paymentMethod?: string
  paymentStatus?: string
}

interface UserOption { _id: string; name: string; email: string }
interface Driver { _id: string; name: string; phone: string; status: string; rating?: number }

const STATUS_OPTIONS = ['all', 'scheduled', 'driver_assigned', 'driver_arriving', 'in_progress', 'completed', 'cancelled']
const CATEGORY_OPTIONS = ['all', 'airport', 'city']

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts })
  return res.json()
}

export default function AdminTransfersPage() {
  const router = useRouter()
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [updating, setUpdating] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserOption | null>(null)
  const [userQuery, setUserQuery] = useState('')
  const [userLoading, setUserLoading] = useState(false)
  const [userOptions, setUserOptions] = useState<UserOption[]>([])
  const [summary, setSummary] = useState<{ total: number; upcoming: number; cancelled: number } | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [category, setCategory] = useState<string>('all')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [driverQuery, setDriverQuery] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [sortKey, setSortKey] = useState<'pickupTime' | 'price' | 'status' | 'bookingRef'>('pickupTime')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)
  const [activePrice, setActivePrice] = useState<string | null>(null)
  const [fleet, setFleet] = useState<Driver[]>([])
  const [showFleet, setShowFleet] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const [view, setView] = useState<'list' | 'grid'>('list')
  const VIEW_STORAGE_KEY = 'dt_view_Transfers'

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(VIEW_STORAGE_KEY) : null
    if (saved === 'list' || saved === 'grid') setView(saved as any)
  }, [])

  const toggleView = (v: 'list' | 'grid') => {
    setView(v)
    if (typeof window !== 'undefined') localStorage.setItem(VIEW_STORAGE_KEY, v)
  }

  const USER_STORAGE_KEY = 'dt_admin_transfers_user'

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(USER_STORAGE_KEY) : null
    if (saved) {
      try { setSelectedUser(JSON.parse(saved)) } catch { /* ignore */ }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (selectedUser) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(selectedUser))
    else localStorage.removeItem(USER_STORAGE_KEY)
  }, [selectedUser])

  const fetchUsers = useCallback(async (query: string) => {
    if (!query || query.length < 2) { setUserOptions([]); return }
    setUserLoading(true)
    try {
      const res = await apiFetch(`/api/users?search=${encodeURIComponent(query)}&limit=5`)
      setUserOptions(res.data ?? [])
    } finally {
      setUserLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => { if (userQuery.trim().length >= 2) fetchUsers(userQuery.trim()) }, 220)
    return () => clearTimeout(timer)
  }, [userQuery, fetchUsers])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' })
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (category !== 'all') params.set('category', category)
      if (dateFrom) params.set('dateFrom', dateFrom)
      if (dateTo) params.set('dateTo', dateTo)
      if (driverQuery.trim()) params.set('driver', driverQuery.trim())
      if (priceMin) params.set('priceMin', priceMin)
      if (priceMax) params.set('priceMax', priceMax)
      if (selectedUser?._id) params.set('userId', selectedUser._id)
      if (paymentMethodFilter !== 'all') params.set('paymentMethod', paymentMethodFilter)
      if (paymentStatusFilter !== 'all') params.set('paymentStatus', paymentStatusFilter)
      const res = await apiFetch(`/api/transfers?${params}`)
      setTransfers(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
      setSummary(res.meta?.summary ?? null)
      setLastUpdated(new Date())

      // Fetch Fleet (Phase 4 Step 19)
      const fleetRes = await apiFetch(`/api/drivers?limit=50`)
      setFleet(fleetRes.data ?? [])
    } catch { setError('Failed to load transfers') }
    finally { setLoading(false) }
  }, [page, statusFilter, selectedUser, category, dateFrom, dateTo, driverQuery, priceMin, priceMax, paymentMethodFilter, paymentStatusFilter])

  useEffect(() => { load() }, [load])
  useAdminRefreshListener('fleet', load)

  useEffect(() => {
    if (!isLive) return
    const interval = setInterval(() => {
      if (!loading) load()
    }, 60000)
    return () => clearInterval(interval)
  }, [isLive, load, loading])

  async function updateBulkStatus() {
    if (!bulkStatus || selectedIds.size === 0) return
    setUpdating(true)
    try {
      await apiFetch(`/api/transfers/bulk`, {
        method: 'PATCH',
        body: JSON.stringify({ ids: Array.from(selectedIds), status: bulkStatus }),
      })
      setSelectedIds(new Set())
      setBulkStatus('')
      await load()
      triggerAdminRefresh('fleet', 'transfers')
    } catch { setError('Failed to update') }
    finally { setUpdating(false) }
  }

  async function updateSingleStatus(id: string, status: string) {
    let note = ''
    if (status === 'cancelled') {
      const reason = window.prompt('Enter cancellation reason (required):')
      if (!reason) return
      note = reason
    }
    setUpdating(true)
    try {
      await apiFetch(`/api/transfers/bulk`, {
        method: 'PATCH',
        body: JSON.stringify({ ids: [id], status, note }),
      })
      setActiveMenu(null)
      await load()
      triggerAdminRefresh('fleet', 'transfers')
    } catch { setError('Update failed') }
    finally { setUpdating(false) }
  }

  async function updateSinglePrice(id: string, currentPrice: number, diff: number) {
    setUpdating(true)
    try {
      await apiFetch(`/api/transfers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ price: Math.max(0, currentPrice + diff) }),
      })
      setActivePrice(null)
      await load()
      triggerAdminRefresh('fleet', 'transfers')
    } catch { setError('Price update failed') }
    finally { setUpdating(false) }
  }

  async function assignDriver(bookingId: string, driverId: string) {
    setUpdating(true)
    try {
      await apiFetch(`/api/transfers/${bookingId}`, {
        method: 'PATCH',
        body: JSON.stringify({ driverId, status: 'driver_assigned' }),
      })
      await load()
      setNotice('Driver assigned successfully')
      setTimeout(() => setNotice(null), 3000)
      triggerAdminRefresh('fleet', 'transfers')
    } catch { setError('Assignment failed') }
    finally { setUpdating(false) }
  }

  const handleDragStart = (e: React.DragEvent, driverId: string) => {
    e.dataTransfer.setData('driverId', driverId)
    e.dataTransfer.effectAllowed = 'copyMove'
  }

  function buildRebookQuery(t: Transfer) {
    const params = new URLSearchParams()
    const ride = t.transferType.includes('airport') ? 'airport' : 'city'
    params.set('ride', ride)
    if (ride === 'airport') {
      if (t.transferType.endsWith('_to_airport')) params.set('direction', 'departing')
      else if (t.transferType.startsWith('airport_to_')) params.set('direction', 'arriving')
    }
    params.set('passengers', String(t.passengerCount || 1))
    const future = new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 16)
    params.set('pickupTime', future)
    return `?${params.toString()}`
  }

  function openTransfer(t: Transfer) {
    if (typeof window !== 'undefined') {
      try { sessionStorage.setItem('dt_last_transfer', JSON.stringify(t)) } catch { /* ignore */ }
    }
    router.push(`/transfers/${t._id}`)
  }

  function applyPreset(type: 'today' | 'unassigned' | 'airport' | 'reset') {
    const today = new Date().toISOString().split('T')[0]
    setPage(1)
    if (type === 'today') {
      setDateFrom(today); setDateTo(today); setStatusFilter('all'); setCategory('all'); setDriverQuery('')
    } else if (type === 'unassigned') {
      setStatusFilter('scheduled'); setDriverQuery(''); setCategory('all'); setDateFrom(''); setDateTo('')
    } else if (type === 'airport') {
      setCategory('airport'); setStatusFilter('all'); setDateFrom(''); setDateTo(''); setDriverQuery('')
    } else if (type === 'reset') {
      setStatusFilter('all'); setCategory('all'); setDateFrom(''); setDateTo(''); setDriverQuery(''); setSelectedUser(null); setSearchTerm('')
      setPaymentMethodFilter('all'); setPaymentStatusFilter('all')
    }
  }

  const pending = transfers.filter(t => t.status === 'scheduled').length
  const inProgress = transfers.filter(t => t.status === 'in_progress').length
  const totalPages = Math.ceil(total / 15) || 1
  const urgentTransfers = useMemo(() => {
    const twoHoursLater = new Date(Date.now() + 2 * 60 * 60 * 1000)
    return transfers.filter(t => t.status === 'scheduled' && !t.driverId && new Date(t.pickupTime) <= twoHoursLater)
  }, [transfers])

  const conflictIds = useMemo(() => {
    const ids = new Set<string>()
    const sorted = [...transfers].sort((a, b) => new Date(a.pickupTime).getTime() - new Date(b.pickupTime).getTime())
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i]
      if (!a.driverId) continue
      for (let j = i + 1; j < sorted.length; j++) {
        const b = sorted[j]
        if (!b.driverId) continue
        const aId = typeof a.driverId === 'string' ? a.driverId : (a.driverId as any)._id
        const bId = typeof b.driverId === 'string' ? b.driverId : (b.driverId as any)._id
        if (aId === bId) {
          const diff = Math.abs(new Date(a.pickupTime).getTime() - new Date(b.pickupTime).getTime())
          if (diff < 2 * 3600 * 1000) { ids.add(a._id); ids.add(b._id) }
        }
      }
    }
    return ids
  }, [transfers])
  const handleSort = (key: 'status' | 'pickupTime' | 'price' | 'bookingRef') => {
    if (sortKey === key) setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key as any); setSortDir('asc') }
  }

  const filteredTransfers = useMemo(() => {
    const searchTermLower = searchTerm.trim().toLowerCase()
    const driverQueryLower = driverQuery.trim().toLowerCase()
    const fromDateFilter = dateFrom ? new Date(dateFrom) : null
    const toDateFilter = dateTo ? new Date(dateTo) : null
    if (toDateFilter) {
      toDateFilter.setHours(23, 59, 59, 999)
    }

    return transfers.filter(t => {
      if (statusFilter !== 'all' && t.status !== statusFilter) {
        return false
      }

      if (category !== 'all') {
        const cat = t.category ?? (t.transferType?.includes('airport') ? 'airport' : 'city')
        if (cat !== category) return false
      }

      if (driverQueryLower) {
        const hay = [
          t.driverId?.name,
          t.driverId?.phone,
        ].filter(Boolean).join(' ').toLowerCase()
        if (!hay.includes(driverQueryLower)) return false
      }

      if (fromDateFilter || toDateFilter) {
        const pickup = t.pickupTime ? new Date(t.pickupTime) : null
        if (pickup) {
          if (fromDateFilter && pickup < fromDateFilter) return false
          if (toDateFilter && pickup > toDateFilter) return false
        }
      }

      if (!searchTermLower) return true

      const hay = [
        t.bookingRef,
        t.status,
        t.transferType,
        t.pickupLocation?.name,
        t.destination?.name,
        t.userId?.name,
        t.userId?.email,
      ].filter(Boolean).join(' ').toLowerCase()
      return hay.includes(searchTermLower)
    })
  }, [transfers, searchTerm, statusFilter, category, driverQuery, dateFrom, dateTo])

  const sortedTransfers = useMemo(() => {
    const arr = [...filteredTransfers]
    arr.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'price') return ((a.price ?? 0) - (b.price ?? 0)) * dir
      if (sortKey === 'pickupTime') return (new Date(a.pickupTime).getTime() - new Date(b.pickupTime).getTime()) * dir
      const av = (a as any)[sortKey] ?? ''
      const bv = (b as any)[sortKey] ?? ''
      return String(av).localeCompare(String(bv)) * dir
    })
    return arr
  }, [filteredTransfers, sortDir, sortKey])

  const lastUpdatedLabel = lastUpdated
    ? new Intl.DateTimeFormat('en-AE', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(lastUpdated)
    : '—'

  const hasFilters = statusFilter !== 'all' || category !== 'all' || !!selectedUser || !!searchTerm || !!dateFrom || !!dateTo || !!driverQuery || !!priceMin || !!priceMax
  const emptyMessage = searchTerm
    ? `No transfers match “${searchTerm}”. Try another keyword.`
    : hasFilters
      ? 'No transfers match the current filters.'
      : 'No transfers found.'

  function exportCsv() {
    const rows = sortedTransfers.map(t => ({
      bookingRef: t.bookingRef,
      status: t.status,
      transferType: t.transferType,
      pickup: t.pickupLocation?.name ?? '',
      destination: t.destination?.name ?? '',
      pickupTime: t.pickupTime,
      passengers: t.passengerCount ?? 0,
      price: t.price ?? 0,
      user: t.userId?.name ?? '',
      email: t.userId?.email ?? '',
      driver: t.driverId?.name ?? '',
      createdAt: t.createdAt,
    }))
    const header = Object.keys(rows[0] ?? {}).join(',')
    const body = rows.map(r => Object.values(r).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const csv = `${header}\n${body}`
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transfers-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-page animate-fadeUp space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(201,168,76,0.7)' }}>Bookings</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Transfers</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{total} total booking{total !== 1 ? 's' : ''}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-sand/40">
            <button
              onClick={() => load()}
              disabled={loading}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gold/20 text-gold hover:text-sand hover:border-sand transition-colors disabled:opacity-50"
            >
              <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
              <span aria-hidden>↻</span>
            </button>
            <button
              onClick={() => setIsLive(!isLive)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${isLive ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' : 'border-gold/20 text-gold/60 hover:text-sand hover:border-sand'}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-gold/40'}`} />
              <span className="font-bold tracking-tight">Live {isLive ? 'On' : 'Off'}</span>
            </button>
            <span>Updated {lastUpdatedLabel}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button
            onClick={() => setShowFleet(!showFleet)}
            className={`btn-secondary py-2 px-4 text-sm transition-all ${showFleet ? 'bg-gold/20' : ''}`}
          >
            🚐 Fleet {showFleet ? 'Close' : 'Open'}
          </button>
          <Link
            href="/transfers/book"
            className="btn-primary py-2 px-4 text-sm"
          >
            + New transfer
          </Link>
          <button
            onClick={exportCsv}
            className="btn-secondary py-2 px-4 text-sm"
          >
            Export CSV
          </button>
          {pending > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs font-semibold" style={{ color: '#fde68a' }}>{pending} awaiting driver</span>
            </div>
          )}
          {inProgress > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold" style={{ color: '#86efac' }}>{inProgress} in progress</span>
            </div>
          )}
        </div>
      </div>

      {urgentTransfers.length > 0 && (
        <div className="relative group overflow-hidden rounded-2xl border border-gold/40 bg-gold/5 p-3 animate-fadeUp">
          <div className="absolute inset-0 bg-gradient-to-r from-gold/10 via-transparent to-gold/10 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold/20 text-gold animate-pulse">
                <span className="text-lg">⚠️</span>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gold">Critical Attention Required</p>
                <p className="text-[13px] text-sand/80">
                  <span className="font-bold text-sand">{urgentTransfers.length} booking{urgentTransfers.length > 1 ? 's' : ''}</span> starting within 2 hours still have <span className="text-gold font-bold underline decoration-gold/30">no driver assigned</span>.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setStatusFilter('scheduled')
                setPage(1)
              }}
              className="px-4 py-2 rounded-xl bg-gold text-navy text-[11px] font-bold uppercase tracking-wider hover:scale-105 transition-transform"
            >
              Fix Now
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/5 text-red-200 text-sm">
          <span>Failed to load transfers. Please retry.</span>
          <button
            onClick={() => load()}
            className="px-3 py-1 rounded-lg border border-red-300/40 hover:bg-red-500/10 transition-colors text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* Unified Search & Filters (Phase 1 Step 1) */}
      <div className="p-1 px-1 rounded-2xl2 bg-[#0a1628] border border-white/10 shadow-2xl"
        style={{ boxShadow: '0 8px 32px -8px rgba(0,0,0,0.6)' }}>

        {/* Filter Presets (Phase 2 Step 10) */}
        <div className="flex items-center gap-2 px-5 pt-4 pb-1 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-widest text-sand/20 mr-2 whitespace-nowrap">Quick Views:</span>
          {[
            { id: 'today', label: 'Today', icon: '📅' },
            { id: 'unassigned', label: 'Unassigned', icon: '👤' },
            { id: 'airport', label: 'Airport', icon: '✈️' },
            { id: 'reset', label: 'Reset All', icon: '🔄' },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id as any)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/5 hover:border-gold/40 hover:bg-gold/5 transition-all text-[11px] font-medium text-sand/60 hover:text-gold whitespace-nowrap"
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>

        {/* Top Row: Search + Bulk + Toggle */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-end p-5">
          <div className="xl:col-span-4">
            <label className="text-[10px] uppercase font-bold tracking-[0.16em] mb-2 block" style={{ color: 'rgba(240,230,208,0.3)' }}>Search Bookings</label>
            <div className="relative group">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand/20 group-focus-within:text-gold transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="search"
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setPage(1) }}
                placeholder="Ref, customer, route..."
                className="input-field pl-10 h-[46px] bg-white/2 border-white/5 focus:border-gold/40"
              />
            </div>
          </div>

          <div className="xl:col-span-3">
            <SearchSelect
              label="Filter by user"
              value={selectedUser?._id ?? null}
              onChange={val => {
                const found = userOptions.find(u => u._id === val) || null
                setSelectedUser(found)
                setUserQuery('')
                setPage(1)
                setSummary(null)
              }}
              searchValue={userQuery}
              onSearchChange={q => {
                setUserQuery(q)
                setSelectedUser(null)
                setPage(1)
              }}
              loading={userLoading}
              clearable
              placeholder="Name or email"
              searchPlaceholder="Type a name or email"
              options={[
                ...(selectedUser ? [{
                  value: selectedUser._id,
                  label: selectedUser.name,
                  description: selectedUser.email,
                }] : []),
                ...userOptions.map(u => ({
                  value: u._id,
                  label: u.name,
                  description: u.email,
                })),
              ]}
            />
          </div>

          <div className="xl:col-span-3">
            <label className="text-[10px] uppercase font-bold tracking-[0.16em] mb-2 block" style={{ color: 'rgba(240,230,208,0.3)' }}>Bulk Status Update</label>
            <div className="flex items-center gap-2">
              <select
                value={bulkStatus}
                onChange={e => setBulkStatus(e.target.value)}
                className="input-field h-[46px] flex-1 bg-white/2 border-white/5"
              >
                <option value="">Choose status…</option>
                {['scheduled', 'driver_assigned', 'driver_arriving', 'in_progress', 'completed', 'cancelled'].map(s => (
                  <option key={s} value={s} className="bg-navy capitalize">{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
              <button
                onClick={updateBulkStatus}
                disabled={selectedIds.size === 0 || !bulkStatus || updating}
                className="btn-secondary h-[46px] px-4 text-xs whitespace-nowrap border-white/5 hover:border-gold/30"
              >
                {updating ? 'Updating…' : `Apply to ${selectedIds.size || ''}`}
              </button>
            </div>
          </div>

          <div className="xl:col-span-2 flex justify-end">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 h-[46px] rounded-xl border transition-all duration-300 text-xs font-bold uppercase tracking-wider ${showFilters ? 'bg-gold/10 border-gold/40 text-gold' : 'border-white/10 text-sand/40 hover:border-white/20 hover:bg-white/5'}`}
            >
              <span>{showFilters ? 'Less Filters' : 'More Filters'}</span>
              <span className={`transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`}>▼</span>
            </button>
          </div>
        </div>

        {/* Collapsible Advanced Filters */}
        <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showFilters ? 'max-h-[500px] opacity-100 mb-5' : 'max-h-0 opacity-0'}`}>
          <div className="mx-5 p-5 rounded-xl bg-white/2 border border-white/5 space-y-6">
            <div className="flex flex-wrap gap-x-8 gap-y-6 items-start">
              <div className="space-y-2.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Booking Status</label>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
                      className={`filter-pill text-[10px] py-1.5 px-3.5 capitalize transition-all ${statusFilter === s ? 'active bg-gold/20' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}>
                      {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 min-w-[140px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Category</label>
                <div className="flex gap-2">
                  {CATEGORY_OPTIONS.map(c => (
                    <button key={c} onClick={() => { setCategory(c); setPage(1) }}
                      className={`filter-pill capitalize px-4 ${category === c ? 'active bg-gold/20' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 min-w-[140px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Payment Method</label>
                <div className="flex gap-2">
                  {['all', 'card', 'cash'].map(m => (
                    <button key={m} onClick={() => { setPaymentMethodFilter(m); setPage(1) }}
                      className={`filter-pill capitalize px-4 ${paymentMethodFilter === m ? 'active bg-gold/20' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 min-w-[140px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Payment Status</label>
                <div className="flex gap-2">
                  {['all', 'pending', 'paid', 'failed'].map(s => (
                    <button key={s} onClick={() => { setPaymentStatusFilter(s); setPage(1) }}
                      className={`filter-pill capitalize px-4 ${paymentStatusFilter === s ? 'active bg-gold/20' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Date Range</label>
                <div className="flex items-center gap-3">
                  <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }} className="input-field h-[38px] text-xs w-36 bg-white/2 border-white/5" />
                  <span className="text-sand/20 text-xs">to</span>
                  <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }} className="input-field h-[38px] text-xs w-36 bg-white/2 border-white/5" />
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Driver Finder</label>
                <input
                  type="text"
                  value={driverQuery}
                  onChange={e => { setDriverQuery(e.target.value); setPage(1) }}
                  placeholder="Name or email"
                  className="input-field h-[38px] text-xs w-48 bg-white/2 border-white/5"
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-sand/20">Price Range (AED)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceMin}
                    onChange={e => { setPage(1); setPriceMin(e.target.value) }}
                    className="input-field h-[38px] text-xs w-24 bg-white/2 border-white/5"
                  />
                  <span className="text-sand/20">—</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceMax}
                    onChange={e => { setPage(1); setPriceMax(e.target.value) }}
                    className="input-field h-[38px] text-xs w-24 bg-white/2 border-white/5"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedUser && summary && (
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Total', value: summary.total, color: '#c9a84c' },
            { label: 'Upcoming', value: summary.upcoming, color: '#86efac' },
            { label: 'Cancelled', value: summary.cancelled, color: '#fca5a5' },
          ].map(chip => (
            <div key={chip.label} className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${chip.color}33` }}>
              <span className="w-2 h-2 rounded-full" style={{ background: chip.color }} />
              <span className="text-xs text-sand/60">{chip.label}</span>
              <span className="text-sm font-semibold" style={{ color: chip.color }}>{chip.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* -- Table (desktop) -- */}
      <div className="hidden md:block">
        <div className="admin-table-wrapper">
          <div className="admin-table-top">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(201,168,76,0.85)' }} />
              <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'rgba(240,230,208,0.28)' }}>
                DuneTrip Data View
              </p>
            </div>
            {!loading && !error && (
              <div className="flex items-center gap-3">
                <p className="text-[11px]" style={{ color: 'rgba(240,230,208,0.34)' }}>
                  {total} item{total === 1 ? '' : 's'}
                </p>
                <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/5 ml-1">
                  <button
                    onClick={() => toggleView('list')}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg transition-all ${view === 'list' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/20' : 'text-sand/40 hover:text-sand/70'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleView('grid')}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg transition-all ${view === 'grid' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/20' : 'text-sand/40 hover:text-sand/70'}`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="admin-table-scroller overflow-x-auto">
            {view === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeUp pb-12">
                {loading ? (
                  Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="glass h-64 rounded-[2.5rem] border-white/5 skeleton opacity-10" />
                  ))
                ) : (
                  sortedTransfers.map(t => {
                    const pickupDate = new Date(t.pickupTime)
                    const statusColor = t.status === 'completed' ? 'text-emerald-400' : t.status === 'cancelled' ? 'text-rose-400' : 'text-gold'
                    return (
                      <div 
                        key={t._id}
                        onClick={() => openTransfer(t)}
                        className={`card-luxury p-0 overflow-hidden flex flex-col h-full group cursor-pointer hover:-translate-y-1 transition-all duration-500 relative ${conflictIds.has(t._id) ? 'border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.1)]' : ''}`}
                      >
                        {/* Card Header (Route Summary) */}
                        <div className="p-6 pb-2 space-y-4">
                           <div className="flex justify-between items-start">
                              <span className="font-mono text-[10px] text-gold/60 font-black tracking-widest">{t.bookingRef}</span>
                              <div className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                                t.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                t.status === 'cancelled' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                                'bg-gold/10 border-gold/40 text-gold'
                              }`}>
                                {t.status.replace(/_/g, ' ')}
                              </div>
                           </div>

                           <div className="space-y-3 relative pb-2">
                              <div className="flex gap-3">
                                 <div className="flex flex-col items-center gap-1 mt-1">
                                    <div className="w-2 h-2 rounded-full bg-gold shadow-[0_0_8px_rgba(201,168,76,0.6)]" />
                                    <div className="w-0.5 flex-1 bg-white/5 min-h-[16px]" />
                                    <div className="w-2 h-2 rounded-full border border-gold" />
                                 </div>
                                 <div className="flex-1 space-y-3 text-sm">
                                    <p className="font-medium text-sand-light truncate">{t.pickupLocation?.name}</p>
                                    <p className="font-medium text-sand-light truncate">{t.destination?.name}</p>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* Mid Section (Time & Price) */}
                        <div className="px-6 py-4 bg-white/2 border-y border-white/5 grid grid-cols-2 gap-4">
                           <div className="space-y-1">
                              <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Pick-up</p>
                              <div className="flex items-center gap-2 text-sand">
                                 <Clock className="w-3.5 h-3.5 text-gold/60" />
                                 <span className="text-xs font-bold">{pickupDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                              </div>
                              <p className="text-[10px] text-sand/40">{pickupDate.toLocaleDateString()}</p>
                           </div>
                           <div className="space-y-1 text-right">
                              <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Price</p>
                              <p className="text-lg font-display text-gold">AED {t.price}</p>
                              <p className="text-[9px] text-sand/40 font-bold uppercase tracking-tighter">
                                 {t.paymentStatus || 'Pending'}
                              </p>
                           </div>
                        </div>

                        {/* Assignments */}
                        <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                           <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-sand/40">
                                    <UserIcon className="w-4 h-4" />
                                 </div>
                                 <div>
                                    <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Guest</p>
                                    <p className="text-xs font-bold text-sand/80 truncate max-w-[140px]">{t.userId?.name}</p>
                                 </div>
                              </div>

                              <div className="flex items-center gap-3">
                                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.driverId ? 'bg-gold/10 text-gold shadow-lg shadow-gold/5' : 'bg-rose-500/10 text-rose-400 animate-pulse'}`}>
                                    <Car className="w-4 h-4" />
                                 </div>
                                 <div className="flex-1">
                                    <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Driver</p>
                                    <p className={`text-xs font-bold leading-none ${t.driverId ? 'text-sand/80' : 'text-rose-400'}`}>
                                       {t.driverId?.name || 'Unassigned'}
                                    </p>
                                 </div>
                                 {!t.driverId && (
                                    <ChevronRight className="w-4 h-4 text-rose-400/50" />
                                 )}
                              </div>
                           </div>

                           <div className="pt-2">
                              {conflictIds.has(t._id) && (
                                 <div className="flex items-center gap-2 text-[10px] text-amber-400 font-bold bg-amber-400/5 p-2 rounded-lg border border-amber-400/10 mb-2">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>Scheduling Conflict</span>
                                 </div>
                              )}
                              <button className="w-full btn-primary py-2.5 text-[9px] font-black tracking-[0.2em] uppercase group-hover:bg-gold-light">
                                 Manage Transfer
                              </button>
                           </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <table className="admin-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={sortedTransfers.length > 0 && sortedTransfers.every(t => selectedIds.has(t._id))}
                      onChange={e => {
                        const next = new Set(selectedIds)
                        if (e.target.checked) sortedTransfers.forEach(t => next.add(t._id))
                        else sortedTransfers.forEach(t => next.delete(t._id))
                        setSelectedIds(next)
                      }}
                      className="w-4 h-4 accent-gold bg-transparent border border-gold/50 rounded"
                    />
                  </th>
                  <th>
                    <button className="flex items-center gap-1 text-left" onClick={() => handleSort('bookingRef')}>
                      <span>Booking Ref</span>
                      {sortKey === 'bookingRef' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </button>
                  </th>
                  <th>
                    <button className="flex items-center gap-1 text-left" onClick={() => handleSort('status')}>
                      <span>Status</span>
                      {sortKey === 'status' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </button>
                  </th>
                  <th>Category</th>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Route</th>
                  <th>
                    <button className="flex items-center gap-1 text-left" onClick={() => handleSort('pickupTime')}>
                      <span>Date &amp; Time</span>
                      {sortKey === 'pickupTime' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </button>
                  </th>
                  <th>Driver</th>
                  <th>Payment</th>
                  <th className="actions-cell transfers-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 11 }).map((__, idx) => (
                        <td key={idx}><div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} /></td>
                      ))}
                    </tr>
                  ))
                ) : error ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center">
                      <p className="text-red-400/70 text-sm">Failed to load transfers. Please retry.</p>
                    </td>
                  </tr>
                ) : sortedTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center">
                      <p className="text-3xl mb-2">🚐</p>
                      <p className="text-sand/40 text-sm">{emptyMessage}</p>
                    </td>
                  </tr>
                ) : (
                  sortedTransfers.map((t, idx) => {
                    const cat = t.category ?? (t.transferType?.includes('airport') ? 'airport' : 'city')
                    const color = cat === 'airport' ? '#60a5fa' : '#f59e0b'
                    return (
                      <tr
                        key={t._id}
                        className="clickable group/row transition-all hover:bg-white/[0.02]"
                        style={{
                          zIndex: (activeMenu === t._id || activePrice === t._id) ? 60 : 1,
                          position: 'relative'
                        }}
                        onClick={() => openTransfer(t)}
                      >
                        <td className="w-10 text-center" onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Select ${t.bookingRef}`}
                            checked={selectedIds.has(t._id)}
                            onChange={e => {
                              const next = new Set(selectedIds)
                              if (e.target.checked) next.add(t._id); else next.delete(t._id)
                              setSelectedIds(next)
                            }}
                            className="w-4 h-4 accent-gold bg-transparent border border-gold/50 rounded"
                          />
                        </td>
                        <td><span className="font-display text-sm tracking-wider" style={{ color: '#c9a84c' }}>{t.bookingRef}</span></td>
                        <td>
                          <div className="relative inline-block" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => setActiveMenu(activeMenu === t._id ? null : t._id)}
                              className={`badge-${t.status} hover:opacity-80 transition-all cursor-pointer border-dashed border-white/20`}
                            >
                              {t.status.replace(/_/g, ' ')}
                              <span className="opacity-30 text-[8px] ml-1">▼</span>
                            </button>

                            {activeMenu === t._id && (
                              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 min-w-[160px] w-max glass p-1.5 animate-fadeUp overflow-hidden border-gold/30">
                                <div className="text-[9px] uppercase font-bold text-sand/20 px-2.5 py-1.5 mb-1 border-b border-white/5">Change Status</div>
                                {STATUS_OPTIONS.filter(s => s !== 'all').map(s => (
                                  <button
                                    key={s}
                                    onClick={() => updateSingleStatus(t._id, s)}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs capitalize transition-all hover:bg-white/5 ${t.status === s ? 'text-gold bg-gold/5' : 'text-sand/60'}`}
                                  >
                                    {s.replace(/_/g, ' ')}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="text-[11px] px-2 py-1 rounded-lg uppercase tracking-[0.16em]"
                            style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}>
                            {cat}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">
                              {t.rideTypeId?.name.toLowerCase().includes('van') ? '🚐' :
                                t.rideTypeId?.name.toLowerCase().includes('luxury') ? '🎩' : '🚗'}
                            </span>
                            <span className="text-[10px] font-bold text-sand/60 uppercase tracking-wide truncate max-w-[80px]" title={t.rideTypeId?.name}>
                              {t.rideTypeId?.name}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2 group/whatsapp relative group/hovercard">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-sand truncate max-w-[140px]">{t.userId?.name}</p>
                              <p className="text-xs truncate max-w-[140px]" style={{ color: 'rgba(240,230,208,0.35)' }}>{t.userId?.email}</p>
                            </div>

                            {/* Hover Card (Phase 3 Step 14) */}
                            <div className={`absolute left-1/2 -translate-x-1/2 z-[100] opacity-0 group-hover/hovercard:opacity-100 pointer-events-none group-hover/hovercard:pointer-events-auto transition-all duration-300 transform ${idx < 3 ? 'top-full mt-3 translate-y-4 group-hover/hovercard:translate-y-0' : 'bottom-full mb-3 -translate-y-4 group-hover/hovercard:translate-y-0'}`}>
                              <div className="glass p-4 rounded-2xl border-gold/40 w-max min-w-[280px] max-w-[320px] shadow-[0_32px_64px_rgba(0,0,0,0.9)]">
                                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                                  <div className="w-12 h-12 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-display text-xl">
                                    {t.userId?.name?.[0]}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-sand leading-tight">{t.userId?.name}</p>
                                    <div className="flex items-center gap-1.5 mt-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                                      <p className="text-[10px] text-gold uppercase font-black tracking-widest">Active Client</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-sand/30 font-bold uppercase tracking-tighter">Email</span>
                                    <span className="text-sand/80 font-medium select-all">{t.userId?.email}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-sand/30 font-bold uppercase tracking-tighter">Phone</span>
                                    <span className="text-emerald-400 font-bold select-all">{t.userId?.phone || '—'}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-sand/30 font-bold uppercase tracking-tighter">Member Since</span>
                                    <span className="text-sand/80">Jan 2024</span>
                                  </div>
                                </div>
                                <div className="mt-5 pt-2">
                                  <Link
                                    href={`/users/${t.userId?._id}`}
                                    className="block w-full text-center py-2.5 rounded-xl bg-gold/10 border border-gold/20 text-gold text-[10px] font-black uppercase tracking-widest hover:bg-gold/20 transition-all active:scale-95"
                                  >
                                    Open Full Profile
                                  </Link>
                                </div>
                              </div>
                            </div>

                            {t.userId?.phone && (
                              <a
                                href={`https://wa.me/${t.userId.phone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 opacity-0 group-hover/whatsapp:opacity-100 transition-all hover:bg-emerald-500/20"
                                title="WhatsApp Customer"
                              >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="py-4" style={{ minWidth: '220px', maxWidth: '320px' }}>
                          <div className="flex items-center gap-3 group/route">
                            <div className="flex flex-col items-center gap-0.5 mt-0.5 opacity-40 group-hover/route:opacity-100 transition-opacity">
                              <div className="w-1.5 h-1.5 rounded-full border border-gold/60" />
                              <div className="w-px h-3 bg-gradient-to-b from-gold/60 to-transparent" />
                              <div className="w-1.2 h-1.2 rotate-45 border-r border-b border-gold/80" style={{ width: '4px', height: '4px' }} />
                            </div>
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <p className="text-[11px] font-bold text-sand truncate" title={t.pickupLocation?.name}>{t.pickupLocation?.name}</p>
                              <p className="text-[10px] font-medium text-sand/30 truncate" title={t.destination?.name}>{t.destination?.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-xs" style={{ color: 'rgba(240,230,208,0.6)', minWidth: '140px' }}>
                          {new Date(t.pickupTime).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td
                          className="text-xs font-medium transition-colors"
                          style={{ color: t.driverId ? '#86efac' : '#fde68a', minWidth: '160px' }}
                          onDragOver={e => e.preventDefault()}
                          onDrop={e => {
                            const dId = e.dataTransfer.getData('driverId')
                            if (dId) assignDriver(t._id, dId)
                          }}
                        >
                          <div className={`p-2 rounded-xl transition-all ${t.driverId ? '' : 'border border-dashed border-gold/30 bg-gold/5'}`}>
                            <div className="flex flex-col gap-0.5 group/driver">
                              <div className="flex items-center gap-2">
                                <span className="truncate max-w-[120px]">{t.driverId?.name ?? 'Unassigned'}</span>
                                {t.driverId?.phone && (
                                  <a
                                    href={`https://wa.me/${t.driverId.phone.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={e => e.stopPropagation()}
                                    className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 opacity-0 group-hover/driver:opacity-100 transition-all hover:bg-emerald-500/20"
                                    title="WhatsApp Driver"
                                  >
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                  </a>
                                )}
                              </div>
                              {t.driverId && (
                                <div className="flex items-center gap-3 mt-1.5">
                                  <div className="flex items-center gap-1 opacity-70">
                                    <span className="text-gold text-[10px]">★</span>
                                    <span className="text-[9px] text-sand/40 tracking-wider">Rating: <span className="text-sand/80 font-bold">{t.driverId.rating || '4.9'}</span></span>
                                  </div>
                                  <div className="flex items-center gap-1.5 ml-1 px-1.5 py-0.5 rounded-md bg-emerald-500/5 border border-emerald-500/20">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
                                    <span className="text-[8px] text-emerald-400 font-black uppercase tracking-widest">Ready</span>
                                  </div>
                                </div>
                              )}
                              {conflictIds.has(t._id) && (
                                <div className="mt-1.5 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 animate-pulse">
                                  <span className="text-[10px]">⚠️</span>
                                  <span className="text-[8px] text-red-400 font-black uppercase tracking-widest">Schedule Conflict</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-col gap-1 items-start">
                            <span className="text-[10px] font-black uppercase tracking-widest text-sand/40">{t.paymentMethod}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full border ${
                              t.paymentStatus === 'paid' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                              t.paymentStatus === 'failed' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                              'bg-gold/10 border-gold/20 text-gold'
                            }`}>
                              {t.paymentStatus ?? 'pending'}
                            </span>
                          </div>
                        </td>
                        <td className="actions-cell transfers-actions" onClick={e => e.stopPropagation()}>
                          <div className="flex gap-2 justify-end">
                            <a
                              href={`/api/transfers/${t._id}/track`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded-xl bg-sand/5 text-sand/40 hover:text-gold hover:bg-gold/10 transition-all group/track"
                              title="Public Tracking Link"
                              onClick={e => e.stopPropagation()}
                            >
                              <svg className="w-4 h-4 group-hover/track:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </a>
                            <button
                              onClick={() => openTransfer(t)}
                              className="btn-secondary text-xs py-1.5 px-3">
                              Manage
                            </button>
                            <Link
                              href={`/transfers/book${buildRebookQuery(t)}`}
                              className="text-xs py-1.5 px-3 rounded-xl border border-gold/30 text-gold hover:text-sand hover:border-sand transition-colors"
                            >
                              Rebook
                            </Link>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gold/10">
              <p className="text-sand/30 text-xs">
                Showing {((page - 1) * 15) + 1}–{Math.min(page * 15, total)} of {total}
              </p>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setPage(page - 1)} disabled={page === 1} className="pagination-btn">‹</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = totalPages <= 5 ? i + 1
                    : page <= 3 ? i + 1
                      : page >= totalPages - 2 ? totalPages - 4 + i
                        : page - 2 + i
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`pagination-btn ${p === page ? 'active' : ''}`}
                    >
                      {p}
                    </button>
                  )
                })}
                <button onClick={() => setPage(page + 1)} disabled={page === totalPages} className="pagination-btn">›</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* -- Cards (mobile) -- */}
      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-gold/10 bg-white/5">
              <div className="skeleton h-4 w-24 mb-3 rounded" />
              <div className="flex gap-2">
                <div className="skeleton h-3 w-16 rounded" />
                <div className="skeleton h-3 w-24 rounded" />
              </div>
            </div>
          ))
        ) : sortedTransfers.length === 0 ? (
          <div className="p-6 rounded-xl border border-gold/10 bg-white/5 text-center text-sand/60">
            <p className="text-3xl mb-2">🚐</p>
            <p className="text-sm">{emptyMessage}</p>
          </div>
        ) : (
          sortedTransfers.map(t => (
            <button
              key={t._id}
              onClick={() => openTransfer(t)}
              className="w-full text-left p-4 rounded-xl border border-gold/15 bg-white/5 active:bg-white/10 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg text-sand">{t.bookingRef}</p>
                  <p className="text-xs text-sand/40">{new Date(t.pickupTime).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' })}</p>
                </div>
                <span className={`badge-${t.status}`}>{t.status.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs">
                <span className="px-2 py-1 rounded-lg border border-gold/20 text-gold uppercase tracking-[0.14em]">
                  {(t.category ?? (t.transferType?.includes('airport') ? 'airport' : 'city'))}
                </span>
                <span className="text-sand/70">{t.userId?.name}</span>
              </div>
              <div className="text-sm mt-3 space-y-1 text-sand">
                <div>From: <span className="text-sand/80">{t.pickupLocation?.name}</span></div>
                <div>To: <span className="text-sand/80">{t.destination?.name}</span></div>
                <div>Driver: <span className={t.driverId ? 'text-emerald-300' : 'text-amber-300'}>{t.driverId?.name ?? 'Unassigned'}</span></div>
                <div className="font-semibold text-gold">AED {t.price?.toFixed(0)}</div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Fleet Sidebar (Phase 4 Step 19) */}
      <div className={`fixed right-0 top-0 h-full w-[300px] z-[200] glass-dark border-l border-gold/20 shadow-[-32px_0_64px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-in-out ${showFleet ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl text-sand">Active Fleet</h2>
            <button onClick={() => setShowFleet(false)} className="text-sand/40 hover:text-gold text-sm uppercase font-bold tracking-widest">Close</button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
            <p className="text-[10px] text-sand/30 uppercase tracking-[0.2em] mb-4">Drag driver to booking row</p>
            {fleet.map(d => (
              <div
                key={d._id}
                draggable
                onDragStart={e => handleDragStart(e, d._id)}
                className="group p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-gold/40 hover:bg-gold/10 transition-all cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-sand group-hover:text-gold transition-colors">{d.name}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-gold text-[10px]">★</span>
                    <span className="text-[10px] text-sand/60">{d.rating || '4.9'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-sand/40 font-mono tracking-tighter">{d.phone}</span>
                  <div className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest">Ready</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-white/10">
            <Link href="/drivers" className="block w-full text-center py-3 rounded-xl bg-gold text-navy text-[11px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] transition-transform">
              Manage Fleet
            </Link>
          </div>
        </div>
      </div>

      {/* Notifications (Phase 4 Step 19) */}
      {notice && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] animate-fadeUp">
          <div className="glass px-6 py-3 rounded-2xl border-emerald-500/50 bg-emerald-500/10 text-emerald-400 font-bold shadow-[0_32px_64px_rgba(0,0,0,0.5)] flex items-center gap-3 backdrop-blur-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {notice}
          </div>
        </div>
      )}
    </div>
  )
}
