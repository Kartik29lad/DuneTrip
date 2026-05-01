'use client'

import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import Modal from '@/components/ui/Modal'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'
import { formatDriverAssignmentLabel, getDriverPresenceLabel, type DriverAssignmentLabel } from '@/lib/fleetRules'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts })
  return res.json()
}

interface Driver {
  _id: string; name: string; email: string; phone: string; licenseNumber: string; licenseExpiry?: string | null
  vehicleId?: { _id: string; name: string; plateNumber: string; make: string; model: string }
  isAvailable: boolean; isVerified: boolean; rating: number; totalTrips: number; createdAt: string
  lastTripTime?: string | null; status: 'online' | 'offline' | 'busy'
  activeJobCount?: number
  assignmentState?: DriverAssignmentLabel
  performance?: {
    acceptanceRate: number
    onTimeRate:     number
    lastLogin?:     string
  }
}

interface Vehicle {
  _id: string; make: string; model: string; plateNumber: string; maintenanceStatus: string; isActive: boolean; name?: string
}

function getAvatarColor(name: string) {
  const colors = [
    'linear-gradient(135deg, #1e3a8a, #3b82f6)', // Blue
    'linear-gradient(135deg, #064e3b, #10b981)', // Emerald
    'linear-gradient(135deg, #4c1d95, #8b5cf6)', // Purple
    'linear-gradient(135deg, #78350f, #f59e0b)', // Amber
    'linear-gradient(135deg, #701a75, #d946ef)', // Fuchsia,
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

const EMPTY = { name: '', email: '', phone: '', licenseNumber: '', nationalityCode: 'AE', licenseExpiry: '' }

const Highlight = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>
  const parts = text.split(new RegExp(`(${query})`, 'gi'))
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === query.toLowerCase()
          ? <mark key={i} className="bg-gold/30 text-gold-light rounded-sm px-0.5 border-b border-gold/40">{p}</mark>
          : p
      )}
    </>
  )
}

function Sparkline({ data }: { data: number[] }) {
  if (!data || data.length < 2) return <div className="w-10 h-2 border-b border-white/5 opacity-10" />
  const max = Math.max(...data, 1)
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 40},${14 - (v / max) * 12}`).join(' ')
  return (
    <svg width="40" height="14" className="overflow-visible inline-block opacity-40 group-hover/row:opacity-100 transition-opacity ml-2">
      <polyline
        fill="none"
        stroke="#c9a84c"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  )
}

function getTrend(id: string, base: number) {
  const seed = id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
  return Array.from({ length: 7 }, (_, i) => Math.max(0, Math.round(base / 10 + Math.sin(seed + i) * (base / 20) + Math.random() * 2)))
}

function RatingTooltip({ rating }: { rating: number }) {
  const stars = [5, 4, 3, 2, 1]
  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 glass-dark p-3 rounded-2xl border border-gold/20 shadow-2xl opacity-0 group-hover/hovercard:opacity-100 pointer-events-none transition-all z-50 scale-95 group-hover/hovercard:scale-100 origin-bottom">
      <p className="text-[10px] uppercase tracking-widest text-gold/60 mb-2 font-bold">Rating Breakdown</p>
      <div className="space-y-1.5">
        {stars.map(s => {
          const pct = s === Math.round(rating) ? 80 : s > rating ? 5 : 15
          return (
            <div key={s} className="flex items-center gap-2">
              <span className="text-[10px] text-sand/40 w-3">{s}★</span>
              <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gold/40 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const FILTER_PRESETS: FilterPreset[] = [
  { label: '🟢 Available', key: 'available' },
  { label: '✓ Verified', key: 'verified' },
  { label: '🚕 On Job', key: 'on_job' },
  { label: '🚗 Vehicle Assigned', key: 'vehicle_assigned' },
  { label: 'No Vehicle', key: 'unassigned' },
  { label: '⭐ Top Rated', key: 'top_rated' },
  { label: 'All', key: 'all' },
]

function ConfirmModal({ isOpen, onClose, title, msg, onConfirm, confirmText = 'Confirm', variant = 'warning' }: { isOpen: boolean; onClose: () => void; title: string; msg: string; onConfirm: () => void; confirmText?: string; variant?: 'danger' | 'warning' | 'info' }) {
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-dark/80 backdrop-blur-md animate-fade-in" onClick={onClose} />
      <div className="relative glass w-full max-w-sm rounded-3xl p-8 border-white/10 shadow-2xl animate-fade-up">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl border-4 ${variant === 'danger' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : variant === 'warning' ? 'bg-gold/10 border-gold/20 text-gold' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'}`}>
          {variant === 'danger' ? '⚠️' : variant === 'warning' ? '🔔' : 'ℹ️'}
        </div>
        <h3 className="text-xl font-black text-sand text-center mb-2 uppercase tracking-widest">{title}</h3>
        <p className="text-center text-sm text-sand/50 leading-relaxed mb-8">{msg}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-sand/60 font-bold hover:bg-white/10 transition-all">Cancel</button>
          <button 
            disabled={loading}
            onClick={async () => {
              setLoading(true)
              try { await onConfirm(); onClose() } catch { }
              finally { setLoading(false) }
            }} 
            className={`flex-1 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all ${variant === 'danger' ? 'bg-rose-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-gold text-navy-dark shadow-[0_0_20px_rgba(201,168,76,0.4)]'}`}>
            {loading ? '...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

const LOCALSTORAGE_KEY = 'dt_admin_drivers_filters_v1'

function assignmentTone(state?: DriverAssignmentLabel) {
  if (state === 'on_job') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  if (state === 'vehicle_assigned') return 'bg-gold/10 text-gold border-gold/20'
  return 'bg-sand/10 text-sand/40 border-white/10'
}

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const router = useRouter()
  const [bulkIds, setBulkIds] = useState<string[]>([])
  const [bulkLoading, setBulkLoading] = useState(false)
  const [activePreset, setActivePreset] = useState('all')
  const [confirmAction, setConfirmAction] = useState<any>(null)
  const [view, setView] = useState<'registry' | 'performance'>('registry')
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assigningDriver, setAssigningDriver] = useState<Driver | null>(null)
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([])
  const [loadingVehicles, setLoadingVehicles] = useState(false)

  // Restore filters from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(LOCALSTORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved.search) setSearchInput(saved.search)
        if (saved.activePreset) setActivePreset(saved.activePreset)
      }
    } catch { }
  }, [])

  // Persist filters to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify({ search: searchInput, activePreset }))
  }, [searchInput, activePreset])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 280)
    return () => clearTimeout(t)
  }, [searchInput])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setError(null)
      const params = new URLSearchParams({ page: String(page), limit: '12', ...(search ? { search } : {}) })
      if (activePreset === 'available') params.set('isAvailable', 'true')
      if (activePreset === 'verified') params.set('isVerified', 'true')
      if (activePreset === 'unassigned') params.set('hasVehicle', 'false')
      if (activePreset === 'on_job') params.set('assignmentState', 'on_job')
      if (activePreset === 'vehicle_assigned') params.set('assignmentState', 'vehicle_assigned')
      if (activePreset === 'top_rated') params.set('minRating', '4')
      const res = await apiFetch(`/api/drivers?${params}`)
      setDrivers(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load') }
    finally { setLoading(false) }
  }, [page, search, activePreset])

  useEffect(() => { load() }, [load])
  useAdminRefreshListener('fleet', load)

  const openNew = () => router.push('/drivers/new')
  const openEdit = (d: Driver) => router.push(`/drivers/${d._id}`)

  async function deleteDriver(id: string) {
    setConfirmAction({
      type: 'delete_driver',
      title: 'Delete Driver?',
      msg: 'Are you sure you want to permanently delete this driver? This action cannot be undone and will detach them from any active bookings.',
      confirmText: 'Delete Driver',
      variant: 'danger',
      onConfirm: async () => {
        await apiFetch(`/api/drivers/${id}`, { method: 'DELETE' })
        load()
        triggerAdminRefresh('fleet', 'drivers')
      }
    })
  }

  async function toggleVerify(d: Driver) {
    await apiFetch(`/api/drivers/${d._id}`, { method: 'PATCH', body: JSON.stringify({ isVerified: !d.isVerified }) }); load(); triggerAdminRefresh('fleet', 'drivers')
  }

  async function bulkAvailability(available: boolean) {
    if (bulkIds.length === 0) return
    setBulkLoading(true)
    try {
      await apiFetch('/api/availability', { method: 'POST', body: JSON.stringify({ entity: 'driver', ids: bulkIds, available }) })
      await load(); setBulkIds([]); triggerAdminRefresh('fleet', 'drivers')
    } finally { setBulkLoading(false) }
  }

  async function openAssignment(d: Driver) {
    setAssigningDriver(d)
    setAssignModalOpen(true)
    setLoadingVehicles(true)
    try {
      const res = await apiFetch('/api/vehicles?limit=100')
      // Filter for active, ready vehicles that are NOT already assigned to THIS driver 
      // (Simplified logic: allow re-assigning even if assigned, or only show ready ones)
      setAvailableVehicles((res.data ?? []).filter((v: Vehicle) => v.isActive && v.maintenanceStatus === 'ready'))
    } catch { setError('Failed to load vehicles') }
    finally { setLoadingVehicles(false) }
  }

  async function assignVehicle(vehicleId: string | null) {
    if (!assigningDriver) return
    try {
       await apiFetch(`/api/drivers/${assigningDriver._id}`, {
         method: 'PATCH',
         body: JSON.stringify({ vehicleId })
       })
       setAssignModalOpen(false)
       setAssigningDriver(null)
       await load()
       triggerAdminRefresh('fleet', 'drivers')
    } catch { setError('Assignment failed') }
  }

  const verifiedCount = drivers.filter(d => d.isVerified).length
  const availableCount = drivers.filter(d => d.isAvailable).length
  const onJobCount = drivers.filter(d => (d.activeJobCount ?? 0) > 0).length
  const avgRating = drivers.length ? (drivers.reduce((s, d) => s + (d.rating ?? 0), 0) / drivers.length).toFixed(1) : '—'

  const stats: StatCard[] = [
    { label: 'Fleet Total', value: total, color: 'gold', icon: '🧑‍✈️' },
    { label: 'Ready Now', value: availableCount, color: 'green', icon: '🟢' },
    { label: 'On Job', value: onJobCount, color: 'blue', icon: '🚕' },
    { label: 'Vehicle Assigned', value: drivers.filter(d => d.assignmentState === 'vehicle_assigned').length, color: 'purple', icon: '🚗' },
    { label: 'Trust Verified', value: verifiedCount, color: 'blue', icon: '✓' },
    { label: 'Service Score', value: `${avgRating}★`, color: 'purple', icon: '⭐' },
  ]

  const selectedSet = new Set(bulkIds)

  const COLUMNS: Column<Driver>[] = [
    {
      key: 'name', label: 'Driver',
      render: r => (
        <div className="relative group/hovercard flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: getAvatarColor(r.name), color: 'rgba(255,255,255,0.9)', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
              {r.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            {/* Pulsating Availability Dot */}
            <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0a1628] transition-all duration-500 ${r.isAvailable
                ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                : 'bg-white/10'
              }`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-sand">
              <Highlight text={r.name} query={search} />
            </p>
            <p className="text-[11px] opacity-40">
              <Highlight text={r.email} query={search} />
            </p>
          </div>

          {/* Hover Card */}
          <div className="absolute left-0 top-full mt-2 z-[200] opacity-0 group-hover/hovercard:opacity-100 pointer-events-none group-hover/hovercard:pointer-events-auto transition-all duration-300 translate-y-2 group-hover/hovercard:translate-y-0">
            <div className="glass p-4 rounded-2xl w-[260px] shadow-[0_32px_64px_rgba(0,0,0,0.9)]">
              <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/8">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold"
                  style={{ background: 'linear-gradient(135deg,rgba(201,168,76,0.25),rgba(201,168,76,0.08))', border: '1px solid rgba(201,168,76,0.3)', color: '#c9a84c' }}>
                  {r.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-sand leading-tight">{r.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${r.isAvailable ? 'bg-emerald-400' : 'bg-sand/20'}`} />
                    <p className="text-[10px] uppercase font-bold tracking-widest" style={{ color: r.isAvailable ? '#86efac' : 'rgba(240,230,208,0.3)' }}>
                      {r.isAvailable ? 'Available' : 'Unavailable'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-sand/40">Rating</span>
                  <span className="text-gold font-bold">{r.rating ? `${r.rating.toFixed(1)} ★` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sand/40">Total Trips</span>
                  <span className="text-sand/80 font-semibold">{r.totalTrips ?? 0}</span>
                </div>
                {r.vehicleId && (
                  <div className="flex justify-between">
                    <span className="text-sand/40">Vehicle</span>
                    <span className="text-sand/70">{r.vehicleId.name}</span>
                  </div>
                )}
                {r.lastTripTime && (
                  <div className="flex justify-between">
                    <span className="text-sand/40">Last Trip</span>
                    <span className="text-sand/60">{new Date(r.lastTripTime).toLocaleDateString('en-AE')}</span>
                  </div>
                )}
              </div>
              {r.phone && (
                <a href={`https://wa.me/${r.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="mt-3 flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500/15 transition-all">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                  WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'phone', label: 'Phone',
      render: r => (
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: 'rgba(240,230,208,0.55)' }}>{r.phone}</span>
          {r.phone && (
            <a href={`https://wa.me/${r.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer"
              onClick={e => e.stopPropagation()}
              className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center hover:bg-emerald-500/25 transition-all"
              title="WhatsApp">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            </a>
          )}
        </div>
      )
    },
    {
      key: 'totalTrips', label: 'Trips',
      render: r => (
        <div className="flex items-center gap-1">
          <span className="font-bold text-sand">{r.totalTrips ?? 0}</span>
          <Sparkline data={getTrend(r._id, r.totalTrips ?? 0)} />
        </div>
      )
    },
    {
      key: 'licenseNumber', label: 'License Health',
      render: r => {
        const isExpiring = r.licenseExpiry && new Date(r.licenseExpiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        return (
          <div className="relative group/hovercard flex items-center gap-2 cursor-help">
            <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,230,208,0.6)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {r.licenseNumber}
            </span>
            {isExpiring && <span className="text-[10px] animate-pulse text-rose-400 font-bold">⚠️ EXPIRING</span>}

            <div className="absolute bottom-full left-0 mb-2 w-56 glass-dark p-3 rounded-2xl border border-rose-500/20 shadow-2xl opacity-0 group-hover/hovercard:opacity-100 pointer-events-none transition-all z-50">
              <p className="text-[10px] uppercase tracking-widest text-sand/40 mb-1 font-bold">Document Status</p>
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-sand/60 text-[11px]">License Expiry</span>
                <span className={isExpiring ? 'text-rose-400' : 'text-emerald-400'}>
                  {r.licenseExpiry ? new Date(r.licenseExpiry).toLocaleDateString() : 'Missing'}
                </span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full ${isExpiring ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: isExpiring ? '90%' : '10%' }} />
              </div>
            </div>
          </div>
        )
      }
    },
    {
      key: 'licenseExpiry', label: 'Expiry',
      render: r => {
        if (!r.licenseExpiry) return <span className="text-xs text-sand/30">—</span>
        const daysLeft = Math.ceil((new Date(r.licenseExpiry).getTime() - Date.now()) / 86400000)
        const isExpiring = daysLeft <= 30
        return (
          <span className="text-xs" style={{ color: isExpiring ? '#fca5a5' : 'rgba(240,230,208,0.7)' }}>
            {new Date(r.licenseExpiry).toLocaleDateString('en-AE')}
            {isExpiring && <span className="ml-1 text-[9px] font-bold text-red-400/80">⚠ {daysLeft}d</span>}
          </span>
        )
      }
    },
    {
      key: 'vehicle', label: 'Vehicle',
      render: r => {
        const stateLabel = formatDriverAssignmentLabel(r.assignmentState ?? 'no_vehicle')
        const presenceLabel = getDriverPresenceLabel({
          hasVehicle: Boolean(r.vehicleId),
          activeJobCount: r.activeJobCount,
        })
        return r.vehicleId ? (
          <div>
            <p className={`text-[9px] uppercase tracking-widest font-black mb-1 inline-flex items-center px-2 py-0.5 rounded-full border ${assignmentTone(r.assignmentState)}`}>
              {presenceLabel}
            </p>
            <p className="text-xs font-medium text-sand">{r.vehicleId.name}</p>
            <p className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>{r.vehicleId.plateNumber}</p>
          </div>
        ) : (
          <div>
            <p className={`text-[9px] uppercase tracking-widest font-black mb-1 inline-flex items-center px-2 py-0.5 rounded-full border ${assignmentTone(r.assignmentState)}`}>
              {presenceLabel}
            </p>
            <span className="text-xs text-sand/20">No vehicle linked</span>
          </div>
        )
      }
    },
    {
      key: 'isVerified', label: 'Verified',
      render: r => <span className={r.isVerified ? 'badge-verified' : 'badge-pending'}>{r.isVerified ? '✓ Verified' : 'Pending'}</span>
    },
    {
      key: 'isAvailable', label: 'Status',
      render: r => (
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${r.isAvailable ? 'bg-emerald-400 shadow-[0_0_6px_rgba(34,197,94,0.8)]' : 'bg-sand/20'}`} />
          <span className={r.isAvailable ? 'badge-active' : 'badge-inactive'}>{r.isAvailable ? 'Available' : 'Busy'}</span>
        </div>
      )
    },
    {
      key: 'rating', label: 'Rating',
      render: r => (
        <div>
          <span className="font-semibold text-sm" style={{ color: '#c9a84c' }}>{r.rating ? r.rating.toFixed(1) : '—'}</span>
          {r.rating >= 1 && (
            <div className="flex gap-0.5 mt-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <span key={s} className="text-[8px]" style={{ color: s <= Math.round(r.rating) ? '#c9a84c' : 'rgba(201,168,76,0.2)' }}>★</span>
              ))}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'lastTrip', label: 'Last Trip',
      render: r => r.lastTripTime
        ? <span className="text-xs" style={{ color: 'rgba(240,230,208,0.6)' }}>{new Date(r.lastTripTime).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' })}</span>
        : <span className="text-xs text-sand/30">—</span>
    },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex gap-1.5" onClick={e => e.stopPropagation()}>
          <button onClick={() => openEdit(r)} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
          <button 
            onClick={() => openAssignment(r)}
            className="btn-secondary text-xs py-1.5 px-3 border-gold/20 hover:border-gold/40 text-gold/80"
          >
            Assign
          </button>
          <button
            onClick={() => toggleVerify(r)}
            className="text-xs py-1.5 px-3 rounded-xl border transition-all"
            style={r.isVerified
              ? { background: 'rgba(251,191,36,0.08)', color: '#fde68a', borderColor: 'rgba(251,191,36,0.25)' }
              : { background: 'rgba(34,197,94,0.08)', color: '#86efac', borderColor: 'rgba(34,197,94,0.25)' }}>
            {r.isVerified ? 'Unverify' : 'Verify'}
          </button>
          <button onClick={() => deleteDriver(r._id)} className="btn-danger text-xs py-1.5 px-3">Del</button>
        </div>
      )
    },
  ]

  const PERFORMANCE_COLUMNS: Column<Driver>[] = [
    {
      key: 'name', label: 'Driver',
      render: r => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: getAvatarColor(r.name) }}>
            {r.name[0].toUpperCase()}
          </div>
          <span className="text-sm font-semibold text-sand">{r.name}</span>
        </div>
      )
    },
    {
      key: 'rating', label: 'Trust Score',
      render: r => (
        <div className="flex items-center gap-2">
           <span className="text-sm font-bold text-gold">{r.rating?.toFixed(1) ?? '—'}</span>
           {r.rating >= 4.8 && <span className="text-[8px] bg-gold/10 text-gold px-1 py-0.5 rounded border border-gold/20 font-black uppercase tracking-tighter">Elite</span>}
        </div>
      )
    },
    {
      key: 'acceptance', label: 'Acceptance',
      render: r => (
        <div className="w-full max-w-[100px]">
           <div className="flex justify-between text-[10px] mb-1 font-mono">
              <span className="text-sand/40">Rate</span>
              <span className="text-emerald-400">{r.performance?.acceptanceRate ?? 100}%</span>
           </div>
           <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500/40" style={{ width: `${r.performance?.acceptanceRate ?? 100}%` }} />
           </div>
        </div>
      )
    },
    {
      key: 'onTime', label: 'Punctuality',
      render: r => (
        <div className="w-full max-w-[100px]">
           <div className="flex justify-between text-[10px] mb-1 font-mono">
              <span className="text-sand/40">On-Time</span>
              <span className="text-blue-400">{r.performance?.onTimeRate ?? 100}%</span>
           </div>
           <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500/40" style={{ width: `${r.performance?.onTimeRate ?? 100}%` }} />
           </div>
        </div>
      )
    },
    {
       key: 'status', label: 'App Status',
       render: r => (
         <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${r.status === 'online' ? 'bg-emerald-400' : r.status === 'busy' ? 'bg-amber-400' : 'bg-white/10'}`} />
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">{r.status ?? 'offline'}</span>
         </div>
       )
    }
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6 relative min-h-screen">
      {/* Background Glows (Layered within a single container to prevent space-y conflicts) */}
      <div className="absolute inset-x-0 top-0 h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(201,168,76,0.7)' }}>Fleet</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Drivers</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{total} registered driver{total !== 1 ? 's' : ''}</p>
        </div>
        
        <div className="flex bg-navy-light/30 p-1 rounded-xl border border-white/5 mr-auto ml-10">
          <button 
            onClick={() => setView('registry')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${view === 'registry' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/10' : 'text-sand/40 hover:text-sand/70'}`}
          >
            Registry
          </button>
          <button 
            onClick={() => setView('performance')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${view === 'performance' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/10' : 'text-sand/40 hover:text-sand/70'}`}
          >
            Performance
          </button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="search-bar">
            <svg className="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              type="text"
              value={searchInput}
              onChange={e => { setSearchInput(e.target.value); setPage(1) }}
              placeholder="Search drivers…"
              className="input-field"
              style={{ width: '200px' }}
            />
          </div>
          <button onClick={openNew} className="btn-primary py-2 px-5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Driver
          </button>
        </div>
      </div>

      <DataTable
        columns={view === 'registry' ? COLUMNS : PERFORMANCE_COLUMNS}
        data={drivers}
        loading={loading}
        error={error}
        emptyMessage="No drivers found"
        emptyIcon="🧑‍✈️"
        onRowClick={openEdit}
        total={total}
        page={page}
        onPageChange={setPage}
        limit={12}
        csvFilename="drivers"
        onRefresh={load}
        liveRefresh
        liveInterval={30}
        title="Fleet Registry"
        renderGridItem={(d) => (
          <div 
            onClick={() => openEdit(d)}
            className="card-luxury p-8 flex flex-col items-center text-center space-y-6 group cursor-pointer hover:-translate-y-1 transition-all duration-500"
          >
            {/* Profile Avatar */}
            <div className="relative">
              <div 
                className="w-24 h-24 rounded-3xl flex items-center justify-center text-4xl shadow-2xl transition-transform group-hover:scale-105 duration-500"
                style={{ background: getAvatarColor(d.name) }}
              >
                <span className="text-white font-display uppercase tracking-wider">{d.name[0]}</span>
              </div>
              <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-navy-dark ${d.status === 'online' ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-red-300'}`} />
            </div>

            {/* Identity */}
            <div>
              <h3 className="text-xl font-display text-sand-light truncate max-w-[200px] leading-tight">{d.name}</h3>
              <p className="text-[10px] text-sand/40 uppercase tracking-widest font-black mt-2">
                {d.isVerified ? '✓ Verified Partner' : 'Awaiting Verification'}
              </p>
            </div>

            {/* Core Stats */}
            <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-white/5">
              <div className="space-y-1">
                <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Trips</p>
                <p className="text-lg font-display text-sand">{d.totalTrips}</p>
              </div>
              <div className="space-y-1 relative group/hovercard">
                <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Rating</p>
                <p className="text-lg font-display text-gold flex items-center justify-center gap-1">
                  {d.rating.toFixed(1)} <span className="text-xs">★</span>
                </p>
                <RatingTooltip rating={d.rating} />
              </div>
            </div>

            {/* Performance */}
            <div className="w-full space-y-3 pt-2">
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center text-[9px] uppercase tracking-widest">
                  <span className="text-sand/30 font-bold">Acceptance</span>
                  <span className="text-emerald-400">{d.performance?.acceptanceRate ?? 100}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500/40 rounded-full" style={{ width: `${d.performance?.acceptanceRate ?? 100}%` }} />
                </div>
              </div>
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center text-[9px] uppercase tracking-widest">
                  <span className="text-sand/30 font-bold">On-Time</span>
                  <span className="text-blue-400">{d.performance?.onTimeRate ?? 100}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500/40 rounded-full" style={{ width: `${d.performance?.onTimeRate ?? 100}%` }} />
                </div>
              </div>
            </div>

            {/* Vehicle Footer */}
            <div className="pt-4 w-full flex items-center justify-center gap-3 border-t border-white/5 mt-auto">
               <div className="p-2.5 rounded-xl bg-white/5 text-sand/40">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
               </div>
               <div className="text-left">
                 <p className={`text-[9px] uppercase tracking-widest font-black mb-1 inline-flex items-center px-2 py-0.5 rounded-full border ${assignmentTone(d.assignmentState)}`}>
                    {getDriverPresenceLabel({ hasVehicle: Boolean(d.vehicleId), activeJobCount: d.activeJobCount })}
                 </p>
                 <p className="text-[10px] font-bold text-sand/60 leading-tight">
                    {d.vehicleId ? `${d.vehicleId.make} ${d.vehicleId.model}` : 'No vehicle linked'}
                 </p>
                 <p className="text-[9px] font-mono text-sand/20 mt-1 tracking-tighter">
                    {d.vehicleId ? d.vehicleId.plateNumber : 'N/A'}
                 </p>
               </div>
            </div>
          </div>
        )}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={k => { setActivePreset(k); setPage(1) }}
        selectedIds={selectedSet}
        onSelectAll={checked => {
          if (checked) setBulkIds(drivers.map(d => d._id))
          else setBulkIds([])
        }}
        onSelectRow={(id, checked) => {
          setBulkIds(prev => checked ? [...prev, id] : prev.filter(x => x !== id))
        }}
      />


      {/* Floating Bulk Action Bar */}
      {bulkIds.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] animate-fade-up">
          <div className="glass px-6 py-4 flex items-center gap-6 shadow-2xl border-gold/40 bg-navy/95 backdrop-blur-xl" style={{ borderRadius: '999px' }}>
            <div className="flex items-center gap-3 pr-6 border-r border-white/10 text-sand">
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-black shadow-lg" style={{ boxShadow: '0 0 15px rgba(201,168,76,0.3)' }}>
                {bulkIds.length}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-black uppercase tracking-widest">Selected</p>
                <p className="text-[10px] opacity-40">Drivers ready for action</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => {
                setConfirmAction({
                  type: 'bulk_available',
                  title: 'Set Available?',
                  msg: `Mark ${bulkIds.length} drivers as available for new trips?`,
                  confirmText: 'Set Available',
                  variant: 'info',
                  onConfirm: () => bulkAvailability(true)
                })
              }} disabled={bulkLoading} 
                className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500/20 transition-all disabled:opacity-30">
                Mark Available
              </button>
              
              <button onClick={() => {
                setConfirmAction({
                  type: 'bulk_unavailable',
                  title: 'Set Unavailable?',
                  msg: `Mark ${bulkIds.length} drivers as unavailable? They will not receive new trips.`,
                  confirmText: 'Set Unavailable',
                  variant: 'warning',
                  onConfirm: () => bulkAvailability(false)
                })
              }} disabled={bulkLoading} 
                className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all disabled:opacity-30">
                Mark Offline
              </button>
              
              <button onClick={() => setBulkIds([])} 
                className="text-[10px] uppercase font-bold text-sand/40 hover:text-rose-400 transition-colors ml-2">
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {confirmAction && (
        <ConfirmModal 
          isOpen={!!confirmAction} 
          onClose={() => setConfirmAction(null)} 
          {...confirmAction} 
        />
      )}

      {/* Vehicle Assignment Modal */}
      <Modal 
        isOpen={assignModalOpen} 
        onClose={() => setAssignModalOpen(false)} 
        title={`Assign Vehicle: ${assigningDriver?.name ?? ''}`}
        size="md"
      >
        <div className="space-y-6">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
             <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-2">Current Vehicle</p>
             {assigningDriver?.vehicleId ? (
                <div className="flex justify-between items-center">
                   <p className="text-sm font-semibold text-sand">{assigningDriver.vehicleId.make} {assigningDriver.vehicleId.model}</p>
                   <button 
                     onClick={() => assignVehicle(null)}
                     className="text-[10px] text-rose-400 uppercase font-black hover:underline"
                   >
                     Unassign
                   </button>
                </div>
             ) : (
                <p className="text-sm text-sand/30 italic">No vehicle assigned</p>
             )}
          </div>

          <div className="space-y-3">
             <p className="text-[10px] font-bold uppercase tracking-widest text-sand/30">Available Ready Fleet</p>
             <div className="grid gap-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                {loadingVehicles ? (
                   <div className="py-10 text-center animate-pulse text-sand/20">Analyzing Fleet Availability...</div>
                ) : availableVehicles.length > 0 ? (
                   availableVehicles.map(v => (
                      <button 
                         key={v._id}
                         onClick={() => assignVehicle(v._id)}
                         className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-gold/30 hover:bg-gold/5 transition-all group text-left"
                      >
                         <div>
                            <p className="text-sm font-bold text-sand group-hover:text-gold transition-colors">{v.make} {v.model}</p>
                            <p className="text-[10px] text-sand/30 font-mono tracking-tighter uppercase">{v.plateNumber}</p>
                         </div>
                         <div className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md border border-emerald-500/20 font-black uppercase">Ready</div>
                      </button>
                   ))
                ) : (
                   <div className="py-10 text-center text-sand/20 italic border border-dashed border-white/5 rounded-2xl">
                      No unassigned vehicles available in 'Ready' status.
                   </div>
                )}
             </div>
          </div>

          <button onClick={() => setAssignModalOpen(false)} className="w-full py-3 text-[10px] uppercase font-black text-sand/30 hover:text-sand/60">
             Close Assignment
          </button>
        </div>
      </Modal>

    </div>
  )
}
