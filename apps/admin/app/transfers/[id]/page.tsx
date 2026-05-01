'use client'

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DateField } from '@dunetrip/ui'
import { SettingsCard, SettingsNav } from '../../../components/settings-layout'
import { triggerAdminRefresh, useAdminRefreshListener } from '@/lib/adminRefresh'

type LocationType = 'airport' | 'hotel' | 'attraction' | 'custom'
type TransferStatus =
  | 'scheduled'
  | 'driver_assigned'
  | 'driver_arriving'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

type RefValue = string | { _id?: string; name?: string; email?: string; phone?: string; make?: string; model?: string; plateNumber?: string } | null | undefined

type LocationForm = {
  name: string
  address: string
  type: LocationType
  refId: string
  coordinates: string
}

type TransferDetail = {
  _id: string
  bookingRef: string
  userId: RefValue
  rideTypeId: RefValue
  driverId?: RefValue
  vehicleId?: RefValue
  transferType: string
  status: TransferStatus
  pickupLocation: {
    name: string
    address: string
    type: LocationType
    refId?: string
    coordinates?: [number, number]
  }
  destination: {
    name: string
    address: string
    type: LocationType
    refId?: string
    coordinates?: [number, number]
  }
  legs?: Array<{
    pickupLocation: TransferDetail['pickupLocation']
    destination: TransferDetail['destination']
    pickupTime: string
  }>
  pickupTime: string
  flightNumber?: string
  passengerCount: number
  luggageCount: number
  addOns?: {
    meetAndGreet?: boolean
    extraLuggageBags?: number
  }
  priceBreakdown?: Record<string, unknown> | null
  price: number
  currency: string
  fxRate?: number
  waitBufferMins?: number
  plannedWaitMins?: number
  specialRequests?: string
  isRoundTrip: boolean
  statusHistory?: Array<{ status: string; timestamp: string; note?: string }>
  paymentMethod?:  'card' | 'cash'
  paymentStatus?:  'pending' | 'paid' | 'failed'
  createdAt?:       string
  updatedAt?:       string
}

type Option = {
  _id: string
  label: string
}

type TransferForm = {
  _id: string
  bookingRef: string
  userId: string
  rideTypeId: string
  driverId: string
  vehicleId: string
  transferType: string
  status: TransferStatus
  pickupTime: string
  flightNumber: string
  passengerCount: string
  luggageCount: string
  price: string
  currency: string
  fxRate: string
  waitBufferMins: string
  plannedWaitMins: string
  specialRequests: string
  isRoundTrip: boolean
  pickupLocation: LocationForm
  destination: LocationForm
  addOns: {
    meetAndGreet: boolean
    extraLuggageBags: string
  }
  paymentMethod:   'card' | 'cash'
  paymentStatus:   'pending' | 'paid' | 'failed'
  createdAt:       string
  updatedAt:       string
}

const TRANSFER_TYPES = [
  'airport_to_hotel',
  'hotel_to_airport',
  'airport_to_airport',
  'airport_to_attraction',
  'attraction_to_airport',
] as const

const STATUS_OPTIONS: TransferStatus[] = [
  'scheduled',
  'driver_assigned',
  'driver_arriving',
  'in_progress',
  'completed',
  'cancelled',
]

type TransferSectionNavItem = {
  id: string
  label: string
  description: string
}

const TRANSFER_DETAIL_SECTIONS: TransferSectionNavItem[] = [
  {
    id: 'core',
    label: 'Core details',
    description: 'Booking metadata, passenger/price fields, and ride assignments',
  },
  {
    id: 'snapshot',
    label: 'Live snapshot',
    description: 'Status, driver, vehicle, and ride summary cards',
  },
  {
    id: 'locations',
    label: 'Pickup & destination',
    description: 'Update location names, addresses, reference IDs, and coordinates',
  },
  {
    id: 'addons',
    label: 'Add-ons',
    description: 'Meet & greet toggle and extra baggage controls',
  },
  {
    id: 'advanced',
    label: 'Advanced details',
    description: 'Manage trip legs, granular price breakdown, and view history',
  },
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

function normalizeId(value: RefValue) {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value._id ?? ''
}

function formatDateTimeInput(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60000)
  return local.toISOString().slice(0, 16)
}

function formatCoordinates(value?: [number, number]) {
  if (!value || value.length !== 2) return ''
  return `${value[0]}, ${value[1]}`
}

function parseCoordinates(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const parts = trimmed.split(',').map(part => Number(part.trim()))
  if (parts.length !== 2 || parts.some(part => Number.isNaN(part))) {
    throw new Error('Coordinates must be two numbers separated by a comma.')
  }
  return [parts[0], parts[1]] as [number, number]
}

function createLocationForm(location?: TransferDetail['pickupLocation']): LocationForm {
  return {
    name: location?.name ?? '',
    address: location?.address ?? '',
    type: location?.type ?? 'custom',
    refId: location?.refId ? String(location.refId) : '',
    coordinates: formatCoordinates(location?.coordinates),
  }
}

function createForm(detail: TransferDetail): TransferForm {
  return {
    _id: detail._id,
    bookingRef: detail.bookingRef ?? '',
    userId: normalizeId(detail.userId),
    rideTypeId: normalizeId(detail.rideTypeId),
    driverId: normalizeId(detail.driverId),
    vehicleId: normalizeId(detail.vehicleId),
    transferType: detail.transferType ?? 'airport_to_hotel',
    status: detail.status ?? 'scheduled',
    pickupTime: formatDateTimeInput(detail.pickupTime),
    flightNumber: detail.flightNumber ?? '',
    passengerCount: String(detail.passengerCount ?? 1),
    luggageCount: String(detail.luggageCount ?? 0),
    price: String(detail.price ?? 0),
    currency: detail.currency ?? 'AED',
    fxRate: String(detail.fxRate ?? 1),
    waitBufferMins: String(detail.waitBufferMins ?? 15),
    plannedWaitMins: String(detail.plannedWaitMins ?? 0),
    specialRequests: detail.specialRequests ?? '',
    isRoundTrip: Boolean(detail.isRoundTrip),
    pickupLocation: createLocationForm(detail.pickupLocation),
    destination: createLocationForm(detail.destination),
    addOns: {
      meetAndGreet: Boolean(detail.addOns?.meetAndGreet),
      extraLuggageBags: String(detail.addOns?.extraLuggageBags ?? 0),
    },
    paymentMethod: detail.paymentMethod ?? 'cash',
    paymentStatus: detail.paymentStatus ?? 'pending',
    createdAt: detail.createdAt ?? '',
    updatedAt: detail.updatedAt ?? '',
  }
}

function safeJson(value: unknown, fallback: string) {
  try {
    return JSON.stringify(value ?? JSON.parse(fallback), null, 2)
  } catch {
    return fallback
  }
}

function optionLabelFromRef(value: RefValue, fallback: string) {
  if (!value || typeof value === 'string') return fallback
  if (value.make || value.model || value.plateNumber) {
    return [value.make, value.model, value.plateNumber].filter(Boolean).join(' - ')
  }
  return [value.name, value.email || value.phone].filter(Boolean).join(' - ') || fallback
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gold/15 bg-white/5 p-3">
      <p className="mb-1 text-[11px] uppercase tracking-[0.16em] text-sand/45">{label}</p>
      <p className="text-sm text-sand">{value || '-'}</p>
    </div>
  )
}

export default function TransferDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [form, setForm] = useState<TransferForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [legs, setLegs] = useState<NonNullable<TransferDetail['legs']>>([])
  const [priceBreakdown, setPriceBreakdown] = useState<Record<string, any>>({})
  const [statusHistory, setStatusHistory] = useState<NonNullable<TransferDetail['statusHistory']>>([])
  const [userOptions, setUserOptions] = useState<Option[]>([])
  const [driverOptions, setDriverOptions] = useState<Option[]>([])
  const [vehicleOptions, setVehicleOptions] = useState<Option[]>([])
  const [rideTypeOptions, setRideTypeOptions] = useState<Option[]>([])
  const [activeSection, setActiveSection] = useState(TRANSFER_DETAIL_SECTIONS[0].id)
  const handleNavSelect = useCallback((id: string) => {
    setActiveSection(id)
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const transferId = Array.isArray(params.id) ? params.id[0] : params.id

  async function loadTransfer(showSpinner = true) {
    if (!transferId) return
    if (showSpinner) setLoading(true)
    try {
      const res = await apiFetch(`/api/transfers/${transferId}`)
      if (!res.ok) {
        throw new Error(res.message || `Request failed (${res.status})`)
      }
      const detail = (res.data as { data?: TransferDetail })?.data ?? (res.data as TransferDetail)
      setForm(createForm(detail))
      setLegs(detail.legs || [])
      setPriceBreakdown(detail.priceBreakdown || {})
      setStatusHistory(detail.statusHistory || [])
      setError(null)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load transfer'
      setError(message)
    } finally {
      if (showSpinner) setLoading(false)
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = sessionStorage.getItem('dt_last_transfer')
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as Partial<TransferDetail>
          if (parsed && parsed._id === transferId) {
            setForm({
              _id: parsed._id ?? transferId,
              bookingRef: parsed.bookingRef ?? '',
              userId: normalizeId(parsed.userId),
              rideTypeId: normalizeId(parsed.rideTypeId),
              driverId: normalizeId(parsed.driverId),
              vehicleId: '',
              transferType: parsed.transferType ?? 'airport_to_hotel',
              status: (parsed.status as TransferStatus) ?? 'scheduled',
              pickupTime: formatDateTimeInput(parsed.pickupTime),
              flightNumber: '',
              passengerCount: String(parsed.passengerCount ?? 1),
              luggageCount: '0',
              price: String(parsed.price ?? 0),
              currency: 'AED',
              fxRate: '1',
              waitBufferMins: '15',
              plannedWaitMins: '0',
              specialRequests: '',
              isRoundTrip: false,
              pickupLocation: createLocationForm(parsed.pickupLocation),
              destination: createLocationForm(parsed.destination),
              addOns: { meetAndGreet: false, extraLuggageBags: '0' },
              paymentMethod: parsed.paymentMethod ?? 'cash',
              paymentStatus: parsed.paymentStatus ?? 'pending',
              createdAt: parsed.createdAt ?? '',
              updatedAt: '',
            })
          }
        } catch {
          // ignore cached parse failures
        }
      }
    }

    loadTransfer(true)
  }, [transferId])

  useAdminRefreshListener('fleet', () => {
    if (!saving) {
      loadTransfer(false)
    }
  })

  useEffect(() => {
    async function loadOptions() {
      const [usersRes, driversRes, vehiclesRes, rideTypesRes] = await Promise.allSettled([
        apiFetch('/api/users?limit=100'),
        apiFetch('/api/drivers?limit=100'),
        apiFetch('/api/vehicles?limit=100'),
        apiFetch('/api/ride-types'),
      ])

      if (usersRes.status === 'fulfilled' && usersRes.value.ok) {
        const users = ((usersRes.value.data as { data?: Array<{ _id: string; name?: string; email?: string }> })?.data ?? []) as Array<{ _id: string; name?: string; email?: string }>
        setUserOptions(users.map(user => ({ _id: user._id, label: [user.name, user.email].filter(Boolean).join(' - ') || user._id })))
      }

      if (driversRes.status === 'fulfilled' && driversRes.value.ok) {
        const drivers = ((driversRes.value.data as { data?: Array<{ _id: string; name?: string; email?: string; phone?: string }> })?.data ?? []) as Array<{ _id: string; name?: string; email?: string; phone?: string }>
        setDriverOptions(drivers.map(driver => ({ _id: driver._id, label: [driver.name, driver.email || driver.phone].filter(Boolean).join(' - ') || driver._id })))
      }

      if (vehiclesRes.status === 'fulfilled' && vehiclesRes.value.ok) {
        const vehicles = ((vehiclesRes.value.data as { data?: Array<{ _id: string; make?: string; model?: string; plateNumber?: string }> })?.data ?? []) as Array<{ _id: string; make?: string; model?: string; plateNumber?: string }>
        setVehicleOptions(vehicles.map(vehicle => ({ _id: vehicle._id, label: [vehicle.make, vehicle.model, vehicle.plateNumber].filter(Boolean).join(' - ') || vehicle._id })))
      }

      if (rideTypesRes.status === 'fulfilled' && rideTypesRes.value.ok) {
        const rideTypes = ((rideTypesRes.value.data as { data?: Array<{ _id: string; name?: string; slug?: string }> })?.data ?? []) as Array<{ _id: string; name?: string; slug?: string }>
        setRideTypeOptions(rideTypes.map(rideType => ({ _id: rideType._id, label: rideType.name || rideType.slug || rideType._id })))
      }
    }

    loadOptions()
  }, [])

  const metaCards = useMemo(() => {
    if (!form) return []
    return [
      { label: 'Booking Ref', value: form.bookingRef },
      { label: 'Status', value: form.status.replace(/_/g, ' ') },
      { label: 'Transfer Type', value: form.transferType.replace(/_/g, ' ') },
      { label: 'Created', value: form.createdAt ? new Date(form.createdAt).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' }) : '-' },
      { label: 'Updated', value: form.updatedAt ? new Date(form.updatedAt).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' }) : '-' },
    ]
  }, [form])

  function updateField<K extends keyof TransferForm>(key: K, value: TransferForm[K]) {
    if (!form) return
    setForm({ ...form, [key]: value })
  }

  function updateLocation(which: 'pickupLocation' | 'destination', key: keyof LocationForm, value: string) {
    if (!form) return
    setForm({
      ...form,
      [which]: {
        ...form[which],
        [key]: value,
      },
    })
  }

  async function save() {
    if (!form) return
    setSaving(true)
    setError(null)
    setNotice(null)

    try {
      if (!form.userId) throw new Error('Please select a customer.')
      if (!form.rideTypeId) throw new Error('Please select a ride type.')
      if (!form.pickupLocation.name || !form.destination.name) throw new Error('Pickup and destination names are required.')

      const payload = {
        bookingRef: form.bookingRef.trim(),
        userId: form.userId,
        rideTypeId: form.rideTypeId,
        driverId: form.driverId || null,
        vehicleId: form.vehicleId || null,
        transferType: form.transferType,
        status: form.status,
        pickupTime: form.pickupTime ? new Date(form.pickupTime).toISOString() : null,
        flightNumber: form.flightNumber.trim() || null,
        passengerCount: Number(form.passengerCount || 0),
        luggageCount: Number(form.luggageCount || 0),
        price: Number(form.price || 0),
        currency: form.currency.trim() || 'AED',
        fxRate: Number(form.fxRate || 1),
        waitBufferMins: Number(form.waitBufferMins || 0),
        plannedWaitMins: Number(form.plannedWaitMins || 0),
        specialRequests: form.specialRequests.trim() || '',
        isRoundTrip: form.isRoundTrip,
        pickupLocation: {
          name: form.pickupLocation.name.trim(),
          address: form.pickupLocation.address.trim(),
          type: form.pickupLocation.type,
          ...(form.pickupLocation.refId.trim() ? { refId: form.pickupLocation.refId.trim() } : {}),
          ...(form.pickupLocation.coordinates.trim() ? { coordinates: parseCoordinates(form.pickupLocation.coordinates) } : {}),
        },
        destination: {
          name: form.destination.name.trim(),
          address: form.destination.address.trim(),
          type: form.destination.type,
          ...(form.destination.refId.trim() ? { refId: form.destination.refId.trim() } : {}),
          ...(form.destination.coordinates.trim() ? { coordinates: parseCoordinates(form.destination.coordinates) } : {}),
        },
        addOns: {
          meetAndGreet: form.addOns.meetAndGreet,
          extraLuggageBags: Number(form.addOns.extraLuggageBags || 0),
        },
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentStatus,
        legs: legs,
        priceBreakdown: priceBreakdown,
        statusHistory: statusHistory,
      }

      const res = await apiFetch(`/api/transfers/${form._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error(res.message || `Save failed (${res.status})`)
      }

      await loadTransfer(false)
      setNotice('Transfer changes saved.')
      triggerAdminRefresh('fleet', 'transfer-detail')
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to save transfer'
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  if (loading && !form) return <div className="p-6 text-sand/60">Loading transfer...</div>
  if (error && !form) return <div className="p-6 text-red-300">{error}</div>
  if (!form) return null

  return (
    <div className="admin-page space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-gold/80">Transfer</p>
          <h1 className="font-display text-4xl leading-none text-sand">{form.bookingRef || 'Transfer detail'}</h1>
          <p className="mt-2 text-sm text-sand/45">Open booking detail and update every stored field for this transfer.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => router.push('/transfers')} className="btn-secondary px-4 py-2 text-sm">Back to list</button>
          <button onClick={() => loadTransfer(true)} className="btn-secondary px-4 py-2 text-sm">Reload</button>
          <button onClick={save} disabled={saving} className="btn-primary px-4 py-2 text-sm">
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}
      {notice && <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{notice}</div>}

      <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)]">
        <div className="hidden xl:block">
          <div className="sticky top-28">
            <SettingsNav
              sections={TRANSFER_DETAIL_SECTIONS}
              activeId={activeSection}
              onSelect={handleNavSelect}
            />
          </div>
        </div>
        <div className="space-y-6">
          <div className="xl:hidden">
            <SettingsNav
              sections={TRANSFER_DETAIL_SECTIONS}
              activeId={activeSection}
              onSelect={handleNavSelect}
              orientation="horizontal"
            />
          </div>

          <SettingsCard
            id="core"
            eyebrow="Core section"
            title="Core details"
            isActive={activeSection === 'core'}
          >
            <div className="glass-dark rounded-2xl border border-gold/15 p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Booking Ref</label>
                  <input value={form.bookingRef} onChange={e => updateField('bookingRef', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Pickup Time</label>
                  <DateField
                    type="datetime-local"
                    value={form.pickupTime}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => updateField('pickupTime', e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Status</label>
                  <select value={form.status} onChange={e => updateField('status', e.target.value as TransferStatus)} className="input-field">
                    {STATUS_OPTIONS.map(status => (
                      <option key={status} value={status} className="bg-navy">
                        {status.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Transfer Type</label>
                  <select value={form.transferType} onChange={e => updateField('transferType', e.target.value)} className="input-field">
                    {TRANSFER_TYPES.map(type => (
                      <option key={type} value={type} className="bg-navy">
                        {type.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Customer</label>
                  <select value={form.userId} onChange={e => updateField('userId', e.target.value)} className="input-field">
                    <option value="" className="bg-navy">Select customer</option>
                    {userOptions.map(option => (
                      <option key={option._id} value={option._id} className="bg-navy">{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Ride Type</label>
                  <select value={form.rideTypeId} onChange={e => updateField('rideTypeId', e.target.value)} className="input-field">
                    <option value="" className="bg-navy">Select ride type</option>
                    {rideTypeOptions.map(option => (
                      <option key={option._id} value={option._id} className="bg-navy">{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Driver</label>
                  <select value={form.driverId} onChange={e => updateField('driverId', e.target.value)} className="input-field">
                    <option value="" className="bg-navy">Unassigned</option>
                    {driverOptions.map(option => (
                      <option key={option._id} value={option._id} className="bg-navy">{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Vehicle</label>
                  <select value={form.vehicleId} onChange={e => updateField('vehicleId', e.target.value)} className="input-field">
                    <option value="" className="bg-navy">Unassigned</option>
                    {vehicleOptions.map(option => (
                      <option key={option._id} value={option._id} className="bg-navy">{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Passengers</label>
                  <input type="number" min="1" value={form.passengerCount} onChange={e => updateField('passengerCount', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Luggage</label>
                  <input type="number" min="0" value={form.luggageCount} onChange={e => updateField('luggageCount', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Flight Number</label>
                  <input value={form.flightNumber} onChange={e => updateField('flightNumber', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Payment Method</label>
                  <select value={form.paymentMethod} onChange={e => updateField('paymentMethod', e.target.value as 'card' | 'cash')} className="input-field">
                    <option value="card" className="bg-navy">Card</option>
                    <option value="cash" className="bg-navy">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Payment Status</label>
                  <select value={form.paymentStatus} onChange={e => updateField('paymentStatus', e.target.value as 'pending' | 'paid' | 'failed')} className="input-field">
                    <option value="pending" className="bg-navy text-gold">Pending</option>
                    <option value="paid" className="bg-navy text-emerald-400">Paid</option>
                    <option value="failed" className="bg-navy text-red-400">Failed</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Wait Buffer (mins)</label>
                  <input type="number" min="0" value={form.waitBufferMins} onChange={e => updateField('waitBufferMins', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Planned Wait (mins)</label>
                  <input type="number" min="0" value={form.plannedWaitMins} onChange={e => updateField('plannedWaitMins', e.target.value)} className="input-field" />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-sand/60">Special Requests</label>
                  <textarea value={form.specialRequests} onChange={e => updateField('specialRequests', e.target.value)} rows={3} className="input-field min-h-[96px]" />
                </div>
                <label className="flex items-center gap-3 rounded-xl border border-gold/15 bg-white/5 px-3 py-3 text-sm text-sand md:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.isRoundTrip}
                    onChange={e => updateField('isRoundTrip', e.target.checked)}
                    className="h-4 w-4 rounded border-gold/30 bg-transparent"
                  />
                  Round trip enabled
                </label>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            id="snapshot"
            eyebrow="Snapshot"
            title="Live snapshot"
            isActive={activeSection === 'snapshot'}
          >
            <div className="glass-dark rounded-2xl border border-gold/15 p-4">
              <div className="space-y-3">
                {metaCards.map(card => (
                  <Info key={card.label} label={card.label} value={card.value} />
                ))}
                <Info label="Selected Customer" value={userOptions.find(option => option._id === form.userId)?.label || optionLabelFromRef(form.userId, '-')} />
                <Info label="Selected Driver" value={driverOptions.find(option => option._id === form.driverId)?.label || optionLabelFromRef(form.driverId, 'Unassigned')} />
                <Info label="Selected Vehicle" value={vehicleOptions.find(option => option._id === form.vehicleId)?.label || optionLabelFromRef(form.vehicleId, 'Unassigned')} />
                <Info label="Selected Ride Type" value={rideTypeOptions.find(option => option._id === form.rideTypeId)?.label || optionLabelFromRef(form.rideTypeId, '-')} />
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            id="locations"
            eyebrow="Route"
            title="Pickup & destination"
            isActive={activeSection === 'locations'}
          >
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="glass-dark rounded-2xl border border-gold/15 p-4">
                <p className="mb-4 text-[11px] uppercase tracking-[0.16em] text-gold/75">Pickup Location</p>
                <div className="grid grid-cols-1 gap-3">
                  <input value={form.pickupLocation.name} onChange={e => updateLocation('pickupLocation', 'name', e.target.value)} className="input-field" placeholder="Location name" />
                  <input value={form.pickupLocation.address} onChange={e => updateLocation('pickupLocation', 'address', e.target.value)} className="input-field" placeholder="Address" />
                  <select value={form.pickupLocation.type} onChange={e => updateLocation('pickupLocation', 'type', e.target.value)} className="input-field">
                    <option value="airport" className="bg-navy">Airport</option>
                    <option value="hotel" className="bg-navy">Hotel</option>
                    <option value="attraction" className="bg-navy">Attraction</option>
                    <option value="custom" className="bg-navy">Custom</option>
                  </select>
                  <input value={form.pickupLocation.refId} onChange={e => updateLocation('pickupLocation', 'refId', e.target.value)} className="input-field" placeholder="Reference ID (optional)" />
                  <input value={form.pickupLocation.coordinates} onChange={e => updateLocation('pickupLocation', 'coordinates', e.target.value)} className="input-field" placeholder="Coordinates: 25.2048, 55.2708" />
                </div>
              </div>

              <div className="glass-dark rounded-2xl border border-gold/15 p-4">
                <p className="mb-4 text-[11px] uppercase tracking-[0.16em] text-gold/75">Destination</p>
                <div className="grid grid-cols-1 gap-3">
                  <input value={form.destination.name} onChange={e => updateLocation('destination', 'name', e.target.value)} className="input-field" placeholder="Location name" />
                  <input value={form.destination.address} onChange={e => updateLocation('destination', 'address', e.target.value)} className="input-field" placeholder="Address" />
                  <select value={form.destination.type} onChange={e => updateLocation('destination', 'type', e.target.value)} className="input-field">
                    <option value="airport" className="bg-navy">Airport</option>
                    <option value="hotel" className="bg-navy">Hotel</option>
                    <option value="attraction" className="bg-navy">Attraction</option>
                    <option value="custom" className="bg-navy">Custom</option>
                  </select>
                  <input value={form.destination.refId} onChange={e => updateLocation('destination', 'refId', e.target.value)} className="input-field" placeholder="Reference ID (optional)" />
                  <input value={form.destination.coordinates} onChange={e => updateLocation('destination', 'coordinates', e.target.value)} className="input-field" placeholder="Coordinates: 25.2048, 55.2708" />
                </div>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            id="addons"
            eyebrow="Extras"
            title="Add-ons"
            isActive={activeSection === 'addons'}
          >
            <div className="glass-dark rounded-2xl border border-gold/15 p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex items-center gap-3 rounded-xl border border-gold/15 bg-white/5 px-3 py-3 text-sm text-sand">
                  <input
                    type="checkbox"
                    checked={form.addOns.meetAndGreet}
                    onChange={e => setForm({ ...form, addOns: { ...form.addOns, meetAndGreet: e.target.checked } })}
                    className="h-4 w-4 rounded border-gold/30 bg-transparent"
                  />
                  Meet and greet
                </label>
                <div>
                  <label className="mb-1 block text-xs text-sand/60">Extra luggage bags</label>
                  <input
                    type="number"
                    min="0"
                    value={form.addOns.extraLuggageBags}
                    onChange={e => setForm({ ...form, addOns: { ...form.addOns, extraLuggageBags: e.target.value } })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            id="advanced"
            eyebrow="Management"
            title="Advanced details"
            isActive={activeSection === 'advanced'}
          >
            <div className="space-y-6">
              {/* Legs Editor */}
              <div className="glass-dark rounded-2xl border border-gold/15 p-5">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gold/75 font-bold">Trip Legs & Stops</p>
                  <button 
                    onClick={() => setLegs([...legs, { pickupLocation: { name: '', address: '', type: 'custom' }, destination: { name: '', address: '', type: 'custom' }, pickupTime: new Date().toISOString() }])}
                    className="text-[10px] bg-gold/10 hover:bg-gold/20 text-gold px-2 py-1 rounded-lg transition-colors border border-gold/20"
                  >
                    + Add Leg
                  </button>
                </div>
                {legs.length === 0 ? (
                  <p className="text-xs text-sand/40 italic py-4 text-center">No additional legs defined for this trip.</p>
                ) : (
                  <div className="space-y-4">
                    {legs.map((leg, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white/2 border border-white/5 relative group">
                        <button 
                          onClick={() => setLegs(legs.filter((_, i) => i !== idx))}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 transition-all"
                        >
                          ✕
                        </button>
                        <p className="text-[10px] text-sand/30 font-bold mb-3 uppercase tracking-tighter">Leg {idx + 1}</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input 
                            value={leg.pickupLocation.name} 
                            onChange={e => {
                              const next = [...legs]; next[idx].pickupLocation.name = e.target.value; setLegs(next)
                            }}
                            className="input-field text-xs" 
                            placeholder="Pickup name"
                          />
                          <input 
                            value={leg.destination.name} 
                            onChange={e => {
                              const next = [...legs]; next[idx].destination.name = e.target.value; setLegs(next)
                            }}
                            className="input-field text-xs" 
                            placeholder="Destination name"
                          />
                          <DateField 
                            type="datetime-local" 
                            value={formatDateTimeInput(leg.pickupTime)} 
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              const next = [...legs]; next[idx].pickupTime = new Date(e.target.value).toISOString(); setLegs(next)
                            }}
                            className="h-[38px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status History Timeline */}
              <div className="glass-dark rounded-2xl border border-gold/15 p-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-gold/75 font-bold mb-6 pb-2 border-b border-white/5">Booking History</p>
                <div className="relative space-y-6 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[1px] before:bg-white/10">
                  {statusHistory.length === 0 ? (
                    <p className="text-xs text-sand/40 italic ml-8">No history events recorded.</p>
                  ) : (
                    statusHistory.map((h, i) => (
                      <div key={i} className="relative pl-10">
                        <div className="absolute left-0 top-1 w-[35px] h-[35px] rounded-full border border-gold/20 bg-navy flex items-center justify-center z-10">
                          <span className="text-gold text-[10px] font-bold">{i + 1}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/2 border border-white/5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-sand uppercase tracking-wider">{h.status.replace(/_/g, ' ')}</span>
                            <span className="text-[10px] text-sand/40">{new Date(h.timestamp).toLocaleString('en-AE', { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                          {h.note && <p className="text-[11px] text-sand/60 italic">{h.note}</p>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  )
}
