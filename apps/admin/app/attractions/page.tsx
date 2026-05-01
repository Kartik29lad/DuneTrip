'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'
import { useRouter } from 'next/navigation'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  return res.json()
}

interface Attraction {
  _id:          string
  name:         string
  slug:         string
  category:     string
  description:  string
  shortDescription: string
  location:     { address: string; area: string; coordinates: [number, number] }
  coverImage?:  string
  images:       string[]
  rating:       number
  isFeatured:   boolean
  isActive:     boolean
  tips?:        string
  duration?:    string
  admissionFee?: { adult?: number; child?: number; currency: string }
  transferPrice?: number
  sections?:    any[]
}

const API_BASE = '/api/admin/attractions'
const CATEGORIES = ['landmark','adventure','cultural','shopping','beach','entertainment','dining','nature']
const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  landmark:      { bg: 'rgba(201,168,76,0.1)',  text: '#c9a84c', border: 'rgba(201,168,76,0.25)' },
  adventure:     { bg: 'rgba(251,146,60,0.1)',  text: '#fb923c', border: 'rgba(251,146,60,0.25)' },
  cultural:      { bg: 'rgba(168,85,247,0.1)',  text: '#d8b4fe', border: 'rgba(168,85,247,0.25)' },
  shopping:      { bg: 'rgba(244,114,182,0.1)', text: '#f9a8d4', border: 'rgba(244,114,182,0.25)' },
  beach:         { bg: 'rgba(59,130,246,0.1)',  text: '#93c5fd', border: 'rgba(59,130,246,0.25)' },
  entertainment: { bg: 'rgba(6,182,212,0.1)',   text: '#67e8f9', border: 'rgba(6,182,212,0.25)' },
  dining:        { bg: 'rgba(239,68,68,0.1)',   text: '#fca5a5', border: 'rgba(239,68,68,0.25)' },
  nature:        { bg: 'rgba(34,197,94,0.1)',   text: '#86efac', border: 'rgba(34,197,94,0.25)' },
}

export default function AdminAttractionsPage() {
  const router = useRouter()
  const [attractions,  setAttractions]  = useState<Attraction[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState<string | null>(null)
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [total,        setTotal]        = useState(0)
  const [activePreset, setActivePreset] = useState('all')

  const FILTER_PRESETS: FilterPreset[] = [
    { label: '⭐ Featured',  key: 'featured' },
    { label: '🏛️ Landmarks', key: 'landmark' },
    { label: '🏖️ Beach',     key: 'beach' },
    { label: '🎭 Culture',   key: 'cultural' },
    { label: 'All',          key: 'all' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12', ...(search ? { search } : {}) })
      if (activePreset === 'featured') params.set('isFeatured', 'true')
      else if (activePreset !== 'all') params.set('category', activePreset)

      const res = await apiFetch(`${API_BASE}?${params}`)
      setAttractions(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load') }
    finally  { setLoading(false) }
  }, [page, search, activePreset])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [activePreset])

  function openNew() {
    router.push('/attractions/new')
  }

  function openEdit(r: Attraction) {
    router.push(`/attractions/${r._id}`)
  }

  async function deleteAttraction(id: string) {
    if (!confirm('Delete this attraction?')) return
    await apiFetch(`${API_BASE}/${id}`, { method: 'DELETE' })
    load()
  }

  const COLUMNS: Column<Attraction>[] = [
    {
      key: 'cover', label: '',
      render: r => (
        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.1)' }}>
          {r.coverImage
            ? <Image src={r.coverImage} alt={r.name} width={48} height={48} className="object-cover w-full h-full" />
            : <div className="w-full h-full flex items-center justify-center text-xl opacity-30">🏛️</div>}
        </div>
      ),
    },
    {
      key: 'name', label: 'Attraction',
      render: r => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'rgba(240,230,208,0.9)' }}>{r.name}</p>
          <p className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>📍 {r.location?.area}</p>
        </div>
      ),
    },
    {
      key: 'category', label: 'Category',
      render: r => {
        const c = CATEGORY_COLORS[r.category] ?? CATEGORY_COLORS.landmark
        return (
          <span className="text-xs px-2.5 py-1 rounded-full capitalize"
            style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
            {r.category}
          </span>
        )
      },
    },
    {
      key: 'rating', label: 'Rating',
      render: r => (
        <span className="font-semibold text-sm" style={{ color: '#c9a84c' }}>
          {r.rating ? `${r.rating.toFixed(1)} ★` : '—'}
        </span>
      ),
    },
    {
      key: 'admission', label: 'Admission',
      render: r => (
        <span className="text-xs font-medium"
          style={{ color: r.admissionFee?.adult === 0 ? '#86efac' : 'rgba(240,230,208,0.6)' }}>
          {r.admissionFee?.adult === 0
            ? '🆓 Free'
            : r.admissionFee?.adult
              ? `AED ${r.admissionFee.adult}`
              : '—'}
        </span>
      ),
    },
    {
      key: 'transfer', label: 'Transfer',
      render: r => (
        <span className="text-xs font-medium" style={{ color: 'rgba(240,230,208,0.7)' }}>
          {r.transferPrice !== undefined && r.transferPrice !== null ? `AED ${r.transferPrice}` : '—'}
        </span>
      ),
    },
    {
      key: 'featured', label: 'Featured',
      render: r => <span className={r.isFeatured ? 'badge-active' : 'badge-inactive'}>{r.isFeatured ? '★ Featured' : 'No'}</span>,
    },
    {
      key: 'isActive', label: 'Status',
      render: r => <span className={r.isActive ? 'badge-active' : 'badge-inactive'}>{r.isActive ? 'Active' : 'Inactive'}</span>,
    },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
          <button onClick={() => openEdit(r)} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
          <button onClick={() => deleteAttraction(r._id)} className="btn-danger text-xs py-1.5 px-3">Delete</button>
        </div>
      ),
    },
  ]

  const featuredCount = attractions.filter(a => a.isFeatured).length
  const activeCount   = attractions.filter(a => a.isActive).length
  const avgRating     = attractions.length ? (attractions.reduce((s, a) => s + (a.rating ?? 0), 0) / attractions.length).toFixed(1) : '—'

  const stats: StatCard[] = [
    { label: 'Total Attractions', value: total,          color: 'gold',   icon: '🏛️' },
    { label: 'Active',           value: activeCount,    color: 'green',  icon: '🟢' },
    { label: 'Featured',         value: featuredCount,  color: 'purple', icon: '★' },
    { label: 'Avg Rating',       value: `${avgRating}★`, color: 'blue',   icon: '📈' },
  ];

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>Listings</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Attractions</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>{total} attraction{total !== 1 ? 's' : ''} listed</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="search-bar">
            <svg className="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search attractions…" className="input-field" style={{ width: '200px' }} />
          </div>
          <button onClick={openNew} className="btn-primary py-2 px-5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Attraction
          </button>
        </div>
      </div>

      <DataTable
        columns={COLUMNS}
        data={attractions}
        loading={loading}
        error={error}
        emptyMessage="No attractions found"
        emptyIcon="🏛️"
        onRowClick={openEdit}
        total={total}
        page={page}
        onPageChange={setPage}
        limit={12}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={k => { setActivePreset(k); setPage(1) }}
        csvFilename="attractions"
        onRefresh={load}
        title="Inventory — Attractions Directory"
        renderGridItem={(r) => {
          const c = CATEGORY_COLORS[r.category] ?? CATEGORY_COLORS.landmark
          return (
            <div 
              onClick={() => openEdit(r)}
              className="card-luxury p-0 overflow-hidden flex flex-col h-full group cursor-pointer hover:-translate-y-1 transition-all duration-500 relative"
            >
              {/* Image & Overlay */}
              <div className="relative h-48 w-full overflow-hidden bg-navy">
                {r.coverImage ? (
                  <Image src={r.coverImage} alt={r.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl opacity-10 font-black">🏛️</div>
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/95 via-navy-dark/20 to-transparent" />
                
                <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                   {r.isFeatured && (
                     <div className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-gold/90 text-navy shadow-lg shadow-gold/20 flex items-center gap-1.5">
                        <span className="text-[11px] leading-none mb-0.5">★</span> Featured
                     </div>
                   )}
                   <div className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${r.isActive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                      {r.isActive ? 'Active' : 'Inactive'}
                   </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                   <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full capitalize font-bold tracking-wider" 
                        style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
                        {r.category}
                      </span>
                   </div>
                   <h3 className="text-xl font-display text-sand-light tracking-wide leading-tight group-hover:text-gold transition-colors truncate">{r.name}</h3>
                   <div className="flex items-center gap-1.5 text-sand/40 text-[10px] mt-1">
                      <span>📍</span>
                      <span className="truncate">{r.location?.area || 'Dubai'}</span>
                   </div>
                </div>
              </div>

              {/* Specs */}
              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1 text-gold">
                       {Array.from({ length: 5 }).map((_, i) => (
                         <span key={i} className={`text-xs ${i < Math.floor(r.rating || 0) ? 'text-gold' : 'text-white/5'}`}>★</span>
                       ))}
                       <span className="text-[10px] ml-1 font-bold text-sand/60">{r.rating?.toFixed(1) || '—'}</span>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold mb-0.5">Admission</p>
                       <p className={`text-xs font-bold ${r.admissionFee?.adult === 0 ? 'text-emerald-400' : 'text-sand/80'}`}>
                         {r.admissionFee?.adult === 0 ? 'FREE' : r.admissionFee?.adult ? `AED ${r.admissionFee.adult}` : '—'}
                       </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-sand/50 leading-relaxed line-clamp-2 italic">
                    "{r.shortDescription || r.description || 'Discover this amazing attraction in Dubai...'}"
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="space-y-0.5">
                         <p className="text-[8px] uppercase tracking-widest text-sand/20 font-bold">Transfer Price</p>
                         <p className="text-[10px] font-bold text-sand/40">{r.transferPrice ? `AED ${r.transferPrice}` : 'N/A'}</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                       <button 
                         onClick={(e) => { e.stopPropagation(); openEdit(r) }}
                         className="px-3 py-1.5 rounded-lg bg-gold text-navy-dark text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-navy transition-all"
                       >
                         Manage
                       </button>
                   </div>
                </div>
              </div>
            </div>
          )
        }}
      />

      
    </div>
  )
}
