'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Drawer from '@/components/ui/Drawer'
import { DataTable, Column, StatCard, FilterPreset } from '@/components/ui/DataTable'
import { Input } from '@dunetrip/ui'
import type { Vehicle } from '@dunetrip/types'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  return res.json()
}

type SortKey = 'make' | 'year' | 'plateNumber' | 'rideType' | 'passengerCapacity' | 'updatedAt'
type FleetVehicle = Vehicle & {
  assignedDriver?: { _id?: string; name?: string; phone?: string; isAvailable?: boolean; isVerified?: boolean; status?: string } | null
  activeTransferCount?: number
  usageState?: 'idle' | 'assigned' | 'in_use'
}
const PAGE_SIZE = 12

function daysUntil(value?: string) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const today = new Date()
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  return Math.ceil((startOfDate - startOfToday) / 86400000)
}

export default function AdminVehiclesPage() {
  const router = useRouter()
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [bulkIds, setBulkIds] = useState<string[]>([])
  const [bulkLoading, setBulkLoading] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [activePreset, setActivePreset] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isSavingQuick, setIsSavingQuick] = useState(false)

  const FILTER_PRESETS: FilterPreset[] = [
    { label: '🟢 Active', key: 'active' },
    { label: '🚗 In Use', key: 'in_use' },
    { label: '🔗 Assigned', key: 'assigned' },
    { label: '⚠️ Svc Due', key: 'service_due' },
    { label: '🔧 In Service', key: 'in_service' },
    { label: 'Idle', key: 'idle' },
    { label: 'All', key: 'all' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const vRes = await apiFetch('/api/vehicles?page=1&limit=100')
      setVehicles(vRes.data ?? [])
    } catch {
      setError('Failed to load vehicles')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])
  useAdminRefreshListener('fleet', load)

  useEffect(() => {
    setPage(1)
  }, [searchTerm, sortKey, sortDir, activePreset])

  function openVehicle(vehicle: FleetVehicle) {
    router.push(`/vehicles/${vehicle._id}`)
  }

  async function deleteVehicle(id: string) {
    if (!confirm('Delete this vehicle?')) return
    await apiFetch(`/api/vehicles/${id}`, { method: 'DELETE' })
    load()
    triggerAdminRefresh('fleet', 'vehicles')
  }

  async function bulkAvailability(active: boolean) {
    if (bulkIds.length === 0) return
    setBulkLoading(true)
    try {
      await apiFetch('/api/availability', {
        method: 'POST',
        body: JSON.stringify({ entity: 'vehicle', ids: bulkIds, available: active }),
      })
      await load()
      setBulkIds([])
      triggerAdminRefresh('fleet', 'vehicles')
    } finally {
      setBulkLoading(false)
    }
  }

  // Drawer logic removed to prioritize high-fidelity detail editor

  function toggleSort(key: string) {
    const nextKey = key as SortKey
    if (sortKey === nextKey) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(nextKey)
      setSortDir(nextKey === 'updatedAt' ? 'desc' : 'asc')
    }
  }

  function clearFilters() {
    setSearchTerm('')
    setActivePreset('all')
    setSortKey('updatedAt')
    setSortDir('desc')
  }

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return vehicles.filter(vehicle => {
      const matchesSearch = !query || [
        vehicle.make,
        vehicle.model,
        vehicle.color,
        vehicle.plateNumber,
        vehicle.vin,
        typeof vehicle.rideTypeId === 'object' ? (vehicle.rideTypeId as any)?.name : '',
        vehicle.maintenanceStatus,
        `${vehicle.year}`,
      ].filter(Boolean).join(' ').toLowerCase().includes(query)

      const matchesStatus = activePreset === 'all' || (activePreset === 'active' ? vehicle.isActive : activePreset === vehicle.maintenanceStatus)
      const usageState = vehicle.usageState ?? (vehicle.activeTransferCount ? 'in_use' : vehicle.assignedDriver ? 'assigned' : 'idle')
      const matchesUsage =
        activePreset === 'all' ||
        activePreset === 'active' ||
        activePreset === 'service_due' ||
        activePreset === 'in_service' ||
        (activePreset === 'in_use' && usageState === 'in_use') ||
        (activePreset === 'assigned' && usageState === 'assigned') ||
        (activePreset === 'idle' && usageState === 'idle')
      return matchesSearch && matchesStatus && matchesUsage
    })
  }, [vehicles, searchTerm, activePreset])

  const sortedVehicles = useMemo(() => {
    const dir = sortDir === 'asc' ? 1 : -1
    return [...filteredVehicles].sort((a, b) => {
      if (sortKey === 'year') return ((a.year ?? 0) - (b.year ?? 0)) * dir
      if (sortKey === 'passengerCapacity') return ((a.passengerCapacity ?? 0) - (b.passengerCapacity ?? 0)) * dir
      if (sortKey === 'rideType') {
        const av = typeof a.rideTypeId === 'object' ? (a.rideTypeId as any)?.name ?? '' : ''
        const bv = typeof b.rideTypeId === 'object' ? (b.rideTypeId as any)?.name ?? '' : ''
        return av.localeCompare(bv) * dir
      }
      if (sortKey === 'updatedAt') {
        const at = new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
        const bt = new Date(b.updatedAt ?? b.createdAt ?? 0).getTime()
        return (at - bt) * dir
      }
      const av = String((a as any)[sortKey] ?? '')
      const bv = String((b as any)[sortKey] ?? '')
      return av.localeCompare(bv) * dir
    })
  }, [filteredVehicles, sortDir, sortKey])

  const total = sortedVehicles.length
  const visibleVehicles = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return sortedVehicles.slice(start, start + PAGE_SIZE)
  }, [page, sortedVehicles])

  const stats: StatCard[] = [
    { label: 'Total Fleet', value: vehicles.length, color: 'gold', icon: '🚘' },
    { label: 'Active', value: vehicles.filter(v => v.isActive).length, color: 'green', icon: '🟢' },
    { label: 'In Use', value: vehicles.filter(v => (v.activeTransferCount ?? 0) > 0).length, color: 'blue', icon: '🚗' },
    { label: 'Service Due', value: vehicles.filter(v => v.maintenanceStatus !== 'ready').length, color: 'red', icon: '⚠️' },
    { label: 'Docs Expiring', value: 0, color: 'red', icon: '📄' },
  ]

  const columns: Column<FleetVehicle>[] = [
    {
      key: 'make',
      label: 'Vehicle',
      render: vehicle => {
        const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`.trim()
        const image = vehicle.images?.[0]
        return (
          <div className="flex items-center gap-3 min-w-[260px]">
            {image ? (
              <img src={image} alt={title} className="h-12 w-12 rounded-2xl object-cover border border-gold/15" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10 border border-gold/15 text-gold text-xs font-bold">{vehicle.make?.[0]}{vehicle.model?.[0]}</div>
            )}
            <div>
              <p className="text-sm font-semibold text-sand">{title}</p>
              <p className="text-xs text-sand/45">{vehicle.plateNumber}</p>
            </div>
          </div>
        )
      },
    },
    { key: 'plateNumber', label: 'Plate' },
    { 
      key: 'rideType', 
      label: 'Class', 
      render: vehicle => <span className="badge-gold">{(vehicle.rideTypeId as any)?.name ?? 'Unassigned'}</span> 
    },
    {
      key: 'assignedDriver',
      label: 'Driver',
      render: vehicle => {
        const assignedDriver = vehicle.assignedDriver
        const usageState = vehicle.usageState ?? (assignedDriver ? 'assigned' : 'idle')
        const stateLabel = usageState === 'in_use' ? 'In Use' : usageState === 'assigned' ? 'Assigned' : 'Idle'
        const tone = usageState === 'in_use'
          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          : usageState === 'assigned'
            ? 'bg-gold/10 text-gold border-gold/20'
            : 'bg-sand/10 text-sand/40 border-white/10'
        return (
          <div>
            <p className={`text-[9px] uppercase tracking-widest font-black mb-1 inline-flex items-center px-2 py-0.5 rounded-full border ${tone}`}>{stateLabel}</p>
            <p className="text-xs font-medium text-sand">{assignedDriver?.name ?? 'Unassigned'}</p>
            <p className="text-[10px] text-sand/35">
              {vehicle.activeTransferCount ? `${vehicle.activeTransferCount} active job${vehicle.activeTransferCount === 1 ? '' : 's'}` : 'No active jobs'}
            </p>
          </div>
        )
      }
    },
    { 
      key: 'status', 
      label: 'Status', 
      render: vehicle => <span className={vehicle.isActive ? 'badge-active' : 'badge-inactive'}>{vehicle.isActive ? 'Active' : 'Inactive'}</span> 
    },
    {
      key: 'actions',
      label: '',
      render: vehicle => (
        <div className="flex items-center gap-2">
          <button onClick={() => openVehicle(vehicle)} className="btn-primary p-2 px-4 text-[10px] font-black uppercase tracking-widest">Edit</button>
          <button onClick={() => deleteVehicle(vehicle._id)} className="btn-danger p-2 px-4 text-[10px] font-black uppercase tracking-widest">Delete</button>
        </div>
      )
    }
  ]

  return (
    <div className="admin-page space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-gold text-xs font-black uppercase tracking-[0.3em] mb-2">Fleet Management</p>
          <h1 className="font-display text-4xl text-sand">Vehicles</h1>
        </div>
        <button onClick={() => router.push('/vehicles/new')} className="btn-primary px-8 py-3">Add Vehicle</button>
      </div>

      <DataTable
        columns={columns}
        data={visibleVehicles}
        loading={loading}
        error={error}
        total={total}
        page={page}
        onPageChange={setPage}
        limit={PAGE_SIZE}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={setActivePreset}
        title="Fleet Directory"
        renderGridItem={(v) => {
          const title = `${v.year} ${v.make} ${v.model}`.trim()
          const image = v.images?.[0]
          return (
            <div 
              onClick={() => openVehicle(v)}
              className="card-luxury p-0 overflow-hidden flex flex-col h-full group cursor-pointer hover:-translate-y-1 transition-all duration-500"
            >
              {/* Vehicle Image */}
              <div className="relative h-48 w-full overflow-hidden bg-navy">
                {image ? (
                  <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl text-white/5 font-display font-black">
                    {v.make}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <div>
                    <h3 className="text-xl font-display text-sand-light truncate tracking-wide">{title}</h3>
                    <p className="text-[10px] font-mono text-gold/60 uppercase tracking-widest">{v.plateNumber}</p>
                  </div>
                  <div className={`px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase ${v.activeTransferCount ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : v.isActive ? 'bg-gold/15 text-gold border border-gold/20' : 'bg-red-500/20 text-red-100 border border-red-500/20'}`}>
                    {v.activeTransferCount ? 'In Use' : v.isActive ? 'Available' : 'Offline'}
                  </div>
                </div>
              </div>

              {/* Vehicle Specs */}
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="badge-gold text-[9px] font-black uppercase tracking-widest">
                    {(v.rideTypeId as any)?.name ?? 'Standard Class'}
                  </span>
                  <div className="flex items-center gap-1.5 text-sand/40">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    <span className="text-[10px] font-bold">{v.passengerCapacity || 4} Pax</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Assigned Driver</p>
                  <p className="text-sm font-semibold text-sand">
                    {v.assignedDriver?.name ?? 'Unassigned'}
                  </p>
                  <p className="text-[10px] text-sand/35">
                    {v.activeTransferCount ? `${v.activeTransferCount} active job${v.activeTransferCount === 1 ? '' : 's'}` : 'No active jobs'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pb-2">
                   <div className="space-y-1">
                      <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Maintenance</p>
                      <p className={`text-xs font-bold capitalize ${v.maintenanceStatus === 'ready' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {v.maintenanceStatus || 'Status Unknown'}
                      </p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Insured</p>
                      <p className="text-xs font-bold text-sand/60">
                        {v.insuranceExpiry ? new Date(v.insuranceExpiry).toLocaleDateString() : 'N/A'}
                      </p>
                   </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-2">
                  <button onClick={(e) => { e.stopPropagation(); openVehicle(v) }} className="flex-1 btn-primary py-2 text-[9px] font-black tracking-widest uppercase">Inspect</button>
                  <button onClick={(e) => { e.stopPropagation(); deleteVehicle(v._id) }} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-sand/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all border border-white/5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          )
        }}
      />

      {/* Drawer Removed */}
    </div>
  )
}
