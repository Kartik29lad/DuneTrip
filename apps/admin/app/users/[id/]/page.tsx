'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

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
  const [impersonating, setImpersonating] = useState(false)
  const [resetting, setResetting] = useState(false)

  useEffect(() => {
    // Optimistically hydrate from cached row data to avoid blank screens
    if (typeof window !== 'undefined') {
      const cached = sessionStorage.getItem('dt_last_user')
      if (cached) {
        try { setUser(JSON.parse(cached)) } catch { /* ignore */ }
      }
    }

    async function load() {
      setLoading(true)
      try {
        const userId = Array.isArray(params.id) ? params.id[0] : params.id
        if (!userId) throw new Error('Invalid user id')
        const res = await apiFetch(`/api/admin/users/${userId}`)
        if (res.ok) {
          setUser(res.data?.data ?? res.data)
          setError(null)
        } else {
          throw new Error(res.message || `Request failed (${res.status})`)
        }
      } catch (e: any) {
        // Fallback to cached session data if available
        if (typeof window !== 'undefined') {
          const cached = sessionStorage.getItem('dt_last_user')
          if (cached) {
            try { setUser(JSON.parse(cached)); setError(null); return } catch {}
          }
        }
        setError(e?.message ?? 'Failed to load user')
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
      const res = await apiFetch(`/api/admin/users/${user._id}`, { method: 'PATCH', body: JSON.stringify({
        role: user.role,
        isActive: user.isActive,
        name: user.name,
        phone: user.phone,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        kycStatus: user.kycStatus,
        fraudFlag: user.fraudFlag,
      }) })
      if (!res.ok) {
        setError(res.message || `Save failed (${res.status})`)
        return
      }
      // refresh from server to be certain
      const fresh = await apiFetch(`/api/admin/users/${user._id}`)
      if (fresh.ok) {
        setUser(fresh.data?.data ?? fresh.data ?? user)
        setError(null)
      }
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive() {
    if (!user) return
    setToggling(true)
    try {
      const res = await apiFetch(`/api/admin/users/${user._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !user.isActive })
      })
      if (res.ok) {
        setUser({ ...user, isActive: !user.isActive })
      } else {
        setError(res.message || 'Failed to toggle status')
      }
    } finally {
      setToggling(false)
    }
  }

  async function resetPassword() {
    if (!user) return
    setResetting(true)
    try {
      const res = await apiFetch(`/api/admin/users/${user._id}/reset-password`, { method: 'POST' })
      if (!res.ok) setError(res.message || 'Reset failed')
    } finally {
      setResetting(false)
    }
  }

  async function impersonate() {
    if (!user) return
    setImpersonating(true)
    try {
      const res = await apiFetch(`/api/admin/users/${user._id}/impersonate`, { method: 'POST' })
      if (!res.ok) setError(res.message || 'Impersonation failed')
    } finally {
      setImpersonating(false)
    }
  }

  if (loading) return <div className="p-6 text-sand/60">Loading user…</div>
  if (error && !user) return <div className="p-6 text-red-300">{error ?? 'User not found'}</div>
  if (!user) return null

  return (
    <div className="admin-page space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'rgba(201,168,76,0.7)' }}>User</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">{user.name}</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{user.email}</p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          <button onClick={() => router.push('/users')} className="btn-secondary py-2 px-4 text-sm">Back to list</button>
          <button onClick={toggleActive} disabled={toggling} className="btn-secondary py-2 px-4 text-sm">
            {toggling ? 'Updating…' : user.isActive ? 'Disable' : 'Enable'}
          </button>
          <button onClick={resetPassword} disabled={resetting} className="btn-secondary py-2 px-4 text-sm">
            {resetting ? 'Resetting…' : 'Reset PW'}
          </button>
          <button onClick={impersonate} disabled={impersonating} className="btn-secondary py-2 px-4 text-sm">
            {impersonating ? 'Starting…' : 'Impersonate'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-dark p-4 rounded-xl border border-gold/15 space-y-3">
          <label className="text-xs text-sand/60">Name</label>
          <input value={user.name} onChange={e => setUser({ ...user, name: e.target.value })} className="input-field" />

          <label className="text-xs text-sand/60">Phone</label>
          <input value={user.phone ?? ''} onChange={e => setUser({ ...user, phone: e.target.value })} className="input-field" />

          <label className="text-xs text-sand/60">Role</label>
          <select value={user.role} onChange={e => setUser({ ...user, role: e.target.value as UserDetail['role'] })} className="input-field">
            <option value="user" className="bg-navy">User</option>
            <option value="admin" className="bg-navy">Admin</option>
            <option value="customer" className="bg-navy">Customer</option>
            <option value="driver" className="bg-navy">Driver</option>
          </select>

          <label className="text-xs text-sand/60">Status</label>
          <select value={user.isActive ? 'active' : 'inactive'} onChange={e => setUser({ ...user, isActive: e.target.value === 'active' })} className="input-field">
            <option value="active" className="bg-navy">Active</option>
            <option value="inactive" className="bg-navy">Inactive</option>
          </select>

          <label className="text-xs text-sand/60">Email verified</label>
          <select value={user.emailVerified ? 'yes' : 'no'} onChange={e => setUser({ ...user, emailVerified: e.target.value === 'yes' })} className="input-field">
            <option value="yes" className="bg-navy">Yes</option>
            <option value="no" className="bg-navy">No</option>
          </select>

          <label className="text-xs text-sand/60">Phone verified</label>
          <select value={user.phoneVerified ? 'yes' : 'no'} onChange={e => setUser({ ...user, phoneVerified: e.target.value === 'yes' })} className="input-field">
            <option value="yes" className="bg-navy">Yes</option>
            <option value="no" className="bg-navy">No</option>
          </select>

          <label className="text-xs text-sand/60">KYC status</label>
          <select value={user.kycStatus ?? 'pending'} onChange={e => setUser({ ...user, kycStatus: e.target.value as UserDetail['kycStatus'] })} className="input-field">
            <option value="pending" className="bg-navy">Pending</option>
            <option value="verified" className="bg-navy">Verified</option>
            <option value="rejected" className="bg-navy">Rejected</option>
          </select>

          <label className="text-xs text-sand/60">Fraud flag</label>
          <select value={user.fraudFlag ? 'yes' : 'no'} onChange={e => setUser({ ...user, fraudFlag: e.target.value === 'yes' })} className="input-field">
            <option value="no" className="bg-navy">No</option>
            <option value="yes" className="bg-navy">Yes</option>
          </select>

          <button onClick={save} disabled={saving} className="btn-primary w-full justify-center py-2.5">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>

        <div className="glass-dark p-4 rounded-xl border border-gold/15 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Email" value={user.email} />
            <Info label="Email verified" value={user.emailVerified ? 'Yes' : 'No'} />
            <Info label="Phone verified" value={user.phoneVerified ? 'Yes' : 'No'} />
            <Info label="KYC" value={user.kycStatus ?? 'pending'} />
            <Info label="Flagged" value={user.fraudFlag ? 'Yes' : 'No'} />
            <Info label="Role" value={user.role} />
            <Info label="Status" value={user.isActive ? 'Active' : 'Inactive'} />
            <Info label="Transfers" value={String(user.transfersCount ?? 0)} />
            <Info label="Airport rides" value={String(user.airportTransfers ?? 0)} />
            <Info label="Risk score" value={String(user.riskScore ?? 0)} />
            <Info label="Joined" value={new Date(user.createdAt).toLocaleDateString('en-AE')} />
            <Info label="Last login" value={user.lastLogin ? new Date(user.lastLogin).toLocaleString('en-AE',{dateStyle:'short',timeStyle:'short'}) : '—'} />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] mb-2" style={{ color:'rgba(201,168,76,0.7)' }}>Tags</p>
            <div className="flex flex-wrap gap-2">
              {(user.tags ?? []).length === 0 && <span className="text-xs text-sand/50">No tags</span>}
              {(user.tags ?? []).map(tag => (
                <span key={tag} className="text-[11px] px-2 py-1 rounded-full bg-white/5 border border-gold/20 text-gold">{tag}</span>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                placeholder="Add tag"
                className="input-field h-9"
              />
              <button
                onClick={async () => {
                  if (!tagInput.trim()) return
                  const nextTags = Array.from(new Set([...(user.tags ?? []), tagInput.trim()]))
                  await apiFetch(`/api/admin/users/${user._id}/tags`, { method:'PATCH', body: JSON.stringify({ tags: nextTags }) })
                  setTagInput('')
                  setUser({ ...user, tags: nextTags })
                }}
                className="btn-secondary px-3 py-2 text-sm"
              >
                + Tag
              </button>
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] mb-2" style={{ color:'rgba(201,168,76,0.7)' }}>Recent Transfers</p>
            <div className="space-y-2">
              {(user.recentTransfers ?? []).map(t => (
                <div key={t.bookingRef} className="flex items-center justify-between px-3 py-2 rounded-lg border border-gold/15">
                  <div>
                    <p className="text-sm text-sand font-semibold">{t.bookingRef}</p>
                    <p className="text-xs" style={{ color:'rgba(240,230,208,0.5)' }}>
                      {new Date(t.pickupTime).toLocaleString('en-AE',{dateStyle:'short',timeStyle:'short'})} · {t.transferType.replace(/_/g,' ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`badge-${t.status} text-[11px]`}>{t.status.replace(/_/g,' ')}</span>
                    <div className="text-xs text-gold font-semibold">
                      {t.price ? `AED ${t.price.toFixed(0)}` : '—'}
                    </div>
                  </div>
                </div>
              ))}
              {(user.recentTransfers ?? []).length === 0 && (
                <p className="text-xs text-sand/50">No recent transfers.</p>
              )}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] mb-2" style={{ color:'rgba(201,168,76,0.7)' }}>Admin Notes</p>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {(user.adminNotes ?? []).slice(-5).reverse().map((n, idx) => (
                <div key={idx} className="p-2 rounded-lg border border-gold/15 bg-white/2">
                  <p className="text-xs text-sand/80">{n.text}</p>
                  <p className="text-[10px]" style={{ color:'rgba(240,230,208,0.4)' }}>
                    {(n.author ?? 'admin')} · {new Date(n.createdAt).toLocaleString('en-AE',{dateStyle:'short',timeStyle:'short'})}
                  </p>
                </div>
              ))}
              {(user.adminNotes ?? []).length === 0 && (
                <p className="text-xs text-sand/50">No notes yet.</p>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder="Add internal note"
                className="input-field flex-1 h-9"
              />
              <button
                onClick={async () => {
                  if (!noteText.trim()) return
                  await apiFetch(`/api/admin/users/${user._id}/notes`, {
                    method: 'POST',
                    body: JSON.stringify({ text: noteText }),
                  })
                  setNoteText('')
                  // reload to reflect new note
                  const refreshed = await apiFetch(`/api/admin/users/${user._id}`)
                  if (refreshed.ok) {
                    setUser(refreshed.data?.data ?? refreshed.data)
                  }
                }}
                className="btn-secondary px-3 py-2 text-sm"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gold/15 px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color:'rgba(240,230,208,0.4)' }}>{label}</p>
      <p className="text-sm text-sand truncate" title={value}>{value}</p>
    </div>
  )
}
