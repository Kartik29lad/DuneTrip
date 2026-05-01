'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  ChevronLeft, 
  Save, 
  Trash2, 
  User, 
  ShieldCheck, 
  Car, 
  Star, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  TrendingUp,
  MapPin,
  Phone,
  Mail,
  Award
} from 'lucide-react'
import { Input, SelectField } from '@dunetrip/ui'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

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

// --- Main Page ───

const NAV_SECTIONS = [
  { id: 'summary',     label: 'Summary',      description: 'Activity & Stats' },
  { id: 'personal',    label: 'Personal',     description: 'Contact & ID' },
  { id: 'compliance',  label: 'Compliance',   description: 'License & Health' },
  { id: 'assignment',  label: 'Fleet',        description: 'Vehicle Tracking' },
  { id: 'performance', label: 'Metrics',      description: 'Service Scores' },
]


const EMPTY = {
  name: '',
  email: '',
  phone: '',
  nationalityCode: 'AE',
  licenseNumber: '',
  licenseExpiry: '',
  isVerified: false,
  isAvailable: true,
  status: 'online',
  rating: 5,
  totalTrips: 0,
  vehicleId: null as any,
  performance: {
    acceptanceRate: 100,
    onTimeRate: 100,
  }
}


async function safeJson(res: Response) {
  try {
    const text = await res.text()
    return text ? JSON.parse(text) : {}
  } catch (e) {
    return {}
  }
}

export default function DriverEditor() {
  const { id: driverId } = useParams<{ id: string }>()
  const router = useRouter()
  const [activeId, setActiveId] = useState('summary')
  const [loading, setLoading] = useState(driverId !== 'new')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [vehicles, setVehicles] = useState<any[]>([])
  const [notice, setNotice] = useState<{ type: 'success'|'error', msg: string } | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [vRes, dRes] = await Promise.all([
        fetch('/api/vehicles?limit=100', { credentials: 'include' }),
        driverId !== 'new' ? fetch(`/api/drivers/${driverId}`, { credentials: 'include' }) : Promise.resolve(null)
      ])

      const vJson = await safeJson(vRes)
      setVehicles(vJson.data ?? [])

      if (dRes) {
        const dJson = await safeJson(dRes)
        if (dJson.data) {
          setForm({
            ...EMPTY,
            ...dJson.data,
            licenseExpiry: dJson.data.licenseExpiry ? new Date(dJson.data.licenseExpiry).toISOString().split('T')[0] : ''
          })
        }
      }
    } catch {
      setNotice({ type: 'error', msg: 'Failed to synchronize driver data' })
    } finally {
      setLoading(false)
    }
  }, [driverId])

  useEffect(() => { loadData() }, [loadData])
  useAdminRefreshListener('fleet', () => {
    if (!saving) {
      loadData()
    }
  })

  const onSave = async () => {
    setSaving(true)
    setNotice(null)
    try {
      // 1. Sanitize Payload: Extract only the data fields needed for the database
      // We remove system fields that were spread into form during loadData
      const { _id, createdAt, updatedAt, __v, lastTripTime, ...cleanForm } = form as any
      
      const payload = {
        ...cleanForm,
        // Ensure vehicleId is just the ID string, not a populated object
        vehicleId: form.vehicleId?._id || form.vehicleId || null,
        // Handle empty date strings
        licenseExpiry: form.licenseExpiry || null,
        // Keep status aligned with availability for admin-managed updates
        status: form.isAvailable ? 'online' : 'offline',
      }

      const method = driverId === 'new' ? 'POST' : 'PATCH'
      const endpoint = driverId === 'new' ? '/api/drivers' : `/api/drivers/${driverId}`
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const json = await safeJson(res)
      console.log('[Preserve Response]', { status: res.status, json })

      if (res.ok && json.success !== false) {
        setNotice({ type: 'success', msg: 'Driver profile preserved successfully.' })
        if (driverId === 'new' && json.data?._id) {
          router.push(`/drivers/${json.data._id}`)
        } else if (json.data) {
          setForm(prev => ({ 
            ...prev, 
            ...json.data,
            licenseExpiry: json.data.licenseExpiry ? new Date(json.data.licenseExpiry).toISOString().split('T')[0] : ''
          }))
        }
        triggerAdminRefresh('fleet', 'driver-detail')
      } else {
        // If there are specific validation errors, try to extract the first one
        let errorMsg = json.message || 'Preservation failed'
        if (json.errors) {
          const firstError = Object.values(json.errors)[0]
          if (Array.isArray(firstError) && firstError[0]) {
            errorMsg = `${firstError[0]}`
          }
        }
        throw new Error(errorMsg)
      }
    } catch (e: any) {
      setNotice({ type: 'error', msg: e.message || 'Critical error during preservation' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="h-96 flex items-center justify-center text-sand/20 animate-pulse">Syncing Driver Records...</div>

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 pb-24">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between px-4">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.push('/drivers')}
            className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-sand/40 hover:text-gold hover:border-gold/30 hover:bg-gold/5 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold/60">Fleet / Personnel</span>
              {form.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
            </div>
            <h1 className="font-display text-4xl text-sand-light">{form.name || 'New Driver'}</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {notice && (
            <span className={`text-xs font-bold px-4 py-2 rounded-xl transition-all animate-fadeUp ${notice.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
              {notice.msg}
            </span>
          )}
          <button 
            onClick={onSave}
            disabled={saving}
            className="btn-primary"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Preserving...' : 'Save Profile'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 px-4 items-start">
        {/* Navigation Sidebar */}
        <SettingsNav sections={NAV_SECTIONS} activeId={activeId} onSelect={setActiveId} />

        {/* Major Content Area */}
        <div className="flex-1">
          
          {/* Summary Tab */}
          <SettingsCard id="summary" eyebrow="Tactical Overview" title="Driver Pulse" isActive={activeId === 'summary'}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card-luxury bg-navy-mid/10 p-6 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-sand/30">Total Experience</p>
                <div className="text-5xl font-display text-sand-light">{form.totalTrips}</div>
                <p className="text-xs text-sand/40 font-medium">Completed Bookings</p>
              </div>
              <div className="card-luxury bg-navy-mid/10 p-6 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-sand/30">Service Quality</p>
                <div className="text-5xl font-display text-gold flex items-center gap-2">
                  {form.rating?.toFixed(1)} <Star className="w-8 h-8 fill-current" />
                </div>
                <p className="text-xs text-sand/40 font-medium">Average Fleet Rating</p>
              </div>
              <div className="card-luxury bg-navy-mid/10 p-6 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-sand/30">Real-Time Status</p>
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${form.status === 'online' ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-red-500/30'}`} />
                  <span className="text-4xl font-display text-sand-light capitalize">{form.status}</span>
                </div>
                <p className="text-xs text-sand/40 font-medium">Application Connectivity</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Toggle 
                label="System Verification" 
                description="Enable this driver to receive premium transfers." 
                checked={form.isVerified} 
                onChange={v => setForm({ ...form, isVerified: v })} 
              />
              <Toggle 
                label="Operational Status" 
                description="Set driver availability for live dispatching." 
                checked={form.isAvailable} 
                onChange={v => setForm({ ...form, isAvailable: v, status: v ? 'online' : 'offline' })} 
              />
            </div>
          </SettingsCard>

          {/* Personal Info Tab */}
          <SettingsCard id="personal" eyebrow="Identity Records" title="Core Identity" isActive={activeId === 'personal'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Input 
                label="Legal Full Name" 
                placeholder="Driver full name..." 
                value={form.name} 
                onChange={e => setForm({ ...form, name: e.target.value })} 
              />
              <Input 
                label="Mobile Terminal (Phone)" 
                placeholder="+971 50..." 
                value={form.phone} 
                onChange={e => setForm({ ...form, phone: e.target.value })} 
              />
              <Input 
                label="Electronic Mail" 
                placeholder="email@dunetrip.com" 
                value={form.email} 
                onChange={e => setForm({ ...form, email: e.target.value })} 
              />
              <SelectField 
                label="Nationality / Region" 
                defaultValue={form.nationalityCode}
                options={[
                  { label: 'United Arab Emirates', value: 'AE' },
                  { label: 'Saudi Arabia', value: 'SA' },
                  { label: 'Oman', value: 'OM' },
                  { label: 'Kuwait', value: 'KW' },
                  { label: 'India', value: 'IN' },
                  { label: 'Pakistan', value: 'PK' },
                  { label: 'United Kingdom', value: 'GB' },
                  { label: 'Philippines', value: 'PH' },
                ]}
                onChange={(e: any) => setForm(prev => ({ ...prev, nationalityCode: e.target.value }))}
              />
            </div>
          </SettingsCard>

          {/* Compliance Tab */}
          <SettingsCard id="compliance" eyebrow="Regulatory Health" title="Licensing & Compliance" isActive={activeId === 'compliance'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Input 
                label="RTA / Driving License Number" 
                placeholder="UAE-XXXXXXXXX" 
                value={form.licenseNumber} 
                onChange={e => setForm({ ...form, licenseNumber: e.target.value })} 
              />
              <Input 
                label="Expiration Date" 
                type="date" 
                value={form.licenseExpiry} 
                onChange={e => setForm({ ...form, licenseExpiry: e.target.value })} 
              />
            </div>
            <div className="p-8 bg-gold/5 rounded-[2.5rem] border border-gold/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${form.isVerified ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-gold/10 text-gold border border-gold/20'}`}>
                   {form.isVerified ? <ShieldCheck className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-sand-light">{form.isVerified ? 'Identity Fully Verified' : 'Awaiting Documentation'}</p>
                  <p className="text-[10px] text-sand/40 font-medium uppercase tracking-widest">{form.isVerified ? 'Compliant with UAE regulations' : 'License verification pending approval'}</p>
                </div>
              </div>
            </div>
          </SettingsCard>

          {/* Assignment Tab */}
          <SettingsCard id="assignment" eyebrow="Tactical Logistics" title="Vehicle Assignment" isActive={activeId === 'assignment'}>
            <p className="text-sm text-sand/50 leading-relaxed mb-6">
              Assigned vehicles determine the service tiers this driver can operate. Ensure the unit is marked as 'Ready' for dispatch.
            </p>
            <div className="grid grid-cols-1 gap-4">
              {vehicles.filter(v => v.isActive).map(v => (
                <button 
                  key={v._id}
                  onClick={() => setForm({ ...form, vehicleId: v._id })}
                  className={`flex items-center justify-between p-6 rounded-3xl border transition-all ${
                    (form.vehicleId?._id === v._id || form.vehicleId === v._id)
                      ? 'bg-gold/10 border-gold shadow-lg shadow-gold/5' 
                      : 'bg-white/[0.03] border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-navy flex items-center justify-center border border-white/5 shadow-md">
                      <Car className={`w-6 h-6 ${(form.vehicleId?._id === v._id || form.vehicleId === v._id) ? 'text-gold' : 'text-sand/20'}`} />
                    </div>
                    <div className="text-left">
                      <p className={`text-sm font-bold ${(form.vehicleId?._id === v._id || form.vehicleId === v._id) ? 'text-gold' : 'text-sand-light'}`}>{v.make} {v.model}</p>
                      <p className="text-[10px] font-mono text-sand/30 uppercase tracking-tighter">{v.plateNumber}</p>
                    </div>
                  </div>
                  {(form.vehicleId?._id === v._id || form.vehicleId === v._id) && (
                    <div className="px-3 py-1 rounded-full bg-gold/20 text-gold text-[9px] font-black uppercase tracking-widest">Active Assignment</div>
                  )}
                </button>
              ))}
              <button 
                onClick={() => setForm({ ...form, vehicleId: null })}
                className={`p-4 rounded-3xl border border-dashed transition-all text-sm font-bold ${!form.vehicleId ? 'bg-rose-500/5 border-rose-500/40 text-rose-400' : 'border-white/5 text-sand/20 hover:text-sand/40'}`}
              >
                Unassign Current Vehicle
              </button>
            </div>
          </SettingsCard>

          {/* Performance Tab */}
          <SettingsCard id="performance" eyebrow="System Intelligence" title="Operational Metrics" isActive={activeId === 'performance'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Acceptance Rate</p>
                    <p className="text-2xl font-display text-emerald-400">{form.performance.acceptanceRate}%</p>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.3)]" style={{ width: `${form.performance.acceptanceRate}%` }} />
                  </div>
                  <p className="text-[10px] italic text-sand/20 font-medium">Weighted over the last 50 booking requests.</p>
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Punctuality Score</p>
                    <p className="text-2xl font-display text-blue-400">{form.performance.onTimeRate}%</p>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.3)]" style={{ width: `${form.performance.onTimeRate}%` }} />
                  </div>
                  <p className="text-[10px] italic text-sand/20 font-medium">Arrival accuracy at pickup timestamps.</p>
               </div>
            </div>

            <div className="p-8 glass-dark rounded-[2.5rem] border border-white/5 flex items-center justify-between group">
               <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
                     <Award className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-display text-sand-light">Elite Partner Eligibility</h4>
                    <p className="text-xs text-sand/40">Requires {'>'}95% Acceptance and {'>'}4.8 Average Star Rating.</p>
                  </div>
               </div>
               {(form.performance.acceptanceRate >= 95 && form.rating >= 4.8) ? (
                 <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-400/10 px-4 py-2 rounded-full border border-emerald-400/20 shadow-lg">Qualified</div>
               ) : (
                 <div className="text-[10px] font-black uppercase tracking-[0.2em] text-sand/20 bg-white/5 px-4 py-2 rounded-full border border-white/5 italic">Not Eligible</div>
               )}
            </div>
          </SettingsCard>

        </div>
      </div>
    </div>
  )
}
