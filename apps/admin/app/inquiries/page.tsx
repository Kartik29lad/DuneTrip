'use client'

import { useState, useEffect, useCallback } from 'react'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) return { success: false, message: 'API Error' }
  return await res.json()
}

interface Inquiry {
  _id: string
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  status: 'new' | 'read' | 'replied' | 'archived'
  source: string
  createdAt: string
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [activePreset, setActivePreset] = useState('all')

  const FILTER_PRESETS: FilterPreset[] = [
    { label: 'All', key: 'all' },
    { label: '✨ New', key: 'new' },
    { label: '✉️ Read', key: 'read' },
    { label: '✅ Replied', key: 'replied' },
    { label: '📦 Archived', key: 'archived' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' })
      if (activePreset !== 'all') params.set('status', activePreset)
      
      const res = await apiFetch(`/api/admin/inquiries?${params}`)
      setInquiries(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load') }
    finally { setLoading(false) }
  }, [page, activePreset])

  useEffect(() => { load() }, [load])

  async function updateStatus(id: string, status: string) {
    const res = await apiFetch(`/api/admin/inquiries`, {
      method: 'PATCH',
      body: JSON.stringify({ id, status })
    })
    if (res.success) load()
  }

  async function deleteInquiry(id: string) {
    if (!confirm('Delete this inquiry permanently?')) return
    const res = await apiFetch(`/api/admin/inquiries?id=${id}`, { method: 'DELETE' })
    if (res.success) load()
  }

  const handleReply = (inquiry: Inquiry) => {
    const mailto = `mailto:${inquiry.email}?subject=Re: ${inquiry.subject}&body=%0A%0A--- In Response To ---%0A${inquiry.message}`
    window.location.href = mailto
    updateStatus(inquiry._id, 'replied')
  }

  const COLUMNS: Column<Inquiry>[] = [
    {
      key: 'guest', label: 'Guest',
      render: i => (
        <div onClick={() => i.status === 'new' && updateStatus(i._id, 'read')} className="cursor-pointer">
          <p className="text-sm font-medium text-sand">{i.name}</p>
          <p className="text-xs text-sand/40">{i.email}</p>
          {i.phone && <p className="text-[10px] text-gold/60">{i.phone}</p>}
        </div>
      ),
    },
    {
      key: 'content', label: 'Inquiry',
      render: i => (
        <div className="max-w-md">
          <p className="text-xs font-bold text-gold uppercase tracking-wider mb-1">{i.subject}</p>
          <p className="text-sm text-sand/70 line-clamp-2 italic">"{i.message}"</p>
        </div>
      ),
    },
    {
      key: 'source', label: 'Source',
      render: i => (
        <span className="text-[10px] px-2 py-0.5 rounded border border-gold/10 bg-black/20 uppercase tracking-widest text-sand/40">
          {i.source}
        </span>
      ),
    },
    {
      key: 'status', label: 'Status',
      render: i => (
        <span className={`badge-${i.status === 'new' ? 'active' : 'inactive'} text-[10px]`}>
          {i.status.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'date', label: 'Received',
      render: i => (
        <p className="text-[10px] text-sand/30 font-mono">
          {new Date(i.createdAt).toLocaleString()}
        </p>
      ),
    },
    {
      key: 'actions', label: '',
      render: i => (
        <div className="flex gap-2">
          <button onClick={() => handleReply(i)} className="btn-gold text-[10px] py-1 px-3">Reply</button>
          {i.status !== 'archived' && (
            <button onClick={() => updateStatus(i._id, 'archived')} className="btn-secondary text-[10px] py-1 px-3">Archive</button>
          )}
          <button onClick={() => deleteInquiry(i._id)} className="btn-danger text-[10px] py-1 px-3">Delete</button>
        </div>
      ),
    },
  ]

  const stats: StatCard[] = [
    { label: 'Total Inquiries', value: total, color: 'gold', icon: '📥' },
    { label: 'New', value: inquiries.filter(i => i.status === 'new').length, color: 'blue', icon: '✨' },
    { label: 'Sources', value: new Set(inquiries.map(i => i.source)).size, color: 'sand', icon: '🌍' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5 text-gold/70">Customer Service</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Inquiries & Messages</h1>
          <p className="text-sm text-sand/40">Manage direct messages and concierge requests from Dunetrip84@gmail.com</p>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        data={inquiries}
        loading={loading}
        error={error}
        emptyMessage="No inquiries found"
        emptyIcon="📥"
        total={total}
        page={page}
        onPageChange={setPage}
        limit={20}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={setActivePreset}
        title="Guest Inquiries"
        renderGridItem={(i) => (
          <div className={`card-luxury p-6 h-full flex flex-col space-y-4 group transition-all duration-300 ${i.status === 'new' ? 'border-gold/40 bg-gold/5' : ''}`}>
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-display ${i.status === 'new' ? 'bg-gold text-navy-dark shadow-[0_0_15px_rgba(201,168,76,0.5)]' : 'bg-white/5 text-sand/60'}`}>
                  {i.name[0]}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-sand-light truncate max-w-[120px]">{i.name}</h4>
                  <p className="text-[10px] text-sand/40">{new Date(i.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                i.status === 'new' ? 'bg-gold text-navy-dark' : 
                i.status === 'replied' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 
                'bg-white/5 text-sand/40'
              }`}>
                {i.status}
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold/60 font-bold">{i.subject}</p>
              <p className="text-sm text-sand/60 italic line-clamp-3 leading-relaxed">
                "{i.message}"
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="text-[10px] text-sand/30 font-mono">#{i._id.slice(-6)}</div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleReply(i)}
                  className="p-2 rounded-lg bg-gold/10 text-gold hover:bg-gold hover:text-navy-dark transition-all"
                  title="Reply"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                </button>
                <button 
                  onClick={() => deleteInquiry(i._id)}
                  className="p-2 rounded-lg bg-white/5 text-sand/30 hover:bg-rose-500/20 hover:text-rose-400 transition-all"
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
