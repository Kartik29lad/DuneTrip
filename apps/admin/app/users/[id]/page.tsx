'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { StatCard } from '@/components/ui/DataTable'

type UserDetail = {
  _id: string
  name: string
  email: string
  phone?: string
  role: 'user' | 'admin' | 'customer' | 'driver'
  isActive: boolean
  emailVerified?: boolean
  phoneVerified?: boolean
  kycStatus?: 'pending' | 'verified' | 'rejected'
  fraudFlag?: boolean
  createdAt: string
  lastLogin?: string
  tags?: string[]
  adminNotes?: { text: string; author?: string; createdAt: string }[]
  transfersCount?: number
  airportTransfers?: number
  riskScore?: number
  recentTransfers?: { bookingRef: string; status: string; pickupTime: string; transferType: string; price?: number }[]
}

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data, message: (data as any)?.message }
}

function Info({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 ${className}`}>
      <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">{label}</p>
      <p className="text-sm text-sand font-medium truncate" title={value}>{value}</p>
    </div>
  )
}

export default function UserDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [user, setUser] = useState<UserDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [noteText, setNoteText] = useState('')
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const userId = params.id
        const res = await apiFetch(`/api/admin/users/${userId}`)
        if (res.ok) {
          setUser(res.data?.data ?? res.data)
        } else {
          throw new Error(res.message || 'Failed to load user')
        }
      } catch (e: any) {
        setError(e?.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params.id])

  async function save() {
    if (!user) return
    setSaving(true)
    try {
      await apiFetch(`/api/admin/users/${user._id}`, { method: 'PATCH', body: JSON.stringify(user) })
      router.refresh()
    } finally { setSaving(false) }
  }

  if (loading) return <div className="p-8 text-sand/40 animate-pulse">Loading intelligence profile...</div>
  if (!user) return <div className="p-8 text-red-400">User not found or error loading data.</div>

  const stats: StatCard[] = [
    { label: 'Total Rides',   value: user.transfersCount ?? 0, color: 'gold',   icon: '🚐' },
    { label: 'Risk Score',    value: `${user.riskScore ?? 0}/100`, color: (user.riskScore ?? 0) > 50 ? 'red' : 'green', icon: '⚠️' },
    { label: 'KYC Status',    value: user.kycStatus?.toUpperCase() ?? 'PENDING', color: user.kycStatus === 'verified' ? 'green' : 'gold', icon: '🆔' },
    { label: 'Growth Score',  value: 'Normal', color: 'blue', icon: '📈' },
  ]

  const STAT_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
    gold:   { bg: 'rgba(201,168,76,0.1)',  border: 'rgba(201,168,76,0.3)',  text: '#e4c06e', glow: 'rgba(201,168,76,0.12)' },
    green:  { bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.3)',   text: '#86efac', glow: 'rgba(34,197,94,0.08)' },
    blue:   { bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.3)',  text: '#93c5fd', glow: 'rgba(96,165,250,0.08)' },
    red:    { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   text: '#fca5a5', glow: 'rgba(239,68,68,0.08)' },
  }

  return (
    <div className="admin-page animate-fadeUp space-y-8">
      
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
           <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold"
             style={{ background:'linear-gradient(135deg,rgba(201,168,76,0.2),rgba(201,168,76,0.05))', border:'1px solid rgba(201,168,76,0.2)', color:'#c9a84c' }}>
             {user.name?.[0]?.toUpperCase()}
           </div>
           <div>
             <div className="flex items-center gap-3 mb-1">
               <h1 className="font-display text-4xl text-sand leading-none">{user.name}</h1>
               <span className={`badge-${user.role} text-[10px] uppercase tracking-widest`}>{user.role}</span>
             </div>
             <p className="text-sand/50 font-medium">{user.email}</p>
             <div className="flex gap-2 mt-2">
               {user.isActive ? <span className="badge-active">Active Account</span> : <span className="badge-inactive">Suspended</span>}
               {user.emailVerified && <span className="badge-active text-[10px]">Verified Email</span>}
             </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/users')} className="btn-secondary py-2.5 px-5">Back to Directory</button>
          <button onClick={save} disabled={saving} className="btn-primary py-2.5 px-6">
             {saving ? 'Saving...' : 'Update Intelligence'}
          </button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => {
          const c = STAT_COLORS[s.color ?? 'gold']
          return (
            <div key={i} className="rounded-2xl px-5 py-4 flex items-center gap-4 border transition-all hover:bg-white/[0.02]"
              style={{ background: c.bg, borderColor: c.border, boxShadow: `0 0 20px ${c.glow}` }}>
              <span className="text-3xl">{s.icon}</span>
              <div>
                <p className="text-xl font-bold font-display leading-none mb-1" style={{ color: c.text }}>{s.value}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column: Core Data */}
        <div className="xl:col-span-2 space-y-8">
           <div className="admin-panel p-6 space-y-6">
             <div className="flex items-center justify-between mb-2">
               <h2 className="text-lg font-display text-sand">Demographics & Identity</h2>
               <div className="h-px flex-1 bg-white/5 mx-4" />
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div className="space-y-1.5">
                 <label className="text-[11px] uppercase tracking-widest opacity-40">Registration Name</label>
                 <input value={user.name} onChange={e=>setUser({...user, name:e.target.value})} className="input-field" />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[11px] uppercase tracking-widest opacity-40">Email Address</label>
                 <input value={user.email} disabled className="input-field opacity-50 cursor-not-allowed" title="Email cannot be changed" />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[11px] uppercase tracking-widest opacity-40">Phone Number</label>
                 <input value={user.phone ?? ''} onChange={e=>setUser({...user, phone:e.target.value})} className="input-field" />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[11px] uppercase tracking-widest opacity-40">Account Role</label>
                 <select value={user.role} onChange={e=>setUser({...user, role: e.target.value as any})} className="input-field bg-navy">
                   <option value="user">User</option>
                   <option value="customer">Customer</option>
                   <option value="driver">Driver</option>
                   <option value="admin">Administrator</option>
                 </select>
               </div>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <Info label="Joined" value={new Date(user.createdAt).toLocaleDateString()} />
               <Info label="Last Login" value={user.lastLogin ? new Date(user.lastLogin).toLocaleTimeString() : 'Never'} />
               <Info label="Airport rides" value={String(user.airportTransfers ?? 0)} />
               <Info label="Tenure" value="12 months" />
             </div>
           </div>

           <div className="admin-panel p-6 space-y-6">
             <div className="flex items-center justify-between mb-2">
               <h2 className="text-lg font-display text-sand">Recent Transfers</h2>
               <div className="h-px flex-1 bg-white/5 mx-4" />
               <button className="btn-secondary text-xs py-1 px-3">View All</button>
             </div>
             
             <div className="space-y-3">
               {(user.recentTransfers ?? []).map(t => (
                 <div key={t.bookingRef} className="group p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-gold/30 hover:bg-gold/5 transition-all flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg">🚐</div>
                      <div>
                        <p className="font-bold text-sand leading-none mb-1">{t.bookingRef}</p>
                        <p className="text-xs opacity-40">{new Date(t.pickupTime).toLocaleString()} · {t.transferType}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className={`badge-${t.status} mb-1 block`}>{t.status}</span>
                      <p className="text-sm font-bold text-gold">AED {t.price?.toFixed(0)}</p>
                   </div>
                 </div>
               ))}
               {(user.recentTransfers ?? []).length === 0 && (
                 <div className="py-8 text-center opacity-30 italic text-sm">No recent bookings recorded.</div>
               )}
             </div>
           </div>
        </div>

        {/* Right Column: Internal Tools & Risk */}
        <div className="space-y-8">
           <div className="admin-panel p-6 space-y-6" style={{ borderColor:'rgba(239,68,68,0.2)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-red-400">🛡️</span>
                <h2 className="text-lg font-display text-sand">Risk & Trust Assessment</h2>
              </div>
              
              <div className="space-y-4">
                 <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10">
                    <p className="text-[11px] uppercase tracking-widest text-red-400 mb-2">Fraud Probability</p>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                       <div className="h-full bg-red-400" style={{ width: `${user.riskScore ?? 0}%` }} />
                    </div>
                    <p className="text-right text-[10px] mt-1 text-red-300/60 font-mono">{user.riskScore ?? 0}/100 Score</p>
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-3 rounded-xl border border-white/5 bg-white/2">
                       <input type="checkbox" checked={user.fraudFlag} onChange={e=>setUser({...user, fraudFlag:e.target.checked})} className="accent-red-500" />
                       <span className="text-xs text-sand/60">Fraud Flag</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-xl border border-white/5 bg-white/2">
                       <input type="checkbox" checked={user.isActive} onChange={e=>setUser({...user, isActive:e.target.checked})} className="accent-gold" />
                       <span className="text-xs text-sand/60">Active Status</span>
                    </div>
                 </div>
              </div>
           </div>

           <div className="admin-panel p-6 space-y-4">
              <h2 className="text-lg font-display text-sand">Administrative Notes</h2>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                 {(user.adminNotes ?? []).slice().reverse().map((note, i) => (
                   <div key={i} className="p-3 rounded-xl border border-white/5 bg-white/[0.03]">
                      <p className="text-xs text-sand leading-relaxed">{note.text}</p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                        <span className="text-[9px] text-gold font-bold uppercase tracking-widest">{note.author ?? 'System'}</span>
                        <span className="text-[9px] opacity-30 underline decoration-white/10 decoration-dotted underline-offset-2">{new Date(note.createdAt).toLocaleDateString()}</span>
                      </div>
                   </div>
                 ))}
                 {(user.adminNotes ?? []).length === 0 && (
                   <div className="text-center py-6 opacity-20 text-xs italic">No internal logs available.</div>
                 )}
              </div>
              
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder="Secure note entry..."
                className="input-field h-24 resize-none text-sm p-3 border-gold/10 focus:border-gold/40"
              />
              <button
                onClick={async () => {
                  if (!noteText.trim()) return
                  await apiFetch(`/api/admin/users/${user._id}/notes`, { method: 'POST', body: JSON.stringify({ text: noteText }) })
                  setNoteText('')
                  router.refresh()
                }}
                className="btn-secondary w-full py-2 text-xs uppercase tracking-[0.2em] font-black"
              >
                + Append Note
              </button>
           </div>
        </div>

      </div>

    </div>
  )
}
