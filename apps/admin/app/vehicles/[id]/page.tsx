'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  SelectField, 
  StatusSelect, 
  SearchSelect, 
  DateField, 
  Input 
} from '@dunetrip/ui'
import type { Vehicle, RideType, Driver } from '@dunetrip/types'
import { 
  ChevronLeft, 
  Save, 
  Trash2, 
  Settings, 
  Cpu, 
  ShieldCheck, 
  Coffee, 
  Image as ImageIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  Car
} from 'lucide-react'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

// --- Types ---
type TabId = 'registry' | 'engineering' | 'experience' | 'logistics' | 'media'

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: 'registry',    label: 'Registry',    icon: History },
  { id: 'engineering', label: 'Engineering', icon: Cpu },
  { id: 'experience',  label: 'Experience',  icon: Coffee },
  { id: 'logistics',   label: 'Logistics',   icon: Clock },
  { id: 'media',       label: 'Media',       icon: ImageIcon },
]

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data, message: (data as { message?: string })?.message }
}

const EMPTY_VEHICLE: Partial<Vehicle> = {
  make: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  plateNumber: '',
  vin: '',
  passengerCapacity: 4,
  luggageCapacity: 3,
  isActive: true,
  maintenanceStatus: 'ready',
  images: [],
  specifications: {},
  interiorFeatures: [],
  technology: [],
  safetyFeatures: [],
  amenities: [],
  bestFor: [],
  notes: '',
}

export default function VehicleDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const vehicleId = params.id
  const isNew = vehicleId === 'new'

  const [activeTab, setActiveTab] = useState<TabId>('registry')
  const [vehicle, setVehicle] = useState<Partial<Vehicle>>(EMPTY_VEHICLE)
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [rideTypes, setRideTypes] = useState<RideType[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [newImageUrl, setNewImageUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  // --- Form Handlers ---
  const updateField = (field: keyof Vehicle | string, value: any) => {
    setVehicle(prev => {
      const next = { ...prev }
      if (field.includes('.')) {
        const [parent, child] = field.split('.')
        const parentObj = (prev as any)[parent] || {}
        ;(next as any)[parent] = { ...parentObj, [child]: value }
      } else {
        ;(next as any)[field] = value
      }
      return next
    })
  }

  const toggleArrayItem = (field: keyof Vehicle, item: string) => {
    const current = (vehicle[field] as string[]) || []
    const next = current.includes(item) 
      ? current.filter(i => i !== item) 
      : [...current, item]
    updateField(field, next)
  }

  // --- Load Data ---
  const load = useCallback(async () => {
    if (isNew) return
    setLoading(true)
    try {
      const res = await apiFetch(`/api/admin/vehicles/${vehicleId}`)
      if (!res.ok) throw new Error(res.message || 'Failed to load vehicle')
      const data = res.data.data || res.data
      setVehicle(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [vehicleId, isNew])

  const loadOptions = useCallback(async () => {
    const [rtRes, drRes] = await Promise.all([
      apiFetch('/api/ride-types'),
      apiFetch('/api/drivers?limit=100')
    ])
    if (rtRes.ok) setRideTypes(rtRes.data.data || rtRes.data)
    if (drRes.ok) setDrivers(drRes.data.data || drRes.data)
  }, [])

  useEffect(() => {
    load()
    loadOptions()
  }, [load, loadOptions])

  useAdminRefreshListener('fleet', () => {
    if (!saving && !deleting) {
      load()
    }
  })

  // --- Actions ---
  const onSave = async () => {
    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      const method = isNew ? 'POST' : 'PATCH'
      const url = isNew ? '/api/admin/vehicles' : `/api/admin/vehicles/${vehicleId}`
      
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(vehicle)
      })

      if (!res.ok) throw new Error(res.message || 'Save failed')
      
      setNotice(isNew ? 'Vehicle created successfully' : 'Changes saved')
      if (isNew && res.data._id) {
        router.push(`/vehicles/${res.data._id}`)
      } else {
        await load()
      }
      triggerAdminRefresh('fleet', 'vehicle-detail')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this vehicle from the fleet?')) return
    setDeleting(true)
    try {
      const res = await apiFetch(`/api/admin/vehicles/${vehicleId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(res.message || 'Delete failed')
      triggerAdminRefresh('fleet', 'vehicle-detail')
      router.push('/vehicles')
    } catch (e: any) {
      setError(e.message)
      setDeleting(false)
    }
  }

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return
    const images = [...(vehicle.images || []), newImageUrl.trim()]
    updateField('images', images)
    setNewImageUrl('')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/media', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.success) {
        const images = [...(vehicle.images || []), data.data.url]
        updateField('images', images)
      }
    } catch (e: any) {
      setError('Media upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-navy">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin" />
        <p className="text-sand/50 font-display text-sm uppercase tracking-widest">Entering Command Center...</p>
      </div>
    </div>
  )

  return (
    <div className="admin-page animate-fadeUp space-y-8 pb-32">
      {/* 1. Cinematic Header */}
      <div className="relative overflow-hidden glass-dark border border-white/5 rounded-[2.5rem] p-12">
        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12">
           <div className="aspect-video w-full lg:w-96 rounded-3xl overflow-hidden border border-gold/20 shadow-2xl relative group">
              {vehicle.images?.[0] ? (
                <img src={vehicle.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="" />
              ) : (
                <div className="w-full h-full bg-navy-mid flex items-center justify-center text-gold/20">
                   <Car size={64} />
                </div>
              )}
              <div className="absolute top-4 right-4 px-4 py-1.5 rounded-full bg-navy/80 backdrop-blur-md border border-white/10 text-[10px] font-black uppercase tracking-widest text-gold">
                {vehicle.plateNumber || 'No Plate'}
              </div>
           </div>
           
           <div className="flex-1 space-y-6 text-center lg:text-left">
              <div className="space-y-2">
                <div className="flex items-center justify-center lg:justify-start gap-4">
                   <button onClick={() => router.push('/vehicles')} className="text-gold/60 hover:text-gold transition-colors">
                      <ChevronLeft />
                   </button>
                   <span className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Asset Management</span>
                </div>
                <h1 className="font-display text-4xl lg:text-6xl text-sand">
                  {isNew ? 'New Entry' : `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                </h1>
                <p className="text-sand/40 max-w-2xl font-light text-lg">
                  {isNew ? 'Configure the technical blueprint for a new fleet addition.' : `Strategic oversight for the ${vehicle.make} fleet unit.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                 <button onClick={onSave} disabled={saving} className="btn-primary px-12 py-4 flex items-center gap-3">
                    <Save size={18} />
                    <span>{saving ? 'Synchronizing...' : 'Commit Changes'}</span>
                 </button>
                 {!isNew && (
                   <button onClick={onDelete} disabled={deleting} className="px-8 py-4 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-all flex items-center gap-3">
                      <Trash2 size={18} />
                      <span>{deleting ? 'Deleting...' : 'Decommission Asset'}</span>
                   </button>
                 )}
              </div>
           </div>
        </div>
        
        {/* Background Texture */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 blur-[120px] rounded-full -mr-48 -mt-48" />
      </div>

      {/* 2. Feedback Notifications */}
      {(error || notice) && (
        <div className={`p-4 rounded-2xl border animate-fadeIn flex items-center gap-4 ${error ? 'bg-red-500/5 border-red-500/20 text-red-400' : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'}`}>
          {error ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          <span className="text-sm font-medium">{error || notice}</span>
        </div>
      )}

      {/* 3. Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-2 glass-dark border border-white/5 rounded-3xl w-fit">
        {TABS.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-8 py-4 rounded-2xl transition-all duration-500 ${activeTab === tab.id ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'text-sand/40 hover:text-sand hover:bg-white/5'}`}
            >
              <Icon size={18} />
              <span className="text-xs font-black uppercase tracking-widest">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* 4. Tab Content UI */}
      <div className="grid grid-cols-1 gap-12">
        
        {/* --- Tab: Registry --- */}
        {activeTab === 'registry' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-1 h-4 bg-gold rounded-full" />
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Vehicle Identity</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Make" value={vehicle.make} onChange={e => updateField('make', e.target.value)} placeholder="e.g., Toyota" />
                    <Input label="Model" value={vehicle.model} onChange={e => updateField('model', e.target.value)} placeholder="e.g., Coaster" />
                    <Input label="Year" type="number" value={vehicle.year} onChange={e => updateField('year', Number(e.target.value))} />
                    <Input label="Color" value={vehicle.color} onChange={e => updateField('color', e.target.value)} placeholder="e.g., Polar White" />
                    <Input label="Plate Number" value={vehicle.plateNumber} onChange={e => updateField('plateNumber', e.target.value)} placeholder="A 12345" />
                    <Input label="VIN / Chassis" value={vehicle.vin} onChange={e => updateField('vin', e.target.value)} placeholder="17-Digit Identifier" />
                  </div>
               </div>

               <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-1 h-4 bg-gold rounded-full" />
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Fleet Localization</h3>
                  </div>
                  <SelectField 
                    label="Vehicle Class" 
                    value={typeof vehicle.rideTypeId === 'object' ? (vehicle.rideTypeId as any)?._id : vehicle.rideTypeId} 
                    onChange={e => updateField('rideTypeId', e.target.value)} 
                    options={[{ label: 'Select Tier...', value: '' }, ...rideTypes.map(rt => ({ label: rt.name, value: rt._id }))]}
                  />
                  <StatusSelect 
                    label="Active Status" 
                    value={vehicle.isActive ? 'active' : 'inactive'} 
                    onChange={e => updateField('isActive', e.target.value === 'active')}
                    options={[{ label: 'Operational', value: 'active', tone: 'bg-emerald-400' }, { label: 'Decommissioned', value: 'inactive', tone: 'bg-navy-mid' }]}
                  />
                  <div className="pt-4 border-t border-white/5 space-y-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-sand/40">Passenger Capacity</span>
                      <span className="text-gold font-bold">{vehicle.passengerCapacity} Pax</span>
                    </div>
                    <input type="range" min="1" max="50" step="1" value={vehicle.passengerCapacity} onChange={e => updateField('passengerCapacity', Number(e.target.value))} className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gold" />
                  </div>
               </div>

               <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-1 h-4 bg-gold rounded-full" />
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Strategic Purpose</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['Corporate Transfers', 'Wedding Groups', 'Airport Shuttles', 'Tour Groups', 'VIP Delegations', 'Sports Teams'].map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleArrayItem('bestFor', tag)}
                        className={`px-4 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${vehicle.bestFor?.includes(tag) ? 'bg-gold text-navy border-gold' : 'border-white/5 text-sand/30 hover:border-white/10'}`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* --- Tab: Engineering --- */}
        {activeTab === 'engineering' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10">
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-4">
                    <div className="w-1 h-4 bg-gold rounded-full" />
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Power & Dimensions</h3>
                </div>
                <button 
                  onClick={() => {
                    const key = window.prompt('Specification Key (e.g., Engine, Torque)')
                    const value = window.prompt('Specification Value')
                    if (key && value) updateField(`specifications.${key}`, value)
                  }}
                  className="text-gold text-[10px] font-black uppercase tracking-widest hover:underline"
                >
                  + Add Technical Param
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-8">
                {Object.entries(vehicle.specifications || {}).map(([key, value]) => (
                  <div key={key} className="glass-dark p-6 rounded-2xl border border-white/5 relative group">
                    <p className="text-sand/40 text-[9px] uppercase font-black tracking-widest mb-1">{key}</p>
                    <p className="text-sand-light font-display text-lg">{value}</p>
                    <button 
                      onClick={() => {
                         const next = { ...vehicle.specifications }
                         delete next[key]
                         updateField('specifications', next)
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity text-[10px]"
                    >
                      ×
                    </button>
                  </div>
                ))}
                
                {/* Seed Prompt for common Coaster data */}
                {Object.keys(vehicle.specifications || {}).length === 0 && (
                  <div className="col-span-full py-20 text-center space-y-6">
                     <p className="text-sand/30 font-light italic">No technical blueprint defined for this asset.</p>
                     <button 
                       onClick={() => updateField('specifications', {
                          Generation: 'B80 Series (current)',
                          'Body Style': 'Medium-duty minibus',
                          Engine: '4.0L V6 / 4.2L Inline-6',
                          Horsepower: '218 hp / 175 hp',
                          Torque: '317 Nm / 430 Nm',
                          TopSpeed: '140 km/h',
                          Length: '6,990 mm',
                          Width: '2,080 mm',
                          Height: '2,570 mm',
                          'Fuel Tank': '100 litres'
                       })}
                       className="text-gold text-[10px] font-black uppercase tracking-widest border border-gold/20 px-8 py-3 rounded-full hover:bg-gold/5"
                     >
                       Import Toyota Coaster Blueprint
                     </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- Tab: Experience --- */}
        {activeTab === 'experience' && (
          <div className="space-y-12 animate-fadeIn grid grid-cols-1 lg:grid-cols-2 gap-12">
             <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Interior & Comfort</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {['Premium Leather', 'Premium Cloth', '2+1 Configuration', 'Seat Reclining', 'Overhead Racks', 'Climate Control', 'Ambient Lighting', 'Child Seat Rail', 'Wheelchair Ramp', 'Luxury Curtains', 'Non-slip Rubber Flooring'].map(f => (
                    <button
                      key={f}
                      onClick={() => toggleArrayItem('interiorFeatures', f)}
                      className={`px-5 py-2.5 rounded-xl border text-[11px] font-bold uppercase tracking-widest transition-all ${vehicle.interiorFeatures?.includes(f) ? 'bg-gold/10 border-gold/40 text-gold' : 'border-white/5 text-sand/30 hover:border-white/10'}`}
                    >
                      {f}
                    </button>
                   ))}
                </div>
             </div>

             <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Technology & Safety</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {['Front Infotainment', 'Rear Entertainment', 'Bluetooth Audio', 'WiFi 5G', 'USB Charging', 'PA System', 'Reverse Camera', 'ABS/EBD', 'Stability Control', 'Hill Start Assist', 'Emergency Exit', 'First Aid Kit', 'Fire Extinguisher'].map(f => (
                    <button
                      key={f}
                      onClick={() => toggleArrayItem('technology', f)}
                      className={`px-5 py-2.5 rounded-xl border text-[11px] font-bold uppercase tracking-widest transition-all ${vehicle.technology?.includes(f) ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'border-white/5 text-sand/30 hover:border-white/10'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
             </div>

             <div className="lg:col-span-2 glass-dark border border-gold/10 bg-gold/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">DuneTrip VIP Amenities</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                   {['Bottled Water', 'Tissues', 'Hand Sanitiser', 'Daily Press', 'Umbrellas', 'Charging Cables'].map(amenity => (
                     <label key={amenity} className="flex flex-col items-center gap-4 p-6 glass-dark rounded-2xl border border-white/5 cursor-pointer hover:border-gold/20 transition-all group">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${vehicle.amenities?.includes(amenity) ? 'bg-gold text-navy' : 'bg-white/5 text-sand/20 group-hover:text-gold/40'}`}>
                           <CheckCircle2 size={24} />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest text-center ${vehicle.amenities?.includes(amenity) ? 'text-sand-light' : 'text-sand/30'}`}>{amenity}</span>
                        <input type="checkbox" className="hidden" checked={vehicle.amenities?.includes(amenity)} onChange={() => toggleArrayItem('amenities', amenity)} />
                     </label>
                   ))}
                </div>
             </div>
          </div>
        )}

        {/* --- Tab: Logistics --- */}
        {activeTab === 'logistics' && (
          <div className="space-y-12 animate-fadeIn grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Compliance Deadlines</h3>
                </div>
                <DateField label="Registration Expiry" value={(vehicle.registrationExpiry as any)} onChange={val => updateField('registrationExpiry', val)} />
                <DateField label="Insurance Expiry" value={(vehicle.insuranceExpiry as any)} onChange={val => updateField('insuranceExpiry', val)} />
             </div>

             <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Health Management</h3>
                </div>
                <StatusSelect 
                  label="Maintenance State" 
                  value={vehicle.maintenanceStatus} 
                  onChange={e => updateField('maintenanceStatus', e.target.value)}
                  options={[
                    { value: 'ready', label: 'Mission Ready', tone: 'bg-emerald-400' },
                    { value: 'service_due', label: 'Service Pending', tone: 'bg-amber-400' },
                    { value: 'in_service', label: 'Workshop Active', tone: 'bg-blue-400' }
                  ]}
                />
                <DateField label="Last Full Service" value={(vehicle.lastServiceDate as any)} onChange={val => updateField('lastServiceDate', val)} />
                <DateField label="Next Scheduled Tech Check" value={(vehicle.nextServiceDate as any)} onChange={val => updateField('nextServiceDate', val)} />
             </div>

             <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10 space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1 h-4 bg-gold rounded-full" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Command Logs</h3>
                </div>
                <textarea 
                  value={vehicle.notes} 
                  onChange={e => updateField('notes', e.target.value)}
                  className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-6 text-sand text-sm font-light leading-relaxed placeholder:text-sand/20 focus:border-gold/40 transition-all outline-none"
                  placeholder="Notes on vehicle history, specific license requirements, or damage logs..."
                />
             </div>
          </div>
        )}

        {/* --- Tab: Media --- */}
        {activeTab === 'media' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="glass-dark border border-white/5 rounded-[2.5rem] p-10">
               <div className="flex items-center justify-between mb-12">
                 <div className="flex items-center gap-4">
                    <div className="w-1 h-4 bg-gold rounded-full" />
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-sand/80">Cinematic Gallery</h3>
                 </div>
                  <div className="flex items-center gap-4">
                     <div className="flex-1">
                        <Input 
                          label="" 
                          placeholder="Paste image URL (e.g., https://...)" 
                          value={newImageUrl} 
                          onChange={e => setNewImageUrl(e.target.value)}
                        />
                     </div>
                     <button 
                       onClick={handleAddImageUrl}
                       className="btn-secondary px-8 py-4 h-[52px] mt-1"
                       disabled={!newImageUrl.trim()}
                     >
                       <span className="text-[10px] font-black uppercase tracking-widest">Connect Asset</span>
                     </button>
                  </div>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
                 {vehicle.images?.map((url, idx) => (
                    <div key={url} className="aspect-video relative group rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                       <img src={url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="" />
                       <div className="absolute inset-0 bg-navy/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button onClick={() => {
                             const images = [...vehicle.images!]
                             images.splice(idx, 1)
                             updateField('images', images)
                          }} className="w-10 h-10 rounded-full bg-red-500/20 text-red-500 hover:bg-red-500 flex items-center justify-center transition-all">
                             <Trash2 size={18} />
                          </button>
                       </div>
                    </div>
                 ))}
               </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
