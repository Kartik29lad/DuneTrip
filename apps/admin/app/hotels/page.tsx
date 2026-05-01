'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Image from 'next/image'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'
import { useRouter } from 'next/navigation'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  const text = await res.text()
  if (!text) {
    return { success: res.ok, message: res.statusText || 'No response' }
  }

  try {
    return JSON.parse(text)
  } catch {
    return {
      success: false,
      message: text || 'Invalid JSON response',
      status: res.status,
    }
  }
}

const API_BASE = '/api/admin/hotels'

interface Hotel {
  _id:         string
  name:        string
  slug:         string
  stars:       number
  category:    string
  location:    { area: string; address: string; coordinates: [number, number] }
  coverImage?: string
  rating:      number
  reviewCount: number
  isFeatured:  boolean
  isActive:    boolean
  description: string
  shortDescription: string
  sections?:   any[]
}

const CATEGORIES = ['budget', 'midrange', 'luxury', 'ultra-luxury']
const AREAS = ['Downtown Dubai','Dubai Marina','Palm Jumeirah','JBR','DIFC','Jumeirah Beach','Business Bay','Deira','Bur Dubai','Al Barsha']

export default function AdminHotelsPage() {
  const router = useRouter()
  const [hotels,       setHotels]       = useState<Hotel[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState<string | null>(null)
  const [search,       setSearch]       = useState('')
  const [page,         setPage]         = useState(1)
  const [total,        setTotal]        = useState(0)
  const [activePreset, setActivePreset] = useState('all')

  const FILTER_PRESETS: FilterPreset[] = [
    { label: '🟢 Active',   key: 'active' },
    { label: '⭐ Featured', key: 'featured' },
    { label: '✨ Luxury',   key: 'luxury' },
    { label: '💰 Budget',   key: 'budget' },
    { label: 'All',          key: 'all' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12', ...(search ? { search } : {}) })
      if (activePreset === 'active')   params.set('isActive', 'true')
      if (activePreset === 'featured') params.set('isFeatured', 'true')
      if (activePreset === 'luxury')   params.set('category', 'luxury')
      if (activePreset === 'budget')   params.set('category', 'budget')
      
      const res = await apiFetch(`/api/hotels?${params}`)
      setHotels(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch { setError('Failed to load') }
    finally  { setLoading(false) }
  }, [page, search, activePreset])

  useEffect(() => { load() }, [load])

  const filteredHotels = useMemo(() => {
    if (activePreset === 'all') return hotels
    if (activePreset === 'active') return hotels.filter(h => h.isActive)
    if (activePreset === 'featured') return hotels.filter(h => h.isFeatured)
    if (activePreset === 'luxury') return hotels.filter(h => h.category === 'luxury')
    if (activePreset === 'budget') return hotels.filter(h => h.category === 'budget')
    return hotels
  }, [hotels, activePreset])

  function openNew() {
    router.push('/hotels/new')
  }

  function openEdit(h: Hotel) {
    router.push(`/hotels/${h._id}`)
  }

  async function deleteHotel(id: string) {
    if (!confirm('Delete this hotel? This cannot be undone.')) return
    await apiFetch(`${API_BASE}/${id}`, { method: 'DELETE' })
    load()
  }

  const COLUMNS: Column<Hotel>[] = [
    {
      key: 'cover', label: '',
      render: r => (
        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.1)' }}>
          {r.coverImage
            ? <Image src={r.coverImage} alt={r.name} width={48} height={48} className="object-cover w-full h-full" />
            : <div className="w-full h-full flex items-center justify-center text-xl opacity-30">🏨</div>}
        </div>
      ),
    },
    {
      key: 'name', label: 'Hotel',
      render: r => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'rgba(240,230,208,0.9)' }}>{r.name}</p>
          {r.location?.area ? (
            <p className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>📍 {r.location.area}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'stars', label: 'Stars',
      render: r => (
        <span className="text-sm" style={{ color: '#c9a84c' }}>
          {'★'.repeat(Math.min(r.stars, 5))}
          {r.stars > 5 && <span className="text-xs ml-1">+{r.stars - 5}</span>}
        </span>
      ),
    },
    {
      key: 'category', label: 'Category',
      render: r => (
        <span className="text-xs px-2.5 py-1 rounded-full capitalize"
          style={{ background: 'rgba(201,168,76,0.08)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.18)' }}>
          {r.category.replace('-', ' ')}
        </span>
      ),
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
      key: 'featured', label: 'Featured',
      render: r => <span className={r.isFeatured ? 'badge-active' : 'badge-inactive'}>{r.isFeatured ? '⭐ Featured' : 'No'}</span>,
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
          <button onClick={() => deleteHotel(r._id)} className="btn-danger text-xs py-1.5 px-3">Delete</button>
        </div>
      ),
    },
  ]

  const featuredCount = hotels.filter(h => h.isFeatured).length
  const activeCount   = hotels.filter(h => h.isActive).length
  const avgRating     = hotels.length ? (hotels.reduce((s, h) => s + (h.rating ?? 0), 0) / hotels.length).toFixed(1) : '—'

  const stats: StatCard[] = [
    { label: 'Total Hotels', value: total,              color: 'gold',   icon: '🏨' },
    { label: 'Active',       value: activeCount,        color: 'green',  icon: '🟢' },
    { label: 'Featured',     value: featuredCount,      color: 'purple', icon: '⭐' },
    { label: 'Avg Rating',   value: `${avgRating}★`,    color: 'blue',   icon: '📈' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>Listings</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Hotels</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
            {activePreset === 'all'
              ? `${total} hotel${total !== 1 ? 's' : ''} listed`
              : `${filteredHotels.length} of ${total} hotel${total !== 1 ? 's' : ''} matching ${FILTER_PRESETS.find(p => p.key === activePreset)?.label ?? 'filter'}`}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="search-bar">
            <svg className="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search hotels…" className="input-field" style={{ width: '200px' }} />
          </div>
          <button onClick={openNew} className="btn-primary py-2 px-5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Hotel
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <DataTable
        columns={COLUMNS}
        data={filteredHotels}
        loading={loading}
        error={error}
        emptyMessage="No hotels found"
        emptyIcon="🏨"
        onRowClick={openEdit}
        total={filteredHotels.length}
        page={page}
        onPageChange={setPage}
        limit={12}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={k => { setActivePreset(k); setPage(1) }}
        csvFilename="hotels"
        title="Inventory — Hotel Directory"
        renderGridItem={(h) => (
          <div 
            onClick={() => openEdit(h)}
            className="card-luxury p-0 overflow-hidden flex flex-col h-full group cursor-pointer hover:-translate-y-1 transition-all duration-500"
          >
            {/* Cover Image */}
            <div className="relative h-56 w-full overflow-hidden bg-navy">
              {h.coverImage ? (
                <img src={h.coverImage} alt={h.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl text-white/5 font-display font-black">
                  {h.name}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/20 to-transparent" />
              
              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex gap-2">
                {h.isFeatured && (
                  <div className="bg-gold text-navy-dark px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg shadow-gold/20">
                    Featured
                  </div>
                )}
                <div className="bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-white border border-white/10">
                  {h.category.replace('-', ' ')}
                </div>
              </div>

              {/* Title & Stars */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center gap-1.5 mb-1">
                   <span className="text-gold text-xs leading-none">{'★'.repeat(Math.min(h.stars || 5, 5))}</span>
                   <span className="text-[10px] text-sand/40 font-mono tracking-tighter">({h.stars} Stars)</span>
                </div>
                <h3 className="text-2xl font-display text-sand-light truncate tracking-wide leading-tight">{h.name}</h3>
                <p className="text-[10px] text-sand/40 uppercase tracking-widest mt-1 flex items-center gap-1">
                   <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                   {h.location?.area || 'Dubai'}
                </p>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-sm text-sand/60 italic line-clamp-2 leading-relaxed h-[2.5rem]">
                  "{h.shortDescription || h.description || 'Experience the pinnacle of luxury at dunetrip.'}"
                </p>
                
                <div className="flex items-center gap-4">
                  <div className="space-y-0.5">
                    <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Guest Rating</p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl font-display text-gold">{h.rating || '—'}</span>
                      <span className="text-[10px] text-sand/30">({h.reviewCount || 0} reviews)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); openEdit(h) }} className="flex-1 btn-primary py-2.5 text-[9px] font-black tracking-widest uppercase">Manage Facility</button>
                <div className={`px-3 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 text-[9px] font-black uppercase tracking-widest ${h.isActive ? 'text-emerald-400' : 'text-sand/20'}`}>
                  {h.isActive ? 'Active' : 'Offline'}
                </div>
              </div>
            </div>
          </div>
        )}
      />
    </div>
  )
}

