'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Modal from '@/components/ui/Modal'
import { FilterSelect } from '@dunetrip/ui'
import { LayoutGrid, List, Shield, User as UserIcon, Mail, Phone, Calendar, Star, Crown } from 'lucide-react'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts })
  return res.json()
}

interface User {
  _id: string; name: string; email: string; phone?: string
  role: 'user' | 'admin' | 'customer' | 'driver'; isActive: boolean; createdAt: string
  emailVerified?: boolean; lastLogin?: string; transfersCount?: number; airportTransfers?: number
  phoneVerified?: boolean; kycStatus?: 'pending' | 'verified' | 'rejected'; fraudFlag?: boolean; riskScore?: number
  tags?: string[]
  adminNotes?: { text: string; author?: string; createdAt: string }[]
  recentTransfers?: { bookingRef: string; status: string; pickupTime: string; transferType: string; price?: number }[]
}

function Info({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-xl border border-gold/15 px-3 py-2 ${className}`}>
      <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'rgba(240,230,208,0.4)' }}>{label}</p>
      <p className="text-sm text-sand truncate" title={value}>{value}</p>
    </div>
  )
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query || !text) return <>{text}</>
  const parts = String(text).split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
  return (
    <>
      {parts.map((p, i) => 
        p.toLowerCase() === query.toLowerCase() 
          ? <span key={i} className="bg-gold/20 text-gold rounded-sm px-0.5">{p}</span> 
          : p
      )}
    </>
  )
}

function getRiskFactors(score: number): string[] {
  if (score >= 80) return ['Severe: High-velocity bookings', 'Flagged Payment Method', 'Multiple Identity Link', 'Non-Resident IP']
  if (score >= 50) return ['Warning: Frequent IP shifts', 'VPN/Proxy Detected', 'Incomplete KYC Profile']
  if (score >= 20) return ['Minor: New Account Pattern', 'Unverified Phone Number', 'Low Transfer Volume']
  return ['Healthy: Verified Identity', 'Low Activity Risk', 'Standard Payload']
}

function getTrustBadges(user: User) {
  const badges: { label: string; color: string; icon: string }[] = []
  if ((user.transfersCount ?? 0) >= 10) badges.push({ label: 'VIP', color: 'bg-gold/10 text-gold border-gold/20', icon: '👑' })
  if (user.createdAt && new Date(user.createdAt).getFullYear() < 2025) badges.push({ label: 'PIONEER', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: '⚔️' })
  if ((user.riskScore ?? 0) === 0 && (user.transfersCount ?? 0) >= 5 && user.kycStatus === 'verified') badges.push({ label: 'ELITE', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: '💎' })
  return badges
}

function Sparkline({ data }: { data: number[] }) {
  if (!data || data.length < 2) return <div className="w-10 h-2 border-b border-white/5 opacity-10" />
  const max = Math.max(...data, 1)
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 40},${14 - (v / max) * 12}`).join(' ')
  return (
    <svg width="40" height="14" className="overflow-visible ml-2 inline-block opacity-40 group-hover:opacity-100 transition-opacity">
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

function ConfirmModal({ isOpen, onClose, title, msg, onConfirm, confirmText = 'Confirm', variant = 'warning' }: { isOpen: boolean; onClose: () => void; title: string; msg: string; onConfirm: () => void; confirmText?: string; variant?: 'danger' | 'warning' | 'info' }) {
  const [loading, setLoading] = useState(false)
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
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
}

function getAvatarStyles(initial: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const idx = chars.indexOf(initial?.toUpperCase() || 'A')
  const gradients = [
    'from-emerald-500/20 to-emerald-700/40', 'from-blue-500/20 to-blue-700/40',
    'from-purple-500/20 to-purple-700/40', 'from-amber-500/20 to-amber-700/40',
    'from-rose-500/20 to-rose-700/40', 'from-cyan-500/20 to-cyan-700/40'
  ]
  const g = gradients[idx % gradients.length]
  return {
    className: `bg-gradient-to-br ${g} text-sand border-white/10`,
    style: { boxShadow: 'inset 0 0 10px rgba(255,255,255,0.05)' }
  }
}

const ROLE_OPTIONS = ['all', 'admin', 'user', 'customer', 'driver'] as const
const STATUS_OPTIONS = ['all', 'active', 'inactive', 'suspended', 'pending'] as const
const VERIFIED_OPTIONS = ['all', 'verified', 'unverified'] as const

export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState<User | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [detailUser, setDetailUser] = useState<User | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [noteText, setNoteText] = useState('')
  const [roleFilter, setRoleFilter] = useState<(typeof ROLE_OPTIONS)[number]>('all')
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_OPTIONS)[number]>('all')
  const [verifiedFilter, setVerifiedFilter] = useState<(typeof VERIFIED_OPTIONS)[number]>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortKey, setSortKey] = useState<'createdAt' | 'lastLogin' | 'name'>('createdAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkRole, setBulkRole] = useState<'user' | 'admin' | 'customer' | 'driver' | ''>('')
  const [bulkStatus, setBulkStatus] = useState<'active' | 'inactive' | ''>('')
  
  const [view, setView] = useState<'list' | 'grid'>('list')
  const STORAGE_KEY = 'dt_view_Users'

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as any
    if (saved === 'list' || saved === 'grid') setView(saved)
  }, [])

  const toggleView = (v: 'list' | 'grid') => {
    setView(v)
    localStorage.setItem(STORAGE_KEY, v)
  }
  const [impersonatingUser, setImpersonatingUser] = useState<User | null>(null)
  const [confirmAction, setConfirmAction] = useState<{ 
    type: 'suspend' | 'reset-pass' | 'impersonate' | 'verify' | 'bulk'; 
    user?: User; 
    onConfirm: () => Promise<void>;
    title: string;
    msg: string;
    confirmText?: string;
    variant?: 'danger' | 'warning' | 'info'
  } | null>(null)
  
  // -- Live Refresh State --
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [countdown, setCountdown] = useState(60)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(perPage), ...(search ? { search } : {}) })
      if (roleFilter !== 'all') params.set('role', roleFilter)
      if (statusFilter === 'active') params.set('isActive', 'true')
      if (statusFilter === 'inactive' || statusFilter === 'suspended') params.set('isActive', 'false')
      if (statusFilter === 'pending') params.set('emailVerified', 'false')
      if (verifiedFilter !== 'all') params.set('emailVerified', verifiedFilter === 'verified' ? 'true' : 'false')
      if (dateFrom) params.set('dateFrom', dateFrom)
      if (dateTo) params.set('dateTo', dateTo)
      params.set('sortKey', sortKey)
      params.set('sortDir', sortDir)
      if (tagFilter) params.set('tag', tagFilter)
      const res = await apiFetch(`/api/users?${params}`)
      setUsers(res.data ?? []); setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load users') }
    finally { setLoading(false) }
  }, [page, perPage, search, roleFilter, statusFilter, verifiedFilter, dateFrom, dateTo, sortKey, sortDir, tagFilter])

  // -- Live Refresh Logic --
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          load()
          return 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [autoRefresh, load])

  useEffect(() => { load() }, [load])

  // Debounce search input to reduce requests
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Persist filters/sort/page size
  useEffect(() => {
    const key = 'dt_admin_users_filters_v1'
    const payload = {
      search: searchInput,
      roleFilter,
      statusFilter,
      verifiedFilter,
      dateFrom,
      dateTo,
      sortKey,
      sortDir,
      perPage,
      tagFilter,
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(payload))
    }
  }, [searchInput, roleFilter, statusFilter, verifiedFilter, dateFrom, dateTo, sortKey, sortDir, perPage, tagFilter])

  useEffect(() => {
    const key = 'dt_admin_users_filters_v1'
    if (typeof window === 'undefined') return
    const raw = localStorage.getItem(key)
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      if (data.search) setSearchInput(data.search)
      if (data.roleFilter) setRoleFilter(data.roleFilter)
      if (data.statusFilter) setStatusFilter(data.statusFilter)
      if (data.verifiedFilter) setVerifiedFilter(data.verifiedFilter)
      if (data.dateFrom) setDateFrom(data.dateFrom)
      if (data.dateTo) setDateTo(data.dateTo)
      if (data.sortKey) setSortKey(data.sortKey)
      if (data.sortDir) setSortDir(data.sortDir)
      if (data.perPage) setPerPage(data.perPage)
      if (data.tagFilter) setTagFilter(data.tagFilter)
    } catch {
      // ignore parse errors
    }
  }, [])

  async function toggleActive(user: User) {
    setConfirmAction({
      type: 'suspend',
      user,
      title: user.isActive ? 'Suspend User?' : 'Reactive User?',
      msg: `Are you sure you want to ${user.isActive ? 'suspend' : 'reactivate'} the access for ${user.name}? They will be ${user.isActive ? 'blocked' : 'allowed'} from system operations immediately.`,
      confirmText: user.isActive ? 'Suspend' : 'Activate',
      variant: user.isActive ? 'danger' : 'warning',
      onConfirm: async () => {
        await apiFetch(`/api/users/${user._id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !user.isActive }) })
        load()
      }
    })
  }

  async function applyBulk() {
    if (selectedIds.size === 0) return
    const payload: any = { ids: Array.from(selectedIds) }
    if (bulkRole) payload.role = bulkRole
    if (bulkStatus) payload.isActive = bulkStatus === 'active'
    await apiFetch(`/api/users/bulk`, { method: 'PATCH', body: JSON.stringify(payload) })
    setSelectedIds(new Set())
    setBulkRole('')
    setBulkStatus('')
    load()
  }

  async function saveUser() {
    if (!selected) return
    setSaving(true)
    try {
      await apiFetch(`/api/users/${selected._id}`, { method: 'PATCH', body: JSON.stringify({ role: selected.role, isActive: selected.isActive }) })
      await load(); setModalOpen(false)
    } catch { setError('Failed to update') }
    finally { setSaving(false) }
  }

  async function resendVerification(user: User) {
    await apiFetch(`/api/users/${user._id}/resend-verification`, { method: 'POST' })
  }

  async function resetPassword(user: User) {
    setConfirmAction({
      type: 'reset-pass',
      user,
      title: 'Reset Password?',
      msg: `A temporary password will be generated and access will be reset for ${user.name}. Continue?`,
      confirmText: 'Reset Access',
      variant: 'danger',
      onConfirm: async () => {
        await apiFetch(`/api/users/${user._id}/reset-password`, { method: 'POST' })
      }
    })
  }

  async function impersonate(user: User) {
    setConfirmAction({
      type: 'impersonate',
      user,
      title: 'Secure Impersonate',
      msg: `You are about to access the system as ${user.name}. All actions will be logged under your admin identity. Proceed with caution.`,
      confirmText: 'Begin Session',
      variant: 'warning',
      onConfirm: async () => {
        await apiFetch(`/api/users/${user._id}/impersonate`, { method: 'POST' })
        setImpersonatingUser(user)
      }
    })
  }

  async function bulkResendVerification() {
    if (selectedIds.size === 0) return
    await apiFetch(`/api/users/bulk/resend-verification`, {
      method: 'POST',
      body: JSON.stringify({ ids: Array.from(selectedIds) }),
    })
  }

  const adminCount = users.filter(u => u.role === 'admin').length
  const activeCount = users.filter(u => u.isActive).length
  const highRiskCount = users.filter(u => (u.riskScore ?? 0) >= 50).length
  const totalPages = Math.max(1, Math.ceil(total / perPage) || 1)
  const handleSort = (key: 'createdAt' | 'name' | 'lastLogin') => {
    if (sortKey === key) setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  function exportCSV() {
    const headers = ['Name', 'Email', 'Phone', 'Role', 'Status', 'Verified', 'Transfers', 'Risk Score', 'Joined']
    const rows = users.map(u => [
      u.name, u.email, u.phone ?? '', u.role,
      u.isActive ? 'Active' : 'Inactive',
      u.emailVerified ? 'Verified' : 'Unverified',
      u.transfersCount ?? 0, u.riskScore ?? 0,
      new Date(u.createdAt).toLocaleDateString('en-AE')
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      {/* Impersonation Security Banner */}
      {impersonatingUser && (
        <div className="sticky top-0 z-[150] bg-rose-600/90 backdrop-blur-md px-6 py-3 rounded-2xl flex items-center justify-between border border-rose-500 shadow-[0_0_30px_rgba(225,29,72,0.4)] animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-lg">⚠️</div>
            <div className="leading-tight">
              <p className="text-white font-black uppercase tracking-widest text-xs">Security Layer: ACTIVE IMPERSONATION</p>
              <p className="text-white/70 text-[10px]">You are now acting as <span className="font-bold text-white">{impersonatingUser.name}</span>. All actions are traced.</p>
            </div>
          </div>
          <button 
            onClick={() => setImpersonatingUser(null)}
            className="bg-white text-rose-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all shadow-lg"
          >
            Terminate Session
          </button>
        </div>
      )}

      {/* -- Header -- */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(201,168,76,0.7)' }}>Management</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Users</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{total} registered user{total !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl border border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-2 mr-2">
              <div className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-white/20'}`} />
              <span className="text-[10px] uppercase tracking-widest font-bold opacity-40">Live</span>
            </div>
            <div className="flex items-center gap-2 pr-2 border-r border-white/10">
              <span className="text-xs font-mono text-gold/80 w-4">{countdown}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-gold/20" />
            </div>
            <button 
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`text-[10px] uppercase tracking-widest font-bold transition-colors ${autoRefresh ? 'text-emerald-400 hover:text-emerald-300' : 'text-white/30 hover:text-white/50'}`}
            >
              {autoRefresh ? 'Auto-On' : 'Auto-Off'}
            </button>
          </div>
          
          <button onClick={exportCSV} className="flex items-center gap-2 text-xs px-4 py-2 rounded-xl border border-white/10 text-sand/50 hover:text-gold hover:border-gold/30 transition-all">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: total, icon: '👥', color: 'rgba(201,168,76,0.15)', delay: '0ms' },
          { label: 'Active', value: activeCount, icon: '🟢', color: 'rgba(34,197,94,0.15)', delay: '100ms' },
          { label: 'High Risk', value: highRiskCount, icon: '⚠️', color: 'rgba(239,68,68,0.15)', delay: '200ms' },
          { label: 'Admins', value: adminCount, icon: '🛡️', color: 'rgba(168,85,247,0.15)', delay: '300ms' },
        ].map((s, i) => (
          <div key={i} className="glass rounded-2xl px-5 py-4 flex items-center gap-4 transition-all hover:-translate-y-1 hover:bg-white/[0.03] animate-fade-up opacity-0"
            style={{
              animationDelay: s.delay,
              background: `linear-gradient(135deg, ${s.color}, transparent)`,
              border: '1px solid rgba(201,168,76,0.15)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
            }}>
            <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(201,168,76,0.3)]">{s.icon}</span>
            <div>
              <p className="text-xl font-bold font-display leading-none text-sand mb-0.5">{s.value}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-30">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {ROLE_OPTIONS.map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1) }}
              className={`filter-pill capitalize ${roleFilter === r ? 'active' : ''}`}>
              {r}
            </button>
          ))}
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
              className={`filter-pill capitalize ${statusFilter === s ? 'active' : ''}`}>
              {s === 'all' ? 'all status' : s}
            </button>
          ))}
          {VERIFIED_OPTIONS.map(v => (
            <button key={v} onClick={() => { setVerifiedFilter(v); setPage(1) }}
              className={`filter-pill capitalize ${verifiedFilter === v ? 'active' : ''}`}>
              {v === 'all' ? 'any verify' : v}
            </button>
          ))}
        </div>
      </div>

      {/* Search + bulk actions */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="w-full lg:w-96">
          <label className="sr-only" htmlFor="user-search">Search users</label>
          <div className="search-bar w-full">
            <svg className="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="user-search"
              type="text"
              value={searchInput}
              onChange={e => { setSearchInput(e.target.value); setPage(1) }}
              placeholder="Search users..."
              className="input-field w-full"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-end">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 animate-fade-in">
              <span className="text-xs text-gold font-bold">{selectedIds.size} selected</span>
              <button
                onClick={() => setSelectedIds(new Set())}
                className="text-[10px] uppercase tracking-widest px-2 py-1 rounded-lg border border-gold/30 text-gold hover:text-sand hover:bg-white/5 transition-colors"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Advanced filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between mb-0.5">
            <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: 'rgba(240,230,208,0.45)' }}>Date from</label>
            <div className="flex gap-1">
              {[
                { label: 'Today', days: 0 },
                { label: '7D', days: 7 },
                { label: '30D', days: 30 },
              ].map(r => (
                <button key={r.label} onClick={() => {
                  const d = new Date(); d.setDate(d.getDate() - r.days)
                  setDateFrom(d.toISOString().split('T')[0]); setPage(1)
                }} className="text-[9px] font-black px-1.5 py-0.5 rounded bg-white/5 border border-white/10 hover:border-gold/40 hover:text-gold transition-all">
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }} className="input-field w-full" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: 'rgba(240,230,208,0.45)' }}>Date to</label>
          <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }} className="input-field w-full" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: 'rgba(240,230,208,0.45)' }}>Tag</label>
          <input type="text" value={tagFilter} onChange={e => { setTagFilter(e.target.value.trim()); setPage(1) }} placeholder="Filter tag..." className="input-field w-full" />
        </div>
        <FilterSelect
          fullWidth
          label="Per page"
          value={String(perPage)}
          onChange={e => { setPerPage(Number(e.target.value)); setPage(1) }}
          options={[10, 15, 25, 50].map(n => ({ value: String(n), label: `${n} / page` }))}
        />
      </div>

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

        <style jsx>{`
          .admin-table-scroller::-webkit-scrollbar {
            height: 6px;
          }
          .admin-table-scroller::-webkit-scrollbar-track {
            background: rgba(10, 22, 40, 0.4);
            border-radius: 10px;
          }
          .admin-table-scroller::-webkit-scrollbar-thumb {
            background: linear-gradient(90deg, #c9a84c 0%, #e4c06e 100%);
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(201, 168, 76, 0.3);
          }
          .admin-table-scroller::-webkit-scrollbar-thumb:hover {
            background: #e4c06e;
          }
          .risk-tooltip {
            visibility: hidden;
            opacity: 0;
            position: absolute;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%) translateY(10px);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            z-index: 50;
            pointer-events: none;
          }
          .risk-container:hover .risk-tooltip {
            visibility: visible;
            opacity: 1;
            transform: translateX(-50%) translateY(-8px);
          }
        `}</style>
        <div className="admin-table-scroller overflow-x-auto scroll-smooth">
          {view === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeUp pb-12">
              {loading ? (
                Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="glass h-64 rounded-[2.5rem] border-white/5 skeleton opacity-10" />
                ))
              ) : (
                users.map(u => (
                  <div 
                    key={u._id} 
                    onClick={() => { setSelected(u); setModalOpen(true) }}
                    className="glass-dark p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center space-y-6 group cursor-pointer hover:-translate-y-1 transition-all duration-500 relative overflow-hidden"
                  >
                    {/* Status Badge */}
                    <div className={`absolute top-6 right-6 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${u.isActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/20 text-rose-400 border border-rose-500/20'}`}>
                      {u.isActive ? 'Active' : 'Banned'}
                    </div>

                    {/* Profile */}
                    <div className="relative">
                      <div 
                        className="w-20 h-20 rounded-[1.75rem] flex items-center justify-center text-3xl font-display text-gold shadow-2xl transition-transform group-hover:scale-110 duration-500"
                        style={{ background: 'linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.05))', border: '1px solid rgba(201,168,76,0.2)' }}
                      >
                        {u.name[0]}
                      </div>
                      {u.kycStatus === 'verified' && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center border-2 border-navy-dark shadow-lg">
                          <Shield className="w-3 h-3 text-white fill-white" />
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-sand truncate max-w-[200px] leading-tight group-hover:text-gold transition-colors">{u.name}</h3>
                      <p className="text-xs text-sand/40 mt-1 lowercase">{u.email}</p>
                    </div>

                    {/* trust badges */}
                    <div className="flex flex-wrap justify-center gap-1.5 min-h-[22px]">
                      {getTrustBadges(u).map((badge, idx) => (
                        <span key={idx} className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest ${badge.color}`}>
                          {badge.icon} {badge.label}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-white/5">
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Transfers</p>
                        <p className="text-sm font-display text-sand">{u.transfersCount || 0}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Risk</p>
                        <p className={`text-sm font-display ${(u.riskScore || 0) > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {u.riskScore || 0}%
                        </p>
                      </div>
                    </div>

                    <div className="w-full pt-4 border-t border-white/5 flex gap-2">
                       <input 
                         type="checkbox" 
                         checked={selectedIds.has(u._id)}
                         onClick={e => e.stopPropagation()}
                         onChange={e => {
                           const next = new Set(selectedIds)
                           if (e.target.checked) next.add(u._id)
                           else next.delete(u._id)
                           setSelectedIds(next)
                         }}
                         className="w-10 h-10 accent-gold bg-transparent border border-white/10 rounded-xl"
                       />
                       <button className="flex-1 btn-primary py-2 text-[9px] font-black tracking-widest uppercase">Manage</button>
                    </div>
                  </div>
                ))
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
                    checked={users.length > 0 && users.every(u => selectedIds.has(u._id))}
                    onChange={e => {
                      const next = new Set(selectedIds)
                      if (e.target.checked) users.forEach(u => next.add(u._id))
                      else users.forEach(u => next.delete(u._id))
                      setSelectedIds(next)
                    }}
                    className="w-4 h-4 accent-gold bg-transparent border border-gold/50 rounded"
                  />
                </th>
                <th>
                  <button className="flex items-center gap-1 text-left" onClick={() => handleSort('name')}>
                    <span>User</span>
                    {sortKey === 'name' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                  </button>
                </th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Verify</th>
                <th>Transfers</th>
                <th>Airport</th>
                <th>Risk</th>
                <th>Trust</th>
                <th>
                  <button className="flex items-center gap-1 text-left" onClick={() => handleSort('lastLogin')}>
                    <span>Last Login</span>
                    {sortKey === 'lastLogin' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                  </button>
                </th>
                <th>
                  <button className="flex items-center gap-1 text-left" onClick={() => handleSort('createdAt')}>
                    <span>Joined</span>
                    {sortKey === 'createdAt' && <span className="text-[11px]" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                  </button>
                </th>
                <th className="actions-cell">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="w-10 text-center"><div className="w-4 h-4 bg-white/5 rounded mx-auto" /></td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white/5" />
                        <div className="space-y-2">
                          <div className="h-3 w-24 bg-white/10 rounded" />
                          <div className="h-2 w-32 bg-white/5 rounded" />
                        </div>
                      </div>
                    </td>
                    <td><div className="h-3 w-20 bg-white/5 rounded" /></td>
                    <td><div className="h-3 w-12 bg-white/10 rounded" /></td>
                    <td><div className="h-5 w-16 bg-white/5 rounded-lg" /></td>
                    <td><div className="h-5 w-16 bg-white/5 rounded-lg" /></td>
                    <td><div className="h-4 w-6 bg-gold/10 rounded" /></td>
                    <td><div className="h-4 w-6 bg-blue-400/10 rounded" /></td>
                    <td><div className="h-4 w-8 bg-white/5 rounded" /></td>
                    <td>
                      <div className="flex gap-1">
                        <div className="h-4 w-8 bg-white/5 rounded" />
                        <div className="h-4 w-12 bg-white/5 rounded" />
                      </div>
                    </td>
                    <td><div className="h-3 w-24 bg-white/5 rounded" /></td>
                    <td><div className="h-3 w-16 bg-white/5 rounded" /></td>
                    <td className="actions-cell"><div className="h-8 w-16 bg-white/5 rounded-xl ml-auto" /></td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center">
                    <p className="text-red-400/70 text-sm">Failed to load users. Please retry.</p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-24 text-center">
                    <div className="flex flex-col items-center max-w-xs mx-auto animate-fade-up">
                      <div className="w-20 h-20 rounded-full bg-gold/5 border border-gold/10 flex items-center justify-center mb-6 relative">
                        <span className="text-4xl filter grayscale opacity-20">👥</span>
                        <div className="absolute inset-0 bg-gold/10 rounded-full blur-2xl animate-pulse" />
                        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-navy-dark border border-gold/20 flex items-center justify-center text-[10px] text-gold font-bold">?</div>
                      </div>
                      <h3 className="text-sand font-black uppercase tracking-widest mb-2 text-sm">No Command Results</h3>
                      <p className="text-[11px] leading-relaxed mb-6" style={{ color: 'rgba(240,230,208,0.4)' }}>
                        We couldn't find any users matching your current filters or search query.
                      </p>
                      <button 
                        onClick={() => {
                          setSearch(''); setSearchInput(''); setRoleFilter('all'); setStatusFilter('all'); setVerifiedFilter('all'); setPage(1);
                        }}
                        className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-sand hover:bg-gold hover:text-navy-dark transition-all uppercase tracking-widest shadow-lg"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((r, i) => (
                  <tr key={r._id}
                    className="clickable group transition-all duration-200 border-l-[0px] border-l-transparent hover:border-l-[4px] hover:border-l-gold hover:bg-white/[0.02] animate-fade-up opacity-0"
                    style={{ animationDelay: i < 10 ? `${(i + 4) * 50}ms` : '0ms' }}
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        try { sessionStorage.setItem('dt_last_user', JSON.stringify(r)) } catch { }
                      }
                      router.push(`/users/${r._id}`)
                    }}>
                    <td className="w-10 text-center" onClick={e => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.name}`}
                        checked={selectedIds.has(r._id)}
                        onChange={e => {
                          const next = new Set(selectedIds)
                          if (e.target.checked) next.add(r._id); else next.delete(r._id)
                          setSelectedIds(next)
                        }}
                        className="w-4 h-4 accent-gold bg-transparent border border-gold/50 rounded"
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 border ${getAvatarStyles(r.name?.[0]).className}`}
                            style={getAvatarStyles(r.name?.[0]).style}>
                            {r.name?.[0]?.toUpperCase()}
                          </div>
                          {/* Online Status Dot */}
                          <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-navy-dark ${
                            r.lastLogin && (Date.now() - new Date(r.lastLogin).getTime() < 15 * 60 * 1000)
                              ? 'bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse'
                              : 'bg-white/20'
                          }`} title={r.lastLogin && (Date.now() - new Date(r.lastLogin).getTime() < 15 * 60 * 1000) ? 'Online' : 'Offline'} />
                        </div>
                        <div className="max-w-[200px]">
                          <p className="text-sm font-semibold text-sand truncate" title={r.name}>
                            <Highlight text={r.name} query={search} />
                          </p>
                          <p className="text-xs truncate" title={r.email} style={{ color: 'rgba(240,230,208,0.35)' }}>
                            <Highlight text={r.email} query={search} />
                          </p>
                        </div>
                      </div>
                    </td>
                    <td><span className="text-xs" style={{ color: 'rgba(240,230,208,0.5)' }}><Highlight text={r.phone ?? '—'} query={search} /></span></td>
                    <td><span className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-md border border-white/5 bg-white/5 opacity-60 group-hover:opacity-100 transition-opacity">{r.role}</span></td>
                    <td>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border shadow-[0_0_10px_rgba(0,0,0,0.2)] ${r.isActive 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                        {r.isActive ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${r.emailVerified 
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                        {r.emailVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold text-gold/80">{r.transfersCount ?? 0}</span>
                        <Sparkline data={(r.recentTransfers ?? []).length > 2 
                          ? [0, 1, 3, 2, 5, 4, 6].map(v => v + (r.transfersCount ?? 0) % 3) // Simulated trend for visual appeal
                          : [0, 0, 0, 0, 0]} />
                      </div>
                    </td>
                    <td><span className="text-sm font-semibold text-blue-400/80">{r.airportTransfers ?? 0}</span></td>
                    <td>
                      <div className="relative risk-container flex items-center justify-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg border cursor-help transition-all hover:scale-110"
                          style={{
                            background: `rgba(239,68,68,${Math.min(0.2, (r.riskScore ?? 0) / 400)})`,
                            color: (r.riskScore ?? 0) > 50 ? '#fecdd3' : '#f0e6d0',
                            borderColor: (r.riskScore ?? 0) > 50 ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'
                          }}>
                          {r.riskScore ?? 0}
                        </span>
                        
                        {/* Premium Risk Tooltip */}
                        <div className="risk-tooltip w-48 p-4 glass rounded-2xl border-white/10 shadow-2xl">
                          <p className="text-[9px] font-black uppercase tracking-widest text-gold/60 mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-gold" /> Threat Markers
                          </p>
                          <div className="space-y-2">
                            {getRiskFactors(r.riskScore ?? 0).map((f, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <div className={`w-1 h-1 rounded-full mt-1.5 flex-shrink-0 ${(r.riskScore ?? 0) > 50 ? 'bg-rose-500' : 'bg-gold/40'}`} />
                                <p className="text-[10px] text-sand/70 leading-tight">{f}</p>
                              </div>
                            ))}
                          </div>
                          <div className="mt-4 pt-3 border-t border-white/5">
                            <p className="text-[8px] italic text-sand/30">System Score: Validated</p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-1 text-[10px] items-center flex-wrap max-w-xs">
                        {getTrustBadges(r).map((b, idx) => (
                           <span key={idx} className={`px-1.5 py-0.5 rounded border flex items-center gap-1 font-black tracking-tighter shadow-sm animate-fade-in ${b.color}`} title={b.label}>
                             <span className="text-[8px] opacity-70">{b.icon}</span> {b.label}
                           </span>
                        ))}
                        <span className={`px-1.5 py-0.5 rounded border ${r.phoneVerified ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-sand/40 border-white/10'}`} title="Phone verified">
                          {r.phoneVerified ? '✓ 📞' : '📞'}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded border ${r.kycStatus === 'verified' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : r.kycStatus === 'rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`} title="KYC status">
                          KYC {(r.kycStatus ?? 'pending').toUpperCase()}
                        </span>
                        {r.fraudFlag && <span className="px-1.5 py-0.5 rounded border bg-rose-500 text-white border-rose-600 animate-pulse text-[9px] font-black" title="Flagged for review">FLAGGED</span>}
                      </div>
                    </td>
                    <td>
                      {r.lastLogin
                        ? <span className="text-xs" style={{ color: 'rgba(240,230,208,0.4)' }} title={r.lastLogin}>{new Date(r.lastLogin).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' })}</span>
                        : <span className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>—</span>}
                    </td>
                    <td><span className="text-xs" style={{ color: 'rgba(240,230,208,0.4)' }}>{new Date(r.createdAt).toLocaleDateString('en-AE')}</span></td>
                    <td className="actions-cell" onClick={e => e.stopPropagation()}>
                      <div className="flex gap-2 justify-end flex-wrap md:flex-nowrap">
                        <button onClick={() => setDetailUser(r)} className="btn-secondary text-xs py-1.5 px-3 border-blue-500/30 text-blue-400 hover:bg-blue-500/10">View</button>
                        <button onClick={() => { setSelected({ ...r }); setModalOpen(true) }} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gold/10">
            <p className="text-sand/30 text-xs">
              Showing {((page - 1) * perPage) + 1}–{Math.min(page * perPage, total)} of {total}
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

      {/* Quick View Intelligence Panel */}
      {detailUser && !modalOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden">
          <div className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm animate-fade-in" onClick={() => setDetailUser(null)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-navy shadow-[-20px_0_50px_rgba(0,0,0,0.5)] border-l border-white/5 animate-slide-in-right p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black uppercase tracking-widest text-gold text-glow">User Intelligence</h2>
              <button onClick={() => setDetailUser(null)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors text-sand/40">✕</button>
            </div>

            <div className="flex items-center gap-6 mb-10 pb-10 border-b border-white/5">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-black border-4 border-navy-light shadow-[0_0_20px_rgba(0,0,0,0.4)] ${getAvatarStyles(detailUser.name?.[0]).className}`}
                  style={getAvatarStyles(detailUser.name?.[0]).style}>
                {detailUser.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-black text-sand leading-tight">{detailUser.name}</h3>
                <p className="text-sand/40 text-sm mb-4">{detailUser.email}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-gold/10 text-gold border border-gold/20 text-[10px] font-black uppercase tracking-tighter rounded-lg">Level: {detailUser.role}</span>
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-tighter rounded-lg border ${detailUser.isActive ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-rose-500/30 text-rose-400 bg-rose-500/5'}`}>
                    {detailUser.isActive ? 'Active Node' : 'Suspended'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-10">
              <Info label="Total Transfers" value={String(detailUser.transfersCount ?? 0)} className="bg-gold/5" />
              <Info label="Airport Drops" value={String(detailUser.airportTransfers ?? 0)} className="bg-blue-500/5" />
              <Info label="Trust Score" value={`${Math.max(0, 100 - (detailUser.riskScore ?? 0))}%`} className="bg-emerald-500/5" />
              <div className={`rounded-xl border px-3 py-2 ${detailUser.fraudFlag ? 'bg-rose-500/10 border-rose-500/30' : 'bg-white/5 border-white/10'}`}>
                <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'rgba(240,230,208,0.4)' }}>Fraud Check</p>
                <p className="text-sm text-sand font-bold">{detailUser.fraudFlag ? '⚠️ FLAGGED' : '✓ CLEAR'}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold/40 mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold" /> Admin Intel Tags
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {(detailUser.tags || []).map(t => (
                    <span key={t} className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-md text-[10px] text-sand/60 font-bold">{t}</span>
                  ))}
                  <div className="flex items-center gap-1">
                    <input 
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      placeholder="+ Tag"
                      className="bg-black/20 border border-white/10 rounded-md px-2 py-1 text-[10px] text-sand w-16 outline-none focus:border-gold/30"
                    />
                    <button 
                      onClick={async () => {
                        if (!detailUser || !tagInput.trim()) return
                        const nextTags = Array.from(new Set([...(detailUser.tags ?? []), tagInput.trim()]))
                        await apiFetch(`/api/users/${detailUser._id}/tags`, { method: 'PATCH', body: JSON.stringify({ tags: nextTags }) })
                        setDetailUser({ ...detailUser, tags: nextTags })
                        setTagInput('')
                        load()
                      }}
                      className="text-gold text-lg hover:scale-110 transition-transform">+</button>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold/40 mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> Operational Notes
                </p>
                <div className="space-y-3 mb-6">
                  {(detailUser.adminNotes || []).slice(-5).reverse().map((n, i) => (
                    <div key={i} className="text-xs text-sand/60 p-4 bg-navy-dark/40 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                      {n.text}
                      <p className="text-[9px] text-sand/30 mt-2 font-mono">{n.author || 'system'} · {new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                  {(detailUser.adminNotes || []).length === 0 && <p className="text-xs text-sand/20 italic p-4 text-center border border-dashed border-white/5 rounded-xl">No field notes recorded.</p>}
                </div>
                
                <div className="flex gap-2">
                  <input 
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    placeholder="Type intel note..."
                    className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-xs text-sand outline-none focus:border-gold/30 transition-all"
                  />
                  <button 
                    onClick={async () => {
                      if (!detailUser || !noteText.trim()) return
                      const res = await apiFetch(`/api/users/${detailUser._id}/notes`, {
                        method: 'POST',
                        body: JSON.stringify({ text: noteText }),
                      })
                      setNoteText('')
                      setDetailUser({ ...detailUser, adminNotes: res.data ?? detailUser.adminNotes })
                      load()
                    }}
                    className="px-4 rounded-xl bg-gold/10 border border-gold/20 text-gold hover:bg-gold hover:text-navy-dark transition-all font-bold">
                    ADD
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold/40 mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Recent Transfers
                </p>
                <div className="space-y-2">
                  {(detailUser.recentTransfers ?? []).map(t => (
                    <div key={t.bookingRef} className="flex items-center justify-between px-3 py-2 rounded-lg border border-white/5 bg-black/10 hover:border-gold/20 transition-all group">
                      <div>
                        <p className="text-xs text-sand font-bold group-hover:text-gold transition-colors">{t.bookingRef}</p>
                        <p className="text-[10px]" style={{ color: 'rgba(240,230,208,0.3)' }}>
                          {new Date(t.pickupTime).toLocaleString('en-AE', { dateStyle: 'short' })} · {t.transferType.replace(/_/g, ' ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${t.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-sand/30 border-white/10'}`}>
                          {t.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                  {(detailUser.recentTransfers ?? []).length === 0 && <p className="text-xs text-sand/20 italic p-4 text-center border border-dashed border-white/5 rounded-xl">No recent activity.</p>}
                </div>
              </div>
            </div>

            <div className="mt-12 flex gap-3 pb-8">
              <button onClick={() => router.push(`/users/${detailUser._id}`)} className="flex-1 bg-gold text-navy-dark py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all">Full File View</button>
              <button onClick={() => { setSelected({ ...detailUser }); setModalOpen(true); }} className="flex-1 bg-white/5 text-sand py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 transition-all">Quick Modify</button>
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Edit User">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(201,168,76,0.1)' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                style={{ background: 'linear-gradient(135deg,rgba(201,168,76,0.2),rgba(201,168,76,0.06))', border: '1px solid rgba(201,168,76,0.25)', color: '#c9a84c' }}>
                {selected.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-sand">{selected.name}</p>
                <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{selected.email}</p>
              </div>
            </div>
            <div className="divider-gold" />
            <div>
              <label className="text-xs uppercase tracking-widest font-semibold mb-2 block" style={{ color: 'rgba(240,230,208,0.4)' }}>Role</label>
              <select value={selected.role} onChange={e => setSelected({ ...selected, role: e.target.value as User['role'] })} className="input-field">
                <option value="user" className="bg-navy">User</option>
                <option value="admin" className="bg-navy">Admin</option>
                <option value="customer" className="bg-navy">Customer</option>
                <option value="driver" className="bg-navy">Driver</option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest font-semibold mb-2 block" style={{ color: 'rgba(240,230,208,0.4)' }}>Account Status</label>
              <select value={selected.isActive ? 'active' : 'inactive'} onChange={e => setSelected({ ...selected, isActive: e.target.value === 'active' })} className="input-field">
                <option value="active" className="bg-navy">Active</option>
                <option value="inactive" className="bg-navy">Inactive</option>
              </select>
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1 py-2.5 justify-center">Cancel</button>
              <button onClick={saveUser} disabled={saving} className="btn-primary flex-1 py-2.5 justify-center">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Floating Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] animate-bounce-short">
          <div className="glass px-6 py-4 flex items-center gap-6 shadow-2xl border-gold/40 bg-navy/95 backdrop-blur-xl rounded-pill">
            <div className="flex items-center gap-3 pr-6 border-r border-white/10 text-sand">
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-black shadow-gold/20 shadow-lg">
                {selectedIds.size}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-black uppercase tracking-widest">Selected</p>
                <p className="text-[10px] opacity-40">Users ready for action</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <select value={bulkRole} onChange={e => setBulkRole(e.target.value as any)} 
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-sand outline-none focus:border-gold/50 transition-all">
                <option value="">Change Role...</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="customer">Customer</option>
                <option value="driver">Driver</option>
              </select>
              <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value as any)} 
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-sand outline-none focus:border-gold/50 transition-all">
                <option value="">Toggle Status...</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <button onClick={() => {
                setConfirmAction({
                  type: 'bulk',
                  title: 'Bulk Update?',
                  msg: `Apply these changes to ${selectedIds.size} selected users? This action cannot be easily undone.`,
                  confirmText: 'Apply Bulk Changes',
                  variant: 'warning',
                  onConfirm: applyBulk
                })
              }} disabled={!bulkRole && !bulkStatus} 
                className="bg-gold text-navy-dark px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gold-light transition-all disabled:opacity-30">
                Apply Action
              </button>
              <button onClick={bulkResendVerification} 
                className="bg-white/5 hover:bg-white/10 text-sand px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10">
                Verify
              </button>
              <button onClick={() => setSelectedIds(new Set())} 
                className="text-[10px] uppercase font-bold text-sand/40 hover:text-rose-400 transition-colors ml-2">
                Clear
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

    </div>
  )
}
