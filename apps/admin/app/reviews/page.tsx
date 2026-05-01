'use client'

import { useState, useEffect, useCallback } from 'react'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'
import { useRouter } from 'next/navigation'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) return { success: false, message: 'API Error' }
  return await res.json()
}

interface Review {
  _id:          string
  userId:       { _id: string; name: string; email: string }
  targetId?:    string
  targetModel:  'Hotel' | 'Attraction' | 'Driver' | 'Site'
  rating:       number
  comment:      string
  isPublished:  boolean
  isVerified:   boolean
  createdAt:    string
}

export default function AdminReviewsPage() {
  const [reviews,      setReviews]      = useState<Review[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState<string | null>(null)
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [total,        setTotal]        = useState(0)
  const [activePreset, setActivePreset] = useState('all')

  const FILTER_PRESETS: FilterPreset[] = [
    { label: 'All',            key: 'all' },
    { label: '🕒 Pending',     key: 'pending' },
    { label: '✅ Published',   key: 'published' },
    { label: '🛡️ Verified',    key: 'verified' },
    { label: '🌍 Site',        key: 'site' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20', ...(search ? { search } : {}) })
      if (activePreset === 'pending')   params.set('isPublished', 'false')
      if (activePreset === 'published') params.set('isPublished', 'true')
      if (activePreset === 'verified')  params.set('isVerified', 'true')
      if (activePreset === 'site')      params.set('targetModel', 'Site')
      
      const res = await apiFetch(`/api/admin/reviews?${params}`)
      setReviews(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load') }
    finally  { setLoading(false) }
  }, [page, search, activePreset])

  useEffect(() => { load() }, [load])

  async function togglePublish(review: Review) {
    const res = await apiFetch(`/api/admin/reviews/${review._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !review.isPublished })
    })
    if (res.success) load()
  }

  async function deleteReview(id: string) {
    if (!confirm('Delete this review?')) return
    const res = await apiFetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
    if (res.success) load()
  }

  const COLUMNS: Column<Review>[] = [
    {
      key: 'user', label: 'User',
      render: r => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'rgba(240,230,208,0.9)' }}>{r.userId?.name || 'Deleted User'}</p>
          <p className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>{r.userId?.email}</p>
        </div>
      ),
    },
    {
      key: 'target', label: 'Target',
      render: r => (
        <span className="text-xs px-2 py-1 rounded bg-navy-light text-sand/60">
          {r.targetModel}
        </span>
      ),
    },
    {
      key: 'rating', label: 'Rating',
      render: r => (
        <span className="text-sm text-gold">
          {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
        </span>
      ),
    },
    {
      key: 'comment', label: 'Comment',
      render: r => (
        <p className="text-sm text-sand/70 max-w-xs truncate italic">"{r.comment}"</p>
      ),
    },
    {
      key: 'status', label: 'Verif.',
      render: r => (
        <span className={r.isVerified ? 'text-green-400 text-xs font-bold' : 'text-sand/30 text-xs'}>
          {r.isVerified ? '🛡️ Verified' : 'Unverified'}
        </span>
      ),
    },
    {
      key: 'published', label: 'Published',
      render: r => (
        <span className={r.isPublished ? 'badge-active' : 'badge-inactive'}>
          {r.isPublished ? 'Live' : 'Hidden'}
        </span>
      ),
    },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex gap-2">
          <button onClick={() => togglePublish(r)} className="btn-secondary text-xs py-1 px-3">
            {r.isPublished ? 'Hide' : 'Approve'}
          </button>
          <button onClick={() => deleteReview(r._id)} className="btn-danger text-xs py-1 px-3">Delete</button>
        </div>
      ),
    },
  ]

  const stats: StatCard[] = [
    { label: 'Total Reviews', value: total,                 color: 'gold',   icon: '💬' },
    { label: 'Pending',       value: reviews.filter(r => !r.isPublished).length, color: 'orange', icon: '🕒' },
    { label: 'Verified',      value: reviews.filter(r => r.isVerified).length,  color: 'blue',   icon: '🛡️' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>Moderation</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">User Reviews</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>Manage user feedback and filter fake reviews</p>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        data={reviews}
        loading={loading}
        error={error}
        emptyMessage="No reviews yet"
        emptyIcon="💬"
        total={total}
        page={page}
        onPageChange={setPage}
        limit={20}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={setActivePreset}
        title="Review Management"
        renderGridItem={(r) => (
          <div className="card-luxury p-6 h-full flex flex-col space-y-4 group transition-all duration-300">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold font-display text-lg">
                  {r.userId?.name?.[0] || '?'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-sand-light truncate max-w-[120px]">{r.userId?.name || 'Deleted User'}</h4>
                  <p className="text-[10px] text-sand/40">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <div className="text-gold text-xs tracking-tighter">
                  {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                </div>
                {r.isVerified && (
                  <span className="text-[8px] uppercase tracking-widest text-emerald-400 font-black">🛡️ Verified</span>
                )}
              </div>
            </div>

            <div className="flex-1">
              <div className="mb-2">
                <span className="text-[9px] px-2 py-0.5 rounded bg-white/5 border border-white/5 text-sand/40 uppercase tracking-widest font-black">
                  {r.targetModel}
                </span>
              </div>
              <p className="text-sm text-sand/60 italic leading-relaxed line-clamp-4">
                "{r.comment}"
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${r.isPublished ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-sand/40'}`}>
                {r.isPublished ? 'Live' : 'Hidden'}
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => togglePublish(r)} 
                  className={`p-2 rounded-lg transition-all ${r.isPublished ? 'bg-white/5 text-sand/40 hover:bg-white/10' : 'bg-gold/10 text-gold hover:bg-gold hover:text-navy-dark'}`}
                  title={r.isPublished ? 'Hide' : 'Approve'}
                >
                  {r.isPublished ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                  ) : (
                     <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  )}
                </button>
                <button 
                  onClick={() => deleteReview(r._id)} 
                  className="p-2 rounded-lg bg-white/5 text-sand/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  title="Delete"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        )}
      />
    </div>
  )
}
