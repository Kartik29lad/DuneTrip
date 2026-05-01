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

interface Coupon {
  _id: string
  code: string
  discountType: 'percentage' | 'flat'
  discountValue: number
  expiryDate?: string
  maxUses?: number
  usedCount: number
  isActive: boolean
  description?: string
  createdAt: string
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [activePreset, setActivePreset] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 10,
    expiryDate: '',
    maxUses: '',
    description: '',
  })

  const FILTER_PRESETS: FilterPreset[] = [
    { label: 'All', key: 'all' },
    { label: '🟢 Active', key: 'active' },
    { label: '🔴 Inactive', key: 'inactive' },
    { label: '⌛ Expired', key: 'expired' },
  ]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch(`/api/admin/coupons`)
      if (res.success) {
        let filtered = res.data ?? []
        if (activePreset === 'active') filtered = filtered.filter((c: Coupon) => c.isActive)
        if (activePreset === 'inactive') filtered = filtered.filter((c: Coupon) => !c.isActive)
        if (activePreset === 'expired') filtered = filtered.filter((c: Coupon) => c.expiryDate && new Date(c.expiryDate) < new Date())
        
        setCoupons(filtered)
      } else { setError('Failed to load') }
    } catch { setError('Connection error') }
    finally { setLoading(false) }
  }, [activePreset])

  useEffect(() => { load() }, [load])

  async function handleToggleActive(coupon: Coupon) {
    const res = await apiFetch(`/api/admin/coupons`, {
      method: 'PATCH',
      body: JSON.stringify({ id: coupon._id, isActive: !coupon.isActive })
    })
    if (res.success) load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this coupon?')) return
    const res = await apiFetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' })
    if (res.success) {
      alert('Coupon deleted')
      load()
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          maxUses: formData.maxUses ? Number(formData.maxUses) : undefined,
          discountValue: Number(formData.discountValue),
        })
      })
      if (res.success) {
        alert('Coupon created successfully')
        setIsModalOpen(false)
        setFormData({ code: '', discountType: 'percentage', discountValue: 10, expiryDate: '', maxUses: '', description: '' })
        load()
      } else {
        alert(res.message || 'Validation failed')
      }
    } catch { alert('Failed to create coupon') }
    finally { setLoading(false) }
  }

  const COLUMNS: Column<Coupon>[] = [
    {
      key: 'code', label: 'Code',
      render: r => (
        <span className="font-mono font-bold text-gold tracking-widest uppercase">{r.code}</span>
      ),
    },
    {
      key: 'type', label: 'Discount',
      render: r => (
        <span className="text-sand/80">
          {r.discountType === 'percentage' ? `${r.discountValue}% Off` : `AED ${r.discountValue} Off`}
        </span>
      ),
    },
    {
      key: 'usage', label: 'Usage',
      render: r => (
        <div>
          <p className="text-sm text-sand/70">{r.usedCount} {r.maxUses ? `/ ${r.maxUses}` : 'uses'}</p>
          {r.maxUses && (
            <div className="w-20 h-1 bg-navy-light rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-gold" 
                style={{ width: `${Math.min(100, (r.usedCount / r.maxUses) * 100)}%` }}
              />
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'expiry', label: 'Expiry',
      render: r => (
        <span className={r.expiryDate && new Date(r.expiryDate) < new Date() ? 'text-rose-400' : 'text-sand/40'}>
          {r.expiryDate ? new Date(r.expiryDate).toLocaleDateString() : 'Never'}
        </span>
      ),
    },
    {
      key: 'status', label: 'Status',
      render: r => (
        <span className={r.isActive ? 'badge-active' : 'badge-inactive'}>
          {r.isActive ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'actions', label: '',
      render: r => (
        <div className="flex gap-2">
          <button onClick={() => handleToggleActive(r)} className="btn-secondary text-xs py-1 px-3">
            {r.isActive ? 'Disable' : 'Enable'}
          </button>
          <button onClick={() => handleDelete(r._id)} className="btn-danger text-xs py-1 px-3">Delete</button>
        </div>
      ),
    },
  ]

  const stats: StatCard[] = [
    { label: 'Total Coupons', value: coupons.length, color: 'gold', icon: '🎟️' },
    { label: 'Active', value: coupons.filter(c => c.isActive).length, color: 'green', icon: '🟢' },
    { label: 'Total Used', value: coupons.reduce((acc, c) => acc + c.usedCount, 0), color: 'orange', icon: '📈' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>Marketing</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Promo Coupons</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>Create and manage discount codes for your guests</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary py-3 px-6">
          + Create Coupon
        </button>
      </div>

      <DataTable
        columns={COLUMNS}
        data={coupons}
        loading={loading}
        error={error}
        emptyMessage="No coupons found"
        emptyIcon="🎟️"
        total={coupons.length}
        page={page}
        onPageChange={setPage}
        limit={20}
        stats={stats}
        filterPresets={FILTER_PRESETS}
        activePreset={activePreset}
        onPresetChange={setActivePreset}
        title="Coupon Inventory"
        renderGridItem={(c) => (
          <div className={`card-luxury p-0 overflow-hidden flex flex-col h-full group transition-all duration-300 ${!c.isActive ? 'opacity-60 grayscale' : ''}`}>
             {/* Ticket Header */}
             <div className="bg-gold p-6 flex flex-col items-center justify-center text-navy-dark relative">
                <div className="absolute top-0 left-0 w-4 h-4 bg-navy-dark rounded-br-full -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute top-0 right-0 w-4 h-4 bg-navy-dark rounded-bl-full translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-4 h-4 bg-navy-dark rounded-tr-full -translate-x-1/2 translate-y-1/2" />
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-navy-dark rounded-tl-full translate-x-1/2 translate-y-1/2" />
                
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-1 opacity-60">Promo Coupon</p>
                <h3 className="text-3xl font-display font-black tracking-widest break-all text-center">{c.code}</h3>
             </div>

             {/* Ticket Body */}
             <div className="p-6 flex-1 flex flex-col space-y-5">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Offer</p>
                    <p className="text-lg font-display text-sand-light">
                      {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `AED ${c.discountValue} OFF`}
                    </p>
                  </div>
                  <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    !c.isActive ? 'bg-white/5 text-sand/20' : 
                    (c.expiryDate && new Date(c.expiryDate) < new Date()) ? 'bg-rose-500/20 text-rose-400' : 
                    'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {!c.isActive ? 'Disabled' : (c.expiryDate && new Date(c.expiryDate) < new Date()) ? 'Expired' : 'Active'}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-bold">
                    <span className="text-sand/30">Usage Progress</span>
                    <span className="text-sand/60">{c.usedCount} {c.maxUses ? `/ ${c.maxUses}` : 'Uses'}</span>
                  </div>
                  {c.maxUses ? (
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gold/50" style={{ width: `${Math.min(100, (c.usedCount / c.maxUses) * 100)}%` }} />
                    </div>
                  ) : (
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gold/20" style={{ width: '100%' }} />
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/5 mt-auto flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[9px] uppercase tracking-widest text-sand/20 font-bold">Expires</p>
                    <p className="text-[11px] font-bold text-sand/40">
                       {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleToggleActive(c)} 
                      className={`p-2 rounded-lg transition-all ${c.isActive ? 'bg-white/5 text-sand/40 hover:bg-white/10' : 'bg-gold/10 text-gold hover:bg-gold hover:text-navy-dark'}`}
                      title={c.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {c.isActive ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      )}
                    </button>
                    <button 
                      onClick={() => handleDelete(c._id)} 
                      className="p-2 rounded-lg bg-white/5 text-sand/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                      title="Delete"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
             </div>
          </div>
        )}
      />

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative glass-dark rounded-xl2 border border-gold/20 p-8 w-full max-w-lg shadow-gold animate-fadeUp">
            <h2 className="font-display text-3xl text-sand mb-6">New Promo Code</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Code</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. SUMMER25" 
                    className="input-field uppercase"
                    value={formData.code}
                    onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  />
                </div>
                <div>
                  <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Type</label>
                  <select 
                    className="input-field"
                    value={formData.discountType}
                    onChange={e => setFormData({...formData, discountType: e.target.value as any})}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (AED)</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold text-gold">Value</label>
                  <input 
                    required 
                    type="number" 
                    className="input-field" 
                    value={formData.discountValue}
                    onChange={e => setFormData({...formData, discountValue: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Max Uses</label>
                  <input 
                    type="number" 
                    placeholder="Infinite if empty" 
                    className="input-field"
                    value={formData.maxUses}
                    onChange={e => setFormData({...formData, maxUses: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Expiry Date</label>
                <input 
                  type="date" 
                  className="input-field"
                  value={formData.expiryDate}
                  onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Description</label>
                <textarea 
                  rows={2} 
                  className="input-field resize-none" 
                  placeholder="Internal note..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1 py-3">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">Create Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
