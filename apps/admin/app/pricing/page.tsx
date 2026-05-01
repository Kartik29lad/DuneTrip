'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Modal from '@/components/ui/Modal'
import { DataTable, Column, StatCard } from '@/components/ui/DataTable'

type RideTypeRow = {
  _id: string
  name: string
  slug: string
  description: string
  pricingRule: {
    basePrice: number
    pricePerKm: number
    minimumPrice: number
    airportSurcharge: number
    nightSurcharge: number
    waitFeePer15: number
    meetAndGreetFee: number
    extraLuggageFeePerBag: number
    currency: string
  }
  passengerCapacity: number
  luggageCapacity: number
  features: string[]
  isPopular: boolean
  isActive: boolean
  sortOrder: number
  originalPricingRule?: RideTypeRow['pricingRule']
}

type RideTypeForm = {
  _id?: string
  name: string
  slug: string
  description: string
  icon?: string
  passengerCapacity: number
  luggageCapacity: number
  features: string
  basePrice: number
  pricePerKm: number
  minimumPrice: number
  airportSurcharge: number
  nightSurcharge: number
  waitFeePer15: number
  meetAndGreetFee: number
  extraLuggageFeePerBag: number
  currency: string
  sortOrder: number
  isPopular: boolean
  isActive: boolean
}

const DEFAULT_FORM: RideTypeForm = {
  name: '',
  slug: '',
  description: '',
  icon: '',
  passengerCapacity: 4,
  luggageCapacity: 3,
  features: '',
  basePrice: 50,
  pricePerKm: 3,
  minimumPrice: 80,
  airportSurcharge: 20,
  nightSurcharge: 15,
  waitFeePer15: 25,
  meetAndGreetFee: 40,
  extraLuggageFeePerBag: 10,
  currency: 'AED',
  sortOrder: 0,
  isPopular: false,
  isActive: true,
}

function PriceSimulator({ form }: { form: RideTypeForm }) {
  const [distance, setDistance] = useState(25)
  const [isAirport, setIsAirport] = useState(false)
  const [isNight, setIsNight] = useState(false)

  const totalPrice = useMemo(() => {
    let total = form.basePrice + (distance * form.pricePerKm)
    if (isAirport) total += form.airportSurcharge
    if (isNight) total += form.nightSurcharge
    return Math.max(total, form.minimumPrice)
  }, [form.basePrice, form.pricePerKm, form.airportSurcharge, form.nightSurcharge, form.minimumPrice, distance, isAirport, isNight])

  return (
    <div className="glass-dark rounded-xl border border-gold/20 p-5 bg-gradient-to-br from-gold/5 to-transparent h-full">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Live Simulation</p>
        <span className="text-[9px] bg-gold/10 text-gold px-1.5 py-0.5 rounded border border-gold/15">Preview Mode</span>
      </div>
      
      <div className="space-y-4">
        <label className="block">
          <div className="flex justify-between mb-1">
            <span className="text-[10px] text-sand/40 uppercase tracking-wider">Test Distance</span>
            <span className="text-xs text-gold font-mono">{distance} km</span>
          </div>
          <input 
            type="range" min="1" max="150" value={distance} 
            onChange={e => setDistance(Number(e.target.value))} 
            className="w-full accent-gold h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer" 
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => setIsAirport(!isAirport)}
            className={`py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all
              ${isAirport ? 'bg-gold/20 border-gold/40 text-gold' : 'bg-white/5 border-white/5 text-sand/20 hover:text-sand/40'}`}
          >
            ✈️ Airport
          </button>
          <button 
            onClick={() => setIsNight(!isNight)}
            className={`py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all
              ${isNight ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-white/5 border-white/5 text-sand/20 hover:text-sand/40'}`}
          >
            🌙 Night
          </button>
        </div>

        <div className="pt-4 border-t border-gold/10 text-center">
          <p className="text-[10px] text-sand/40 uppercase tracking-widest mb-1">Estimated Customer Price</p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-xs text-gold opacity-60">{form.currency}</span>
            <span className="text-4xl font-display text-sand">{totalPrice.toFixed(0)}</span>
          </div>
          {totalPrice === form.minimumPrice && (
            <p className="text-[9px] text-amber-400/60 font-bold uppercase mt-1">Minimum Charge Applied</p>
          )}
        </div>
      </div>
    </div>
  )
}

async function apiFetch(path: string, opts?: RequestInit) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  return response.json()
}

export default function PricingPage() {
  const [rideTypes, setRideTypes] = useState<RideTypeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<RideTypeForm>({ ...DEFAULT_FORM })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [surging, setSurging] = useState(false)

  const isSurgeActive = useMemo(() => rideTypes.some(r => !!r.originalPricingRule), [rideTypes])

  const loadRideTypes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFetch('/api/ride-types')
      if (!res.success) throw new Error(res.message ?? 'Failed to load ride types.')
      setRideTypes(res.data ?? [])
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load ride types.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRideTypes()
  }, [loadRideTypes])

  function openForm(rideType?: RideTypeRow) {
    if (rideType) {
      setForm({
        _id: rideType._id,
        name: rideType.name,
        slug: rideType.slug,
        description: rideType.description,
        icon: undefined,
        passengerCapacity: rideType.passengerCapacity,
        luggageCapacity: rideType.luggageCapacity,
        features: rideType.features.join(', '),
        basePrice: rideType.pricingRule.basePrice,
        pricePerKm: rideType.pricingRule.pricePerKm,
        minimumPrice: rideType.pricingRule.minimumPrice,
        airportSurcharge: rideType.pricingRule.airportSurcharge,
        nightSurcharge: rideType.pricingRule.nightSurcharge,
        waitFeePer15: rideType.pricingRule.waitFeePer15,
        meetAndGreetFee: rideType.pricingRule.meetAndGreetFee,
        extraLuggageFeePerBag: rideType.pricingRule.extraLuggageFeePerBag,
        currency: rideType.pricingRule.currency,
        sortOrder: rideType.sortOrder,
        isPopular: rideType.isPopular,
        isActive: rideType.isActive,
      })
    } else {
      setForm({ ...DEFAULT_FORM })
    }
    setModalOpen(true)
  }

  async function saveRideType() {
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        description: form.description,
        icon: form.icon,
        passengerCapacity: form.passengerCapacity,
        luggageCapacity: form.luggageCapacity,
        features: form.features.split(',').map(f => f.trim()).filter(Boolean),
        sortOrder: form.sortOrder,
        isPopular: form.isPopular,
        isActive: form.isActive,
        pricingRule: {
          basePrice: form.basePrice,
          pricePerKm: form.pricePerKm,
          minimumPrice: form.minimumPrice,
          airportSurcharge: form.airportSurcharge,
          nightSurcharge: form.nightSurcharge,
          waitFeePer15: form.waitFeePer15,
          meetAndGreetFee: form.meetAndGreetFee,
          extraLuggageFeePerBag: form.extraLuggageFeePerBag,
          currency: form.currency,
        },
      }

      const method = form._id ? 'PUT' : 'POST'
      const path = form._id ? `/api/ride-types/${form._id}` : '/api/ride-types'
      const res = await apiFetch(path, {
        method,
        body: JSON.stringify(payload),
      })

      if (!res.success) throw new Error(res.message ?? 'Failed to save ride type.')

      await loadRideTypes()
      setModalOpen(false)
      setSuccess(form._id ? 'Ride type updated' : 'Ride type created')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save ride type.')
    } finally {
      setSaving(false)
    }
  }

  async function removeRideType(id: string) {
    if (!confirm('Delete this ride type?')) return
    try {
      setError(null)
      const res = await apiFetch(`/api/ride-types/${id}`, { method: 'DELETE' })
      if (!res.success) throw new Error(res.message ?? 'Failed to delete ride type.')
      await loadRideTypes()
      setSuccess('Ride type deleted')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete ride type.')
    }
  }

  async function handleGlobalSurge(multiplier: number) {
    if (!confirm(`Apply ${multiplier}x Global Surge to all ride types? Original prices will be backed up.`)) return
    setSurging(true)
    setError(null)
    try {
       const res = await apiFetch('/api/pricing/global-surge', {
         method: 'POST',
         body: JSON.stringify({ multiplier })
       })
       if (!res.success) throw new Error(res.message)
       setSuccess(`Global surge of ${multiplier}x applied successfully.`)
       await loadRideTypes()
    } catch (err) {
       setError(err instanceof Error ? err.message : 'Surge failed')
    } finally {
       setSurging(false)
    }
  }

  async function handleRevertSurge() {
    if (!confirm('Revert all prices to their original state?')) return
    setSurging(true)
    setError(null)
    try {
       const res = await apiFetch('/api/pricing/global-surge', { method: 'DELETE' })
       if (!res.success) throw new Error(res.message)
       setSuccess('All prices restored to normal.')
       await loadRideTypes()
    } catch (err) {
       setError(err instanceof Error ? err.message : 'Revert failed')
    } finally {
       setSurging(false)
    }
  }

  const columns: Column<RideTypeRow>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Ride Type',
      render: row => (
        <div>
          <p className="text-sand font-medium">{row.name}</p>
          <p className="text-sand/40 text-xs">{row.slug}</p>
        </div>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: row => <p className="text-sand/60 text-sm">{row.description}</p>,
    },
    {
      key: 'pricing',
      label: 'Pricing Strategy',
      render: row => {
        const isPremium = row.pricingRule.basePrice > 100 || row.pricingRule.pricePerKm > 5
        const isValue = row.pricingRule.minimumPrice < 100
        return (
          <div className="text-sm text-sand/70 space-y-1.5">
            <div className="flex items-center gap-2">
              <p className="font-bold text-sand">Base {row.pricingRule.currency} {row.pricingRule.basePrice}</p>
              {isPremium && <span className="text-[9px] bg-amber-500/10 text-amber-500 px-1 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-widest">Premium</span>}
              {isValue && <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-1 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-widest">Value</span>}
            </div>
            <p className="text-xs opacity-60">Km Rate: {row.pricingRule.pricePerKm} | Min: {row.pricingRule.minimumPrice}</p>
            <div className="flex gap-1.5 overflow-hidden">
               {row.pricingRule.airportSurcharge > 0 && <span className="text-[8px] text-gold/40 border border-gold/10 px-1 rounded">✈️ +{row.pricingRule.airportSurcharge}</span>}
               {row.pricingRule.nightSurcharge > 0 && <span className="text-[8px] text-indigo-400/40 border border-indigo-400/10 px-1 rounded">🌙 +{row.pricingRule.nightSurcharge}</span>}
            </div>
          </div>
        )
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: row => (
        <span className={`badge-${row.isActive ? 'active' : 'inactive'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: row => (
        <div className="flex gap-2" onClick={event => event.stopPropagation()}>
          <button className="btn-secondary text-xs py-1.5 px-3" onClick={() => openForm(row)}>Edit</button>
          <button className="btn-danger text-xs py-1.5 px-3" onClick={() => removeRideType(row._id)}>Delete</button>
        </div>
      ),
    },
  ], [])

  const activeCount = rideTypes.filter(r => r.isActive).length
  const avgBasePrice = rideTypes.length ? (rideTypes.reduce((s, r) => s + r.pricingRule.basePrice, 0) / rideTypes.length).toFixed(0) : '0'

  const stats: StatCard[] = [
    { label: 'Total Types', value: rideTypes.length, color: 'gold',  icon: '🚗' },
    { label: 'Active',      value: activeCount,      color: 'green', icon: '🟢' },
    { label: 'Avg Base',    value: `AED ${avgBasePrice}`, color: 'blue',  icon: '💰' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
            Pricing Control
          </p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Ride Types & Pricing</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
            Define ride types, vehicle limits, and pricing rules used by the booking flows.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {isSurgeActive && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 mr-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Global Surge Active</span>
                <button 
                  onClick={handleRevertSurge}
                  disabled={surging}
                  className="ml-2 text-[9px] text-amber-500/60 hover:text-amber-500 font-bold uppercase underline underline-offset-4 decoration-amber-500/30"
                >
                  {surging ? 'Reverting...' : 'Revert All'}
                </button>
              </div>
            )}
            
            <button 
              className={`btn-secondary py-2 px-5 flex items-center gap-2 border-indigo-500/20 hover:border-indigo-500/40 relative overflow-hidden group
                ${surging ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => handleGlobalSurge(1.05)}
              disabled={surging}
            >
              <div className="absolute inset-0 bg-indigo-500/5 translate-y-full group-hover:translate-y-0 transition-transform" />
              <span className="text-indigo-400 relative z-10">{surging ? '⏳' : '⚡'}</span>
              <span className="relative z-10">Global Surge (5%)</span>
            </button>
          </div>

          <button className="btn-primary py-2 px-5" onClick={() => openForm()} disabled={surging}>
            Add Ride Type
          </button>
        </div>
      </div>

      {error ? (
        <div className="glass rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-300/90">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="glass rounded-xl border border-emerald-400/20 px-4 py-3 text-sm text-emerald-200/90">
          {success}
        </div>
      ) : null}

      <DataTable
        columns={columns}
        data={rideTypes}
        loading={loading}
        error={error}
        emptyMessage="No ride types defined."
        emptyIcon="🚗"
        stats={stats}
        csvFilename="ride-types"
        onRefresh={loadRideTypes}
        title="Fleet — Pricing Rules"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form._id ? 'Strategy: Update Ride Type' : 'Strategy: New Ride Type'}
        size="xl"
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Main Form Fields */}
          <div className="space-y-6">
            <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-4 border-b border-gold/10 pb-2">Identification & Capacity</p>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Display Name</span>
                  <input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} className="input-field" placeholder="Premier Luxury" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Slug / ID</span>
                  <input value={form.slug} onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))} className="input-field" placeholder="luxury-suv" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Passenger Capacity</span>
                  <input type="number" min={1} value={form.passengerCapacity} onChange={e => setForm(prev => ({ ...prev, passengerCapacity: Number(e.target.value) }))} className="input-field" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Luggage Capacity</span>
                  <input type="number" min={0} value={form.luggageCapacity} onChange={e => setForm(prev => ({ ...prev, luggageCapacity: Number(e.target.value) }))} className="input-field" />
                </label>
              </div>
            </div>

            <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-4 border-b border-gold/10 pb-2">Base Pricing Rules</p>
              <div className="grid gap-4 lg:grid-cols-3">
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Base Pickup ({form.currency})</span>
                  <input type="number" min={0} value={form.basePrice} onChange={e => setForm(prev => ({ ...prev, basePrice: Number(e.target.value) }))} className="input-field border-gold/30 hover:border-gold/50 bg-gold/5" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Rate per KM</span>
                  <input type="number" min={0} value={form.pricePerKm} onChange={e => setForm(prev => ({ ...prev, pricePerKm: Number(e.target.value) }))} className="input-field border-gold/30 hover:border-gold/50 bg-gold/5" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Minimum Trip Charge</span>
                  <input type="number" min={0} value={form.minimumPrice} onChange={e => setForm(prev => ({ ...prev, minimumPrice: Number(e.target.value) }))} className="input-field" />
                </label>
              </div>
            </div>

            <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-4 border-b border-gold/10 pb-2">Operational Surcharges</p>
              <div className="grid gap-4 lg:grid-cols-3">
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Airport Lift Fee</span>
                  <input type="number" min={0} value={form.airportSurcharge} onChange={e => setForm(prev => ({ ...prev, airportSurcharge: Number(e.target.value) }))} className="input-field" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Nighttime Premium</span>
                  <input type="number" min={0} value={form.nightSurcharge} onChange={e => setForm(prev => ({ ...prev, nightSurcharge: Number(e.target.value) }))} className="input-field" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Meet & Greet Service</span>
                  <input type="number" min={0} value={form.meetAndGreetFee} onChange={e => setForm(prev => ({ ...prev, meetAndGreetFee: Number(e.target.value) }))} className="input-field" />
                </label>
              </div>
            </div>

            <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-4 border-b border-gold/10 pb-2">Wait Times & Extras</p>
              <div className="grid gap-4 lg:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Waiting Fee (per 15 min)</span>
                  <input type="number" min={0} value={form.waitFeePer15} onChange={e => setForm(prev => ({ ...prev, waitFeePer15: Number(e.target.value) }))} className="input-field" />
                </label>
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Extra Luggage (per bag)</span>
                  <input type="number" min={0} value={form.extraLuggageFeePerBag} onChange={e => setForm(prev => ({ ...prev, extraLuggageFeePerBag: Number(e.target.value) }))} className="input-field" />
                </label>
              </div>
            </div>

            <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mb-4 border-b border-gold/10 pb-2">Marketing & Controls</p>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Sort Weight (Order)</span>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(prev => ({ ...prev, sortOrder: Number(e.target.value) }))} className="input-field" />
                </label>
                <div className="flex items-center gap-4 h-full pt-4">
                  <label className="flex items-center gap-3 text-sm cursor-pointer group">
                    <input type="checkbox" checked={form.isPopular} onChange={e => setForm(prev => ({ ...prev, isPopular: e.target.checked }))} className="w-5 h-5 accent-gold" />
                    <span className="text-sand/80 group-hover:text-sand transition-colors italic">Promote as Popular Choice</span>
                  </label>
                  <label className="flex items-center gap-3 text-sm cursor-pointer group">
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))} className="w-5 h-5 accent-emerald-500" />
                    <span className="text-sand/80 group-hover:text-sand transition-colors">Enabled for Booking</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Strategic Insight Sidebar */}
          <div className="space-y-6">
            <PriceSimulator form={form} />
            
            <div className="glass rounded-xl p-4 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-sand/40">Quick Tips</p>
              <div className="text-[11px] text-sand/60 space-y-3 leading-relaxed">
                <p>• <span className="text-gold">Airport Surcharge</span> is typically 20-50 AED for premium cars in Dubai.</p>
                <p>• <span className="text-gold">Wait Fee</span> ensures profitability during long pickup windows.</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-white/5">
              <button onClick={saveRideType} className="btn-primary py-3 flex items-center justify-center gap-2 group" disabled={saving}>
                {saving ? 'Processing...' : (
                   <>
                     <span>{form._id ? 'Update Strategy' : 'Deploy Ride Type'}</span>
                     <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                   </>
                )}
              </button>
              <button onClick={() => setModalOpen(false)} className="btn-secondary py-3" disabled={saving}>
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
