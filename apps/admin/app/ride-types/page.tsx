'use client'

import { useCallback, useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { DataTable, Column, StatCard } from '@/components/ui/DataTable'
import { Plus, Car, Star, Settings } from 'lucide-react'

async function safeJson(res: Response) {
  try {
    const text = await res.text()
    return text ? JSON.parse(text) : {}
  } catch (e) {
    return {}
  }
}

export default function RideTypesPage() {
  const router = useRouter()
  const [data, setData] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [rtRes, vRes] = await Promise.all([
        fetch('/api/admin/ride-types', { credentials: 'include' }),
        fetch('/api/vehicles?limit=100', { credentials: 'include' })
      ])
      
      const rtJson = await safeJson(rtRes)
      const vJson = await safeJson(vRes)
      
      setData(rtJson.data ?? [])
      setVehicles(vJson.data ?? [])
    } catch (err) {
      setError('Failed to load fleet categories')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const stats: StatCard[] = [
    { label: 'Active Tiers', value: data.filter(d => d.isActive).length, color: 'gold', icon: '🚗' },
    { label: 'Total Fleet', value: vehicles.length, color: 'green', icon: '🚘' },
    { label: 'Popular', value: data.filter(d => d.isPopular).length, color: 'green', icon: '⭐' },
  ]

  const columns: Column<any>[] = [
    {
      key: 'name',
      label: 'Category',
      render: (item) => (
        <div className="flex items-center gap-4">
          {item.coverImage ? (
            <img src={item.coverImage} className="w-12 h-12 rounded-xl object-cover border border-white/5" alt="" />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-gold/5 border border-gold/10 flex items-center justify-center text-gold/30">
              <Car className="w-6 h-6" />
            </div>
          )}
          <div>
            <div className="font-bold text-sand-light">{item.name}</div>
            <div className="text-[10px] uppercase tracking-widest text-sand/30 font-display">{item.slug}</div>
          </div>
        </div>
      )
    },
    {
      key: 'capacity',
      label: 'Capacity',
      render: (item) => (
        <div className="text-xs text-sand/60">
          <div>{item.passengerCapacity} Pax</div>
          <div>{item.luggageCapacity} Bags</div>
        </div>
      )
    },
    {
      key: 'pricing',
      label: 'Base Pricing',
      render: (item) => (
        <div className="text-xs">
          <div className="text-gold font-bold">{item.pricingRule?.currency} {item.pricingRule?.basePrice}</div>
          <div className="text-sand/40">Min: {item.pricingRule?.minimumPrice}</div>
        </div>
      )
    },
    {
      key: 'fleet',
      label: 'Fleet Size',
      render: (item) => {
        const count = vehicles.filter(v => (typeof v.rideTypeId === 'object' ? v.rideTypeId._id : v.rideTypeId) === item._id).length
        return (
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-sand/80">{count}</span>
            <span className="text-[10px] text-sand/20 uppercase font-black">Cars</span>
          </div>
        )
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <div className="flex items-center gap-3">
          {item.isPopular && (
            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              Popular
            </span>
          )}
          <span className={`badge-${item.isActive ? 'active' : 'inactive'}`}>
            {item.isActive ? 'Live' : 'Hidden'}
          </span>
        </div>
      )
    },
    {
      key: 'actions',
      label: '',
      render: (item) => (
        <button 
          onClick={(e) => {
            e.stopPropagation()
            router.push(`/ride-types/${item._id}`)
          }}
          className="p-2 hover:bg-gold/10 rounded-lg text-sand/40 hover:text-gold transition-all"
        >
          <Settings className="w-4 h-4" />
        </button>
      )
    }
  ]

  return (
    <div className="animate-fadeUp space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-eyebrow">Fleet Management</p>
          <h1 className="page-title">Fleet Categories</h1>
          <p className="page-subtitle">Manage service levels, pricing rules, and storytelling for your fleet tiers.</p>
        </div>
        <button 
          onClick={() => router.push('/ride-types/new')}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        error={error}
        stats={stats}
        onRowClick={(item) => router.push(`/ride-types/${item._id}`)}
        emptyMessage="No fleet categories found."
        emptyIcon="🚗"
        renderGridItem={(item) => {
          const fleetCount = vehicles.filter(v => (typeof v.rideTypeId === 'object' ? v.rideTypeId._id : v.rideTypeId) === item._id).length
          return (
            <div 
              onClick={() => router.push(`/ride-types/${item._id}`)}
              className="card-luxury p-0 overflow-hidden flex flex-col h-full group cursor-pointer hover:-translate-y-1 transition-all duration-500"
            >
              {/* Category Header */}
              <div className="relative h-48 w-full overflow-hidden bg-navy">
                {item.coverImage ? (
                  <img src={item.coverImage} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl text-white/5 font-display font-black">
                    {item.name}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/20 to-transparent" />
                
                <div className="absolute top-4 right-4">
                  <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${item.isActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-sand/20 border border-white/5'}`}>
                    {item.isActive ? 'Live' : 'Hidden'}
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-2xl font-display text-sand-light tracking-wide leading-tight group-hover:text-gold transition-colors">{item.name}</h3>
                  <p className="text-[10px] text-sand/40 font-mono tracking-widest uppercase mt-1">{item.slug}</p>
                </div>
              </div>

              {/* Ride Type Specs */}
              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em]">
                    <span className="text-sand/20">Base Estimation</span>
                    <span className="text-gold">{item.pricingRule?.currency} {item.pricingRule?.basePrice}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Capacity</p>
                      <div className="flex items-center gap-1.5 text-sand/60">
                        <span className="text-xs font-bold">{item.passengerCapacity} Pax</span>
                        <span className="text-[9px] text-sand/20">•</span>
                        <span className="text-xs font-bold">{item.luggageCapacity} Bags</span>
                      </div>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Current Fleet</p>
                      <p className="text-xs font-bold text-sand/80">{fleetCount} Vehicles</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                   {item.isPopular ? (
                     <div className="flex items-center gap-1.5 text-emerald-400">
                        <Star className="w-3.5 h-3.5 fill-emerald-400/20" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Customer Choice</span>
                     </div>
                   ) : (
                     <div className="w-2" />
                   )}
                   <div className="flex items-center gap-2">
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-sand/40 hover:text-gold hover:bg-gold/10 transition-all border border-white/5">
                        <Settings className="w-3.5 h-3.5" />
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
