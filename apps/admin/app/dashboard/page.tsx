'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import OperationsRadar from '@/components/dashboard/OperationsRadar'
import SmartDispatchHUD from '@/components/dashboard/SmartDispatchHUD'

const WEB = process.env.NEXT_PUBLIC_WEB_URL ?? ''

interface Stats {
  transfers: { 
    total: number; 
    today: number; 
    pending: number; 
    revenue: number; 
    spark: number[];
    split: { Airport: number; City: number }
  }
  users: { total: number; new: number; spark: number[] }
  drivers: { total: number; available: number; vehicleAssigned: number; onJob: number; noVehicle: number }
  hotels: { total: number }
  attractions: { total: number }
  fleet: { ready: number; service_due: number; in_service: number }
  locations: { name: string; count: number }[]
}

type RangeKey = 'today' | 'week'
type ScopeKey = 'all' | 'airport' | 'city'

interface Health {
  api: boolean
  db: boolean
  auth: boolean
}

interface RecentTransfer {
  _id: string
  bookingRef: string
  status: string
  pickupTime: string
  userId?: { name: string }
}

function StatusPill({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border"
      style={{
        background: ok ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.08)',
        borderColor: ok ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.35)',
        color: ok ? '#a7f3d0' : '#fecaca',
      }}>
      <span className={`w-2 h-2 rounded-full ${ok ? 'bg-emerald-300' : 'bg-red-400'}`} />
      {label}
    </span>
  )
}

// -- Stat Card --
function StatCard({ label, value, sub, icon, trend, compare, positive = true, accent = 'gold', spark }: {
  label: string
  value: string | number
  sub?: string
  icon: string
  trend?: 'up' | 'down' | 'neutral'
  compare?: string
  positive?: boolean
  accent?: 'gold' | 'green' | 'amber' | 'blue' | 'purple'
  spark?: number[]
}) {
  const colors = {
    gold: { border: 'rgba(201,168,76,0.25)', bg: 'rgba(201,168,76,0.08)', text: '#c9a84c' },
    green: { border: 'rgba(34,197,94,0.25)', bg: 'rgba(34,197,94,0.08)', text: '#86efac' },
    amber: { border: 'rgba(251,191,36,0.45)', bg: 'rgba(251,191,36,0.20)', text: '#facc15' },
    blue: { border: 'rgba(59,130,246,0.25)', bg: 'rgba(59,130,246,0.08)', text: '#93c5fd' },
    purple: { border: 'rgba(168,85,247,0.25)', bg: 'rgba(168,85,247,0.08)', text: '#d8b4fe' },
  }
  const c = colors[accent]

  return (
    <div className="rounded-xl2 p-5 transition-all duration-300 group backdrop-blur-md h-full"
      style={{ background: 'rgba(255,255,255,0.025)', border: `1px solid ${c.border}`, boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.05)' }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-transform group-hover:scale-110"
          style={{ background: c.bg, border: `1px solid ${c.border}` }}>
          {icon}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {compare && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${positive ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' : 'bg-red-400/10 text-red-400 border-red-400/20'}`}>
              {positive ? '↑' : '↓'} {compare}
            </span>
          )}
          {sub && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider uppercase"
              style={{ background: 'rgba(255,255,255,0.03)', color: 'rgba(240,230,208,0.4)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {sub}
            </span>
          )}
        </div>
      </div>
      <div>
        <p className="text-3xl font-display text-sand mb-1 tracking-tight leading-none">{value}</p>
        <div className="flex items-center justify-between">
          <p className="text-[10px] uppercase font-bold tracking-[0.15em]" style={{ color: 'rgba(240,230,208,0.3)' }}>{label}</p>
        </div>
      </div>
      {spark && spark.length > 1 && (
        <svg className="w-full h-10 mt-4 overflow-visible" viewBox="0 0 100 32" preserveAspectRatio="none">
          {(() => {
            const min = Math.min(...spark)
            const max = Math.max(...spark)
            const range = max - min || 1
            const norm = (v: number) => 30 - ((v - min) / range) * 28
            const step = 100 / (spark.length - 1)
            const points = spark.map((v, i) => `${i * step},${norm(v)}`).join(' ')
            return (
              <>
                <polyline
                  points={points}
                  fill="none"
                  stroke={c.text}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-40"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke={c.text}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: `drop-shadow(0 0 4px ${c.text})` }}
                />
              </>
            )
          })()}
        </svg>
      )}
    </div>
  )
}

// -- Quick Link --
// -- Trend Chart --
function TrendChart({ data, days, onDaysChange }: { data: number[]; days: 7 | 30; onDaysChange: (d: 7 | 30) => void }) {
  const height = 180
  const width = 800
  const padding = { top: 20, right: 30, bottom: 30, left: 40 }

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const points = data.map((v, i) => {
    const x = padding.left + (i * (width - padding.left - padding.right) / (data.length - 1))
    const y = padding.top + (height - padding.top - padding.bottom) - ((v - min) / range * (height - padding.top - padding.bottom))
    return { x, y }
  })

  const pathData = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
  const areaData = `${pathData} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`

  return (
    <div className="admin-chart-container">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-display text-sand">Revenue Analytics</h3>
          <p className="text-xs text-sand/40">Daily booking volume & revenue trends</p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg border border-white/5">
          {([7, 30] as (7 | 30)[]).map(d => (
            <button
              key={d}
              onClick={() => onDaysChange(d)}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${days === d ? 'bg-gold/20 text-gold shadow-lg shadow-gold/10' : 'text-sand/40 hover:text-sand/60'}`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[200px] w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="chart-gradient-stop" stopOpacity="0.4" />
              <stop offset="100%" className="chart-gradient-stop" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.5, 1].map(v => (
            <line
              key={v}
              x1={padding.left}
              y1={padding.top + v * (height - padding.top - padding.bottom)}
              x2={width - padding.right}
              y2={padding.top + v * (height - padding.top - padding.bottom)}
              className="chart-grid-line"
              strokeDasharray="4 4"
            />
          ))}

          {/* Area */}
          <path d={areaData} fill="url(#chartGradient)" />

          {/* Line */}
          <path d={pathData} fill="none" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Dots */}
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3" className="chart-active-marker" opacity={i % (days === 30 ? 4 : 1) === 0 ? 1 : 0} />
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-sand/30 font-bold">Avg. Daily</span>
            <span className="text-sm font-bold text-sand">AED {(data.reduce((a, b) => a + b, 0) / data.length).toFixed(0)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-sand/30 font-bold">Peak</span>
            <span className="text-sm font-bold text-emerald-400">AED {max}</span>
          </div>
        </div>
        <div className="text-[10px] text-sand/20 font-medium">Historical performance bench: 1.2x vs prev</div>
      </div>
    </div>
  )
}

// -- Quick Link --
function QuickLink({ href, icon, label, desc, badge }: {
  href: string
  icon: string
  label: string
  desc: string
  badge?: string | null
}) {
  return (
    <Link href={href}
      className="group flex items-center gap-4 p-4 rounded-xl transition-all duration-300 admin-action-glow"
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(201,168,76,0.08)' }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 transition-all group-hover:scale-110"
        style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-sand group-hover:text-gold transition-colors">{label}</p>
          {badge && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(251,191,36,0.15)', color: '#fde68a', border: '1px solid rgba(251,191,36,0.3)' }}>
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs truncate transition-colors group-hover:text-sand/60" style={{ color: 'rgba(240,230,208,0.35)' }}>{desc}</p>
      </div>
      <svg className="w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all"
        style={{ color: '#c9a84c' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  )
}

// -- Main --
export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [recent, setRecent] = useState<RecentTransfer[]>([])
  const [recentLoad, setRecentLoad] = useState(true)
  const [recentError, setRecentError] = useState<string | null>(null)
  const [health, setHealth] = useState<Health | null>(null)
  const [healthLoad, setHealthLoad] = useState(true)
  const [range, setRange] = useState<RangeKey>('today')
  const [scope, setScope] = useState<ScopeKey>('all')
  const [chartDays, setChartDays] = useState<7 | 30>(7)

  // Step 13: Radar State
  const [radarData, setRadarData] = useState<any>(null)
  const [radarLoad, setRadarLoad] = useState(true)
  const [activeItem, setActiveItem] = useState<any>(null)

  async function loadRadar() {
    try {
      const res = await fetch('/api/fleet/radar', { credentials: 'include' })
      const json = await res.json()
      setRadarData(json.data)
    } finally {
       setRadarLoad(false)
    }
  }

  useEffect(() => {
     loadRadar()
     const t = setInterval(loadRadar, 30000)
     return () => clearInterval(t)
  }, [])

  // Generate mock 30-day data based on current stats
  const getChartData = () => {
    const base = stats?.transfers.spark ?? [10, 20, 15, 25, 30, 20, 40]
    if (chartDays === 7) return base
    // Expand to 30 days with some noise
    const extended = [...base]
    while (extended.length < 30) {
      const prev = extended[extended.length - 1]
      const noise = (Math.random() - 0.5) * (prev * 0.4)
      extended.push(Math.max(10, Math.round(prev + noise)))
    }
    return extended
  }

  async function loadStats(initial = false, nextScope = scope) {
    initial ? setLoading(true) : setRefreshing(true)
    setError(null)
    try {
      const res = await fetch(`/api/stats?scope=${nextScope}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to load stats')
      const json = await res.json()
      setStats(json.data ?? null)
      setLastUpdated(new Date())
    } catch (e) {
      setError('Could not load dashboard data. Please retry.')
    } finally {
      initial ? setLoading(false) : setRefreshing(false)
    }
  }

  async function loadRecent() {
    setRecentLoad(true)
    setRecentError(null)
    try {
      const res = await fetch(`/api/transfers?page=1&limit=5`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed')
      const json = await res.json()
      setRecent(json.data ?? [])
    } catch {
      setRecentError('Could not load recent activity')
    } finally {
      setRecentLoad(false)
    }
  }

  async function loadHealth() {
    setHealthLoad(true)
    try {
      const res = await fetch(`${WEB}/api/health`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed')
      const json = await res.json()
      setHealth({
        api: json?.api === 'ok',
        db: json?.db === 'ok',
        auth: json?.auth === 'ok',
      })
    } catch {
      setHealth(null)
    } finally {
      setHealthLoad(false)
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return }
    if (status === 'authenticated') {
      loadStats(true, scope)
      loadRecent()
      loadHealth()
    }
  }, [status, router])

  if (status === 'loading') return null

  const firstName = session?.user?.name?.split(' ')[0] ?? 'Admin'
  const now = new Date()

  const rangeLabel = range === 'today' ? "Today's" : 'This Week'

  return (
    <div className="admin-page animate-fadeUp space-y-8">
      {/* -- Operational Radar Section (Step 13) -- */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="admin-hero-card !mb-0 h-full flex flex-col justify-center min-h-[460px] overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 px-4">
             <div className="max-w-md">
                <div className="flex items-center gap-3 mb-4">
                   <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Operations Radar</span>
                   </div>
                   <span className="text-sand/20 text-[10px] font-mono">SCANNING... TRUE</span>
                </div>
                <h2 className="font-display text-4xl text-sand leading-tight mb-4">
                   Live Fleet <span className="text-gold-gradient">Command Pulse</span>
                </h2>
                <p className="text-sm text-sand/40 leading-relaxed mb-6">
                   Real-time tactical visualization of active drivers and upcoming bookings across the service area.
                </p>
                <div className="flex items-center gap-6 border-t border-white/5 pt-6">
                   <div>
                      <p className="text-[10px] font-bold text-sand/30 uppercase tracking-widest mb-1">Online Drivers</p>
                      <p className="text-2xl font-display text-emerald-400">{radarData?.drivers.length ?? 0}</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-bold text-sand/30 uppercase tracking-widest mb-1">Open Signals</p>
                      <p className="text-2xl font-display text-rose-400">{radarData?.bookings.length ?? 0}</p>
                   </div>
                </div>
             </div>

             <div className="relative">
                <OperationsRadar data={radarData} onSelect={setActiveItem} />
             </div>
          </div>
        </div>

        <div className="space-y-4">
           <SmartDispatchHUD 
             item={activeItem} 
             onDispatch={(id) => router.push(`/transfers?bookingId=${id}`)} 
           />
           
           {/* Radar Health Panel */}
           <div className="glass p-4 rounded-2xl border-white/5 bg-white/[0.01]">
              <div className="flex justify-between items-end">
                <div>
                   <p className="text-[9px] font-bold text-sand/30 uppercase tracking-widest mb-1">Signal Strength</p>
                   <div className="flex gap-0.5">
                      {[1,1,1,1,1,0].map((v, i) => <div key={i} className={`w-1.5 h-3 rounded-sm ${v ? 'bg-gold/40' : 'bg-white/5'}`} />)}
                   </div>
                </div>
                <p className="text-[9px] font-mono text-sand/20 italic">UTC: {new Date().toISOString().substring(11,19)}</p>
              </div>
           </div>
        </div>
      </div>

      {/* -- Hero Header -- */}
      <div className="admin-hero-card">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">
                {now.getHours() < 12 ? '☀️' : now.getHours() < 17 ? '🌤️' : '🌙'}
              </span>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: 'rgba(201,168,76,0.8)' }}>
                System Command Center
              </p>
            </div>
            <h1 className="font-display text-4xl lg:text-5xl text-sand leading-tight">
              Good {now.getHours() < 12 ? 'Morning' : now.getHours() < 17 ? 'Afternoon' : 'Evening'},
              <span className="text-gold-gradient block sm:inline"> {firstName}</span>
            </h1>
            <p className="mt-3 text-sm font-medium flex items-center gap-2" style={{ color: 'rgba(240,230,208,0.5)' }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              {now.toLocaleDateString('en-AE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            {/* System Health Status */}
            <div className="admin-health-bar inline-flex shadow-xl shadow-black/20">
              <div className="flex items-center gap-3 px-1 border-r border-white/10 mr-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/90">Live</span>
              </div>
              {healthLoad ? (
                <div className="skeleton h-4 w-32 rounded" />
              ) : health ? (
                <div className="flex items-center gap-4 px-2">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${health.api ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span className="text-[10px] font-bold text-sand/60">API</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${health.db ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span className="text-[10px] font-bold text-sand/60">DB</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${health.auth ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span className="text-[10px] font-bold text-sand/60">AUTH</span>
                  </div>
                </div>
              ) : (
                <span className="text-[10px] text-red-300 font-bold px-2">Service Mesh Offline</span>
              )}
            </div>

            {/* Refresh / Update Status */}
            <div className="flex items-center gap-3 glass-card px-4 py-2 rounded-xl border border-white/5">
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-bold text-sand/40 uppercase tracking-tighter">Last Data Sync</span>
                <span className="text-xs font-semibold text-gold">
                  {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                </span>
              </div>
              <button
                onClick={() => loadStats(false)}
                disabled={loading || refreshing}
                className="p-2 rounded-lg bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20 transition-all disabled:opacity-50"
              >
                <svg className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M5 19a9 9 0 0113-13" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-red-400/40 bg-red-500/10 text-red-100">
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{error}</span>
          <button
            onClick={() => loadStats(false)}
            className="ml-auto text-xs px-3 py-1 rounded-lg border border-red-300/40 hover:border-red-200/70"
          >
            Retry
          </button>
        </div>
      )}

      {/* -- Transfer Stats -- */}
      <div>
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(240,230,208,0.25)' }}>
            Transfers & Revenue
          </p>
          <div className="h-px flex-1 min-w-[120px]" style={{ background: 'rgba(201,168,76,0.08)' }} />
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setRange('today')}
              className={`px-3 py-1.5 rounded-full border ${range === 'today' ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-sand/60'}`}
            >
              Today
            </button>
            <button
              onClick={() => setRange('week')}
              className={`px-3 py-1.5 rounded-full border ${range === 'week' ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-sand/60'}`}
            >
              This Week
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {(['all', 'airport', 'city'] as ScopeKey[]).map(s => (
              <button
                key={s}
                onClick={() => { setScope(s); loadStats(false, s) }}
                className={`px-3 py-1.5 rounded-full border capitalize ${scope === s ? 'border-gold text-gold bg-gold/10' : 'border-white/10 text-sand/60'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-32 rounded-xl2" />)}
          </div>
        ) : (
          <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Transfers" value={stats?.transfers.total ?? 0} icon="🚗" accent="blue" compare="14.2%" spark={stats?.transfers.spark} />
          <StatCard label={`${rangeLabel} Bookings`} value={stats?.transfers.today ?? 0} icon="🗓️" accent="green" sub={range === 'today' ? 'Today' : 'This week'} compare="8.4%" positive={false} spark={stats?.transfers.spark} />
          <StatCard label="Pending Assignment" value={stats?.transfers.pending ?? 0} icon="⏳" accent="amber" sub={stats?.transfers.pending ? 'Action needed' : undefined} compare={stats?.transfers.pending ? 'Critical' : 'Stable'} spark={[]} />
          <StatCard label="Total Revenue" value={`AED ${((stats?.transfers.revenue ?? 0) / 1000).toFixed(1)}K`} icon="💰" accent="gold" compare="22.1%" spark={stats?.transfers.spark} />
        </div>

            {/* Main Trend Chart (Phase 3 Step 12) */}
            <TrendChart data={getChartData()} days={chartDays} onDaysChange={setChartDays} />

            {/* Needs Attention */}
            {(stats?.transfers.pending ?? 0) > 0 && (
              <div className="rounded-xl2 border border-amber-300/25 bg-amber-500/5 px-4 py-3 flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-amber-200" style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.35)' }}>
                  ⏳
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-amber-100 font-semibold truncate">Pending transfers need assignment</p>
                  <p className="text-xs text-amber-100/70">Assign drivers to {stats?.transfers.pending} booking{stats?.transfers.pending === 1 ? '' : 's'} waiting.</p>
                </div>
                <Link href="/transfers" className="text-xs font-semibold text-amber-100 underline underline-offset-4">Review</Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* -- Platform Stats -- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fleet Pulse */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-6 h-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-display text-sand">Fleet Pulse</h3>
              <p className="text-xs text-sand/40 font-medium uppercase tracking-wider">Asset Health Distribution</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-xl">🚐</div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-sand/30">
              <span>Status Matrix</span>
              <span className="text-gold">{(stats?.fleet.ready ?? 0) + (stats?.fleet.service_due ?? 0) + (stats?.fleet.in_service ?? 0)} Vehicles</span>
            </div>
            
            <div className="space-y-3">
              {[
                { label: 'Ready for Trips', count: stats?.fleet.ready ?? 0, color: 'emerald', bg: 'bg-emerald-500/20' },
                { label: 'Service Due', count: stats?.fleet.service_due ?? 0, color: 'amber', bg: 'bg-amber-500/20' },
                { label: 'In Maintenance', count: stats?.fleet.in_service ?? 0, color: 'blue', bg: 'bg-blue-500/20' }
              ].map(item => {
                const total = (stats?.fleet.ready ?? 0) + (stats?.fleet.service_due ?? 0) + (stats?.fleet.in_service ?? 0)
                const percent = total > 0 ? (item.count / total) * 100 : 0
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold text-${item.color}-400`}>{item.label}</span>
                      <span className="text-xs font-mono text-sand/60">{item.count}</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${item.bg} transition-all duration-1000`} 
                        style={{ width: `${percent}%`, borderRight: `2px solid var(--tw-bg-opacity)` }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Top Locations */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-6 h-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-display text-sand">Popular Routes</h3>
              <p className="text-xs text-sand/40 font-medium uppercase tracking-wider">Top 5 Destinations</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-xl">📍</div>
          </div>

          <div className="space-y-3">
            {stats?.locations.map((loc, i) => (
              <div key={loc.name} className="flex items-center gap-4 p-2.5 rounded-lg bg-white/3 border border-white/5 group hover:bg-gold/5 transition-all">
                <div className="w-7 h-7 rounded-md bg-gold/10 flex items-center justify-center text-[10px] font-bold text-gold">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-sand truncate">{loc.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-gold">{loc.count}</p>
                  <p className="text-[10px] text-sand/30 font-bold uppercase tracking-tighter">Trips</p>
                </div>
              </div>
            ))}
            {(!stats?.locations || stats.locations.length === 0) && (
              <div className="py-10 text-center text-sand/30 text-xs">No trip data available yet</div>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Registered Users" value={stats?.users.total ?? 0} icon="👥" accent="purple" compare="12 new today" sub={stats?.users.new ? `+${stats.users.new} new` : undefined} />
          <StatCard label="Ready Drivers" value={stats?.drivers.available ?? 0} icon="🧑‍✈️" accent="green" compare={`${stats?.drivers.onJob ?? 0} on job`} />
          <StatCard label="On Job" value={stats?.drivers.onJob ?? 0} icon="🚕" accent="blue" compare={`${stats?.drivers.vehicleAssigned ?? 0} with vehicle`} />
          <StatCard label="Hotels Listed" value={stats?.hotels.total ?? 0} icon="🏨" accent="blue" compare="+2 Added" />
          <StatCard label="Attractions" value={stats?.attractions.total ?? 0} icon="🏛️" accent="gold" compare="Verified" />
        </div>
      </div>

      {/* -- Bottom: Quick Actions + Recent Activity -- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Quick Actions */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <div className="flex items-center gap-3 mb-4">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(240,230,208,0.25)' }}>
              Quick Actions
            </p>
            <div className="h-px flex-1" style={{ background: 'rgba(201,168,76,0.08)' }} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <QuickLink href="/transfers" icon="🚗" label="Manage Transfers" desc="Assign drivers and update booking statuses" badge={stats?.transfers.pending ? `${stats.transfers.pending} pending` : null} />
            <QuickLink href="/pricing" icon="🏷️" label="Pricing Rules" desc="Manage ride types and pricing formulas" />
            <QuickLink href="/drivers" icon="🧑‍✈️" label="Manage Drivers" desc="Verify drivers and manage availability" />
            <QuickLink href="/hotels" icon="🏨" label="Manage Hotels" desc="Add, edit, and feature luxury hotel listings" />
            <QuickLink href="/users" icon="👥" label="User Management" desc="View and manage all registered users" />
            <QuickLink href="/site-settings" icon="⚙️" label="Site Settings" desc="Global configuration and brand settings" />
          </div>
        </div>

        {/* Summary + Recent */}
        <div className="space-y-6 order-1 lg:order-2">
          {/* Summary Panel */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(240,230,208,0.25)' }}>
                Summary
              </p>
              <div className="h-px flex-1" style={{ background: 'rgba(201,168,76,0.08)' }} />
            </div>
            <div className="rounded-xl2 overflow-hidden" style={{ border: '1px solid rgba(201,168,76,0.12)' }}>
              {/* Header */}
              <div className="px-5 py-4" style={{ background: 'rgba(201,168,76,0.06)', borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
                <p className="font-display text-lg text-sand">Quick Summary</p>
                <p className="text-[10px] uppercase font-bold tracking-[0.1em]" style={{ color: 'rgba(240,230,208,0.4)' }}>DuneTrip Admin Console</p>
              </div>
              {/* Rows */}
              {loading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-8 rounded-lg" />)}
                </div>
              ) : (
                <div>
                  {[
                    { label: 'Total Volume', value: stats?.transfers.total ?? 0, color: '#93c5fd' },
                    { label: "Today's Work", value: stats?.transfers.today ?? 0, color: '#86efac' },
                    { label: 'Critical Ops', value: stats?.transfers.pending ?? 0, color: '#facc15' },
                    { label: 'Growth Users', value: stats?.users.total ?? 0, color: '#d8b4fe' },
                    { label: 'Gross Revenue', value: `AED ${((stats?.transfers.revenue ?? 0) / 1000).toFixed(1)}K`, color: '#c9a84c' },
                  ].map((row, index) => (
                    <div key={row.label} className="flex items-center justify-between px-5 py-3"
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        borderTop: index === 0 ? 'none' : '1px solid rgba(255,255,255,0.04)',
                      }}>
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'rgba(240,230,208,0.35)' }}>{row.label}</span>
                      <span className="text-sm font-bold" style={{ color: row.color }}>{row.value}</span>
                    </div>
                  ))}

                  {/* Booking Distribution Chart (Step 15) */}
                  <div className="px-5 py-5 border-t border-white/5 bg-gold/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-sand/40">Booking Distribution</span>
                      <span className="text-[10px] font-bold text-gold">Airport Focus</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-sand/60">Airport</span>
                      <span className="text-sand/60">City</span>
                    </div>
                    <div className="admin-distribution-bar flex">
                      <div className="h-full bg-gold shadow-[0_0_8px_rgba(201,168,76,0.4)]" 
                        style={{ width: `${(stats?.transfers.split.Airport ?? 0) / ((stats?.transfers.split.Airport ?? 1) + (stats?.transfers.split.City ?? 0)) * 100}%` }} 
                      />
                      <div className="h-full bg-white/20" 
                        style={{ width: `${(stats?.transfers.split.City ?? 0) / ((stats?.transfers.split.Airport ?? 0) + (stats?.transfers.split.City ?? 1)) * 100}%` }} 
                      />
                    </div>
                    <p className="text-[10px] text-sand/30 mt-3 italic text-center">
                      {Math.round((stats?.transfers.split.Airport ?? 0) / ((stats?.transfers.split.Airport ?? 1) + (stats?.transfers.split.City ?? 0)) * 100)}% of revenue from Airport Transfers
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(240,230,208,0.25)' }}>
                Activity Timeline
              </p>
              <div className="h-px flex-1" style={{ background: 'rgba(201,168,76,0.08)' }} />
            </div>
            <div className="rounded-xl2 border border-gold/12 bg-white/3 backdrop-blur-sm p-4 px-6 overflow-hidden">
              {recentLoad ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-12 rounded-lg" />)}
                </div>
              ) : recentError ? (
                <div className="py-4 text-sm text-red-200">{recentError}</div>
              ) : recent.length === 0 ? (
                <div className="py-4 text-sm text-sand/50">No recent activity detected.</div>
              ) : (
                <div className="admin-timeline">
                  {recent.map((t, index) => {
                    const isUrgent = t.status === 'pending' || t.status === 'awaiting_payment'
                    return (
                      <div key={t._id} className="admin-timeline-item">
                        <div className={`admin-timeline-dot ${isUrgent ? 'is-pulse' : ''}`}
                          style={{ background: isUrgent ? '#fbbf24' : index === 0 ? '#c9a84c' : 'rgba(240,230,208,0.2)' }}
                        />
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: isUrgent ? '#fbbf24' : 'rgba(240,230,208,0.45)' }}>
                              {t.status.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[10px] font-medium text-sand/20">
                              {new Date(t.pickupTime).toLocaleString('en-AE', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-sand">Booking #{t.bookingRef}</p>
                          <p className="text-xs text-sand/40 truncate">
                            {t.userId?.name ? `${t.userId.name} · ` : ''}
                            {new Date(t.pickupTime).toLocaleDateString('en-AE', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}




