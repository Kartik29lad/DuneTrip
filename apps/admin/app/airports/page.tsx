'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { DataTable, type Column, type StatCard, type FilterPreset } from '@/components/ui/DataTable'

async function apiFetch(path: string) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
  // Guard against empty body (e.g. 401 redirect, 204 No Content)
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    return {}
  }
}

interface Airport {
  _id: string
  name: string
  code: string
  city: string
  country: string
  isActive: boolean
  updatedAt?: string
}

export default function AirportsPage() {
  const router = useRouter()
  const [airports, setAirports] = useState<Airport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [activePreset, setActivePreset] = useState('all')

  const FILTER_PRESETS: FilterPreset[] = [
    { label: '🟢 Active',  key: 'active' },
    { label: 'All',        key: 'all' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ limit: '200' })
      if (search) params.set('search', search)
      if (activePreset === 'active') params.set('isActive', 'true')
      
      const res = await apiFetch(`/api/admin/airports?${params}`)
      if (!res.success) throw new Error(res.message ?? 'Failed to load airports')
      setAirports(res.data ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load airports')
    } finally {
      setLoading(false)
    }
  }, [search, activePreset])

  useEffect(() => {
    load()
  }, [load])

  const columns: Column<Airport>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Airport',
      render: row => (
        <button
          onClick={() => router.push(`/airports/${row._id}`)}
          className="text-left hover:text-gold transition-colors font-medium text-sand"
        >
          {row.name}
        </button>
      ),
    },
    { key: 'code', label: 'IATA Code', render: row => (
      <span className="font-mono font-bold text-gold tracking-widest">{row.code}</span>
    )},
    { key: 'city', label: 'City' },
    { key: 'country', label: 'Country' },
    {
      key: 'isActive',
      label: 'Status',
      render: row => (
        <span className={`px-2 py-1 rounded-full text-xs ${row.isActive ? 'bg-emerald-900/60 text-emerald-200' : 'bg-slate-800 text-slate-200'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Updated',
      render: row => row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '—',
    },
    {
      key: '_id' as keyof Airport,
      label: 'Actions',
      render: row => (
        <button
          onClick={() => router.push(`/airports/${row._id}`)}
          className="px-3 py-1 text-xs rounded-lg border border-gold/20 text-gold hover:bg-gold/10 transition-all font-medium"
        >
          Edit ›
        </button>
      ),
    },
  ], [router])

  const activeCount = airports.filter(a => a.isActive).length
  
  const stats: StatCard[] = [
    { label: 'Total Airports', value: airports.length, color: 'gold',  icon: '✈️' },
    { label: 'Active Routes',  value: activeCount,     color: 'green', icon: '🟢' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>Content</p>
          <h1 className="text-4xl font-display text-sand leading-none mb-1">Airports</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>Click any airport to edit its full editorial content.</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="search-bar">
            <svg className="search-icon w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search airports…" className="input-field" style={{ width: '200px' }} />
          </div>
          <button
            onClick={() => router.push('/airports/new')}
            className="btn-primary text-sm px-4 py-2"
          >
            + New Airport
          </button>
        </div>
      </div>

      {error ? (
        <div className="glass p-4 text-rose-200 border border-rose-500/40">{error}</div>
      ) : (
        <DataTable
          data={airports}
          columns={columns}
          loading={loading}
          error={error}
          emptyMessage="No airports found."
          emptyIcon="✈️"
          stats={stats}
          filterPresets={FILTER_PRESETS}
          activePreset={activePreset}
          onPresetChange={setActivePreset}
          csvFilename="airports"
          onRefresh={load}
          title="Locations — Airports"
          total={airports.length}
          limit={20}
        />
      )}
    </div>
  )
}
