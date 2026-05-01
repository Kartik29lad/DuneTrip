'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  ChevronLeft, 
  Save, 
  Trash2, 
  Car, 
  DollarSign, 
  Layout, 
  FileText, 
  Search,
  Plus,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  Users
} from 'lucide-react'
import { Input, SelectField } from '@dunetrip/ui'

function Toggle({ label, description, checked, onChange }: { label: string, description: string, checked: boolean, onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/5 rounded-3xl hover:border-gold/20 transition-all">
      <div className="space-y-1">
        <p className="text-sm font-bold text-sand-light">{label}</p>
        <p className="text-[11px] text-sand/40">{description}</p>
      </div>
      <button 
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 ${checked ? 'bg-gold' : 'bg-white/10'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${checked ? 'left-7 shadow-lg' : 'left-1'}`} />
      </button>
    </div>
  )
}

// --- Components ───

function SettingsNav({ sections, activeId, onSelect }: { sections: any[], activeId: string, onSelect: (id: string) => void }) {
  return (
    <nav className="flex flex-col gap-1 w-full md:w-64 flex-shrink-0">
      {sections.map(s => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          className={`flex flex-col items-start px-4 py-3 rounded-2xl transition-all duration-300 ${
            activeId === s.id 
              ? 'bg-gold/15 border border-gold/20 text-gold shadow-lg shadow-gold/5' 
              : 'hover:bg-white/5 border border-transparent text-sand/40 hover:text-sand/70'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{s.label}</span>
          <span className="text-[10px] opacity-40 italic mt-0.5">{s.description}</span>
        </button>
      ))}
    </nav>
  )
}

function SettingsCard({ id, eyebrow, title, children, isActive }: { id: string, eyebrow: string, title: string, children: React.ReactNode, isActive: boolean }) {
  if (!isActive) return null
  return (
    <div id={id} className="animate-fadeUp card-luxury p-8 md:p-12 space-y-10 min-h-[600px]">
      <div className="space-y-2 border-b border-gold/10 pb-8">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gold/60">{eyebrow}</p>
        <h2 className="font-display text-4xl text-sand-light capitalize">{title}</h2>
      </div>
      <div className="space-y-8">
        {children}
      </div>
    </div>
  )
}

function SectionBuilder({ sections, onChange }: { sections: any[], onChange: (secs: any[]) => void }) {
  const add = () => onChange([...sections, { title: '', content: '', image: '' }])
  const remove = (i: number) => onChange(sections.filter((_, idx) => idx !== i))
  const update = (i: number, field: string, val: string) => {
    const next = [...sections]
    next[i] = { ...next[i], [field]: val }
    onChange(next)
  }

  return (
    <div className="space-y-6">
      {sections.map((s, i) => (
        <div key={i} className="group relative p-6 bg-navy-mid/20 rounded-3xl border border-white/5 hover:border-gold/20 transition-all">
          <button onClick={() => remove(i)} className="absolute -top-2 -right-2 w-8 h-8 flex items-center justify-center bg-red-500/20 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all border border-red-500/30">
            <Trash2 className="w-4 h-4" />
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Input label="Section Title" value={s.title} onChange={e => update(i, 'title', e.target.value)} />
              <textarea 
                className="input-field min-h-[140px] text-sm leading-relaxed" 
                placeholder="Section Content..." 
                value={s.content} 
                onChange={e => update(i, 'content', e.target.value)} 
              />
            </div>
            <div className="space-y-4">
               <Input label="Image URL" value={s.image} onChange={e => update(i, 'image', e.target.value)} />
               {s.image && <img src={s.image} className="w-full h-40 object-cover rounded-2xl border border-white/5" alt="" />}
            </div>
          </div>
        </div>
      ))}
      <button onClick={add} className="w-full py-4 border-2 border-dashed border-gold/10 rounded-3xl text-gold/40 font-bold hover:bg-gold/5 transition-all text-xs uppercase tracking-widest">
         + Add Editorial Section
      </button>
    </div>
  )
}

function ArrayFieldEditor({ label, items, onChange, fields, newItemTemplate }: { label: string, items: any[], onChange: (items: any[]) => void, fields: any[], newItemTemplate: any }) {
  const add = () => onChange([...items, { ...newItemTemplate }])
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx))
  const update = (idx: number, key: string, val: any) => {
    const next = [...items]
    next[idx] = { ...next[idx], [key]: val }
    onChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-gold/50">{label}</label>
        <button onClick={add} className="p-1 px-3 bg-gold/10 hover:bg-gold/20 text-gold rounded-full text-[10px] font-bold flex items-center gap-2 transition-all">
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex flex-wrap md:flex-nowrap items-end gap-3 p-4 bg-white/2 backdrop-blur-sm rounded-2xl border border-white/5 group">
            {fields.map(f => (
              <div key={f.key} className="flex-1 min-w-[120px]">
                <Input 
                  label={f.label} 
                  value={item[f.key] || ''} 
                  onChange={e => update(i, f.key, e.target.value)} 
                  placeholder={f.placeholder}
                />
              </div>
            ))}
            <button onClick={() => remove(i)} className="mb-2 p-2.5 text-red-400/30 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- Main Page ───

const NAV_SECTIONS = [
  { id: 'summary',   label: 'Summary',    description: 'Capacities & Tiers' },
  { id: 'pricing',   label: 'Pricing',    description: 'Base Rules & Fees' },
  { id: 'fleet',     label: 'Fleet',      description: 'Assigned Vehicles' },
  { id: 'content',   label: 'Content',    description: 'Story & Branding' },
  { id: 'media',      label: 'Media',       description: 'Visual Identity' },
  { id: 'meta',      label: 'Meta',       description: 'SEO & status' },
]

async function safeJson(res: Response) {
  try {
    const text = await res.text()
    return text ? JSON.parse(text) : {}
  } catch (e) {
    return {}
  }
}

const EMPTY = {
  name: '',
  slug: '',
  description: '',
  icon: '',
  coverImage: '',
  images: [] as string[],
  passengerCapacity: 4,
  luggageCapacity: 3,
  features: [] as string[],
  pricingRule: {
    basePrice: 50,
    pricePerKm: 3,
    minimumPrice: 80,
    airportSurcharge: 20,
    nightSurcharge: 15,
    waitFeePer15: 25,
    meetAndGreetFee: 40,
    extraLuggageFeePerBag: 10,
    currency: 'AED'
  },
  sections: [] as any[],
  isPopular: false,
  isActive: true,
  sortOrder: 0
}

export default function RideTypeEditor() {
  const { id: rideTypeId } = useParams<{ id: string }>()
  const router = useRouter()
  const [activeId, setActiveId] = useState('summary')
  const [loading, setLoading] = useState(rideTypeId !== 'new')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [fleet, setFleet] = useState<any[]>([])
  const [notice, setNotice] = useState<{ type: 'success'|'error', msg: string } | null>(null)

  const fetchRideType = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/ride-types/${id}`, { credentials: 'include' })
    const json = await safeJson(res)
    if (json.data) {
      setForm({
        ...EMPTY,
        ...json.data,
        features: json.data.features ?? [],
        sections: json.data.sections ?? []
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (rideTypeId !== 'new') {
      fetchRideType(rideTypeId)
      fetchfleet(rideTypeId)
    }
  }, [rideTypeId, fetchRideType])

  const fetchfleet = async (id: string) => {
    try {
      const res = await fetch(`/api/vehicles?limit=100`, { credentials: 'include' })
      const json = await safeJson(res)
      if (json.data) {
        setFleet(json.data.filter((v: any) => (typeof v.rideTypeId === 'object' ? v.rideTypeId._id : v.rideTypeId) === id))
      }
    } catch {}
  }

  const onSave = async () => {
    setSaving(true)
    setNotice(null)
    try {
      const method = rideTypeId === 'new' ? 'POST' : 'PUT'
      const endpoint = rideTypeId === 'new' ? '/api/admin/ride-types' : `/api/admin/ride-types/${rideTypeId}`
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const json = await safeJson(res)
      if (res.ok) {
        setNotice({ type: 'success', msg: 'Fleet category updated successfully.' })
        if (rideTypeId === 'new' && json.data?._id) {
          router.push(`/ride-types/${json.data._id}`)
        }
      } else {
        throw new Error(json.message || 'Save failed')
      }
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="h-96 flex items-center justify-center text-sand/20 animate-pulse">Initializing tier editor...</div>

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32">
       {/* Header */}
       <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-4">
          <button onClick={() => router.push('/ride-types')} className="flex items-center gap-2 text-sand/40 hover:text-gold transition-colors group">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back to Categories</span>
          </button>
          <div className="flex items-center gap-4">
            <h1 className="font-display text-5xl text-sand-light capitalize">{form.name || 'New Category'}</h1>
            {form.isPopular && <Star className="w-6 h-6 text-gold fill-current" />}
          </div>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={onSave} disabled={saving} className="btn-primary min-w-[160px]">
             {saving ? <Clock className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
             <span>{rideTypeId === 'new' ? 'Create Tier' : 'Save Changes'}</span>
           </button>
        </div>
      </header>

      {notice && (
        <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-fadeDown ${
          notice.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
        }`}>
          {notice.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{notice.msg}</span>
        </div>
      )}

      {/* Workspace */}
      <div className="flex flex-col md:flex-row gap-12 items-start">
        <SettingsNav sections={NAV_SECTIONS} activeId={activeId} onSelect={setActiveId} />

        <div className="flex-1 w-full max-w-4xl">
          {/* Summary Tab */}
          <SettingsCard id="summary" eyebrow="Core Identity" title="Tier Configuration" isActive={activeId === 'summary'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Input label="Display Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') })} placeholder="e.g. First Class Platinum" />
              <Input label="Slug (URL Path)" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="first-class-platinum" />
              <div className="grid grid-cols-2 gap-4">
                 <Input label="Pax Capacity" type="number" value={form.passengerCapacity} onChange={e => setForm({ ...form, passengerCapacity: parseInt(e.target.value) })} />
                 <Input label="Luggage Capacity" type="number" value={form.luggageCapacity} onChange={e => setForm({ ...form, luggageCapacity: parseInt(e.target.value) })} />
              </div>
              <Input label="Sort Order" type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: parseInt(e.target.value) })} />
            </div>
            <div>
              <label className="label-sm">Class Features (Comma Seperated)</label>
              <textarea 
                className="input-field min-h-[100px] text-sm" 
                value={form.features.join(', ')} 
                onChange={e => setForm({ ...form, features: e.target.value.split(',').map(f => f.trim()).filter(Boolean) })}
                placeholder="WiFi, Premium Water, Champagne, On-board WiFi..."
              />
            </div>
          </SettingsCard>

          {/* Pricing Tab */}
          <SettingsCard id="pricing" eyebrow="Revenue Rules" title="Pricing Engine" isActive={activeId === 'pricing'}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Currency" value={form.pricingRule.currency} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, currency: e.target.value }})} />
              <Input label="Base Price (AED)" type="number" value={form.pricingRule.basePrice} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, basePrice: parseFloat(e.target.value) }})} />
              <Input label="Min Price (AED)" type="number" value={form.pricingRule.minimumPrice} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, minimumPrice: parseFloat(e.target.value) }})} />
              <Input label="Price per KM (AED)" type="number" value={form.pricingRule.pricePerKm} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, pricePerKm: parseFloat(e.target.value) }})} />
              <Input label="Airport Fee (AED)" type="number" value={form.pricingRule.airportSurcharge} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, airportSurcharge: parseFloat(e.target.value) }})} />
              <Input label="Night Fee (AED)" type="number" value={form.pricingRule.nightSurcharge} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, nightSurcharge: parseFloat(e.target.value) }})} />
              <Input label="Wait Fee (15m)" type="number" value={form.pricingRule.waitFeePer15} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, waitFeePer15: parseFloat(e.target.value) }})} />
              <Input label="Meet & Greet (AED)" type="number" value={form.pricingRule.meetAndGreetFee} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, meetAndGreetFee: parseFloat(e.target.value) }})} />
              <Input label="Extra Bag Fee (AED)" type="number" value={form.pricingRule.extraLuggageFeePerBag} onChange={e => setForm({ ...form, pricingRule: { ...form.pricingRule, extraLuggageFeePerBag: parseFloat(e.target.value) }})} />
            </div>
          </SettingsCard>

          {/* Fleet Tab */}
          <SettingsCard id="fleet" eyebrow="Active Inventory" title="Assigned Vehicles" isActive={activeId === 'fleet'}>
            <div className="space-y-6">
              {fleet.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-gold/10 rounded-[2.5rem] bg-gold/5">
                  <Car className="w-12 h-12 text-gold/20 mb-4" />
                  <p className="text-sand/40 text-sm italic font-medium">No vehicles currently assigned to this category.</p>
                  <button onClick={() => router.push('/vehicles/new')} className="mt-6 text-[10px] font-black uppercase tracking-widest text-gold hover:text-sand-light transition-all">
                    + Register New Vehicle
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {fleet.map(v => (
                    <div key={v._id} className="group p-5 bg-white/[0.03] border border-white/5 rounded-3xl hover:border-gold/30 transition-all flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-navy flex items-center justify-center border border-gold/10 group-hover:bg-gold/10 transition-colors shadow-lg">
                          {v.images?.[0] ? <img src={v.images[0]} className="w-full h-full object-cover rounded-2xl" /> : <Car className="w-6 h-6 text-gold/40" />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-sand-light">{v.year} {v.make} {v.model}</p>
                          <p className="text-[10px] text-sand/30 font-mono tracking-tighter uppercase">{v.plateNumber}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${v.isActive ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-red-500/30'}`} />
                        <button onClick={() => router.push(`/vehicles/${v._id}`)} className="text-[9px] font-black uppercase tracking-widest text-sand/20 hover:text-gold opacity-0 group-hover:opacity-100 transition-all">
                          Manage Unit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SettingsCard>

          {/* Content Tab */}
          <SettingsCard id="content" eyebrow="Storytelling" title="Editorial Content" isActive={activeId === 'content'}>
             <div className="space-y-8">
               <div>
                  <label className="label-sm">Primary Description</label>
                  <textarea 
                    className="input-field min-h-[160px] leading-relaxed" 
                    value={form.description} 
                    onChange={e => setForm({ ...form, description: e.target.value })} 
                    placeholder="Describe this fleet tier for your customers..."
                  />
               </div>
               <div className="divider-gold" />
               <SectionBuilder 
                 sections={form.sections} 
                 onChange={secs => setForm({ ...form, sections: secs })} 
               />
             </div>
          </SettingsCard>

          {/* Media Tab */}
          <SettingsCard id="media" eyebrow="Visual Identity" title="Imagery & Gallery" isActive={activeId === 'media'}>
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Input label="Cover Image" value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })} />
                    {form.coverImage && <img src={form.coverImage} className="w-full h-48 object-cover rounded-3xl border border-gold/10" alt="" />}
                  </div>
                   <div className="space-y-4">
                    <Input label="Category Icon URL" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} />
                    {form.icon && <img src={form.icon} className="w-16 h-16 object-contain" alt="" />}
                  </div>
                </div>
                <div>
                   <label className="label-sm">Gallery Images (JSON Array or Comma Separated)</label>
                   <textarea 
                      className="input-field min-h-[100px] text-xs font-mono" 
                      value={form.images.join(', ')} 
                      onChange={e => setForm({ ...form, images: e.target.value.split(',').map(f => f.trim()).filter(Boolean) })}
                   />
                </div>
              </div>
          </SettingsCard>

          {/* Meta Tab */}
          <SettingsCard id="meta" eyebrow="Publishing" title="Status & Settings" isActive={activeId === 'meta'}>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-8">
                 <Toggle label="Active Service Tier" description="Making this tier invisible hides it from the booking page." checked={form.isActive} onChange={v => setForm({ ...form, isActive: v })} />
                 <Toggle label="Popular Selection" description="Adds high-fidelity highlighting to this tier in lists." checked={form.isPopular} onChange={v => setForm({ ...form, isPopular: v })} />
               </div>
               {rideTypeId !== 'new' && (
                 <div className="p-8 bg-red-500/5 border border-red-500/10 rounded-3xl space-y-4">
                    <h4 className="text-red-500 font-bold text-sm uppercase tracking-widest">Delete Category</h4>
                    <p className="text-sand/40 text-xs leading-relaxed">Warning: Deleting a categories is permanent. Existing fleet vehicles may lose their pricing associations.</p>
                    <button className="flex items-center gap-2 text-red-500/60 hover:text-red-500 transition-all font-bold text-[10px] uppercase tracking-widest">
                       <Trash2 className="w-4 h-4" /> Delete Tier Permanent
                    </button>
                 </div>
               )}
             </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  )
}
