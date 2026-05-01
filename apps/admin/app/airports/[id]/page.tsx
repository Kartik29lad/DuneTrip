'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { SettingsCard, SettingsNav, type SectionNavItem } from '../../../components/settings-layout'
import SectionBuilder from '@/components/ui/SectionBuilder'
import ArrayFieldEditor from '@/components/ui/ArrayFieldEditor'

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────
type Terminal = {
  name: string
  description: string
  airlines: string
  facilities: string
  pickupZone: string
  sortOrder: number
}

type Facility = {
  label: string
  available: boolean
  note: string
}

type Transport = {
  type: string
  details: string
  operatingHours: string
}

type DuneTripService = {
  label: string
  detail: string
}

type TechSpec = {
  key: string
  value: string
}

type AirportForm = {
  name: string
  slug: string
  code: string
  icaoCode: string
  city: string
  country: string
  description: string
  shortDescription: string
  coverImage: string
  images: string
  address: string
  area: string
  lat: number
  lng: number
  technicalSpecs: TechSpec[]
  terminals: Terminal[]
  facilities: Facility[]
  transport: Transport[]
  dunetripServices: DuneTripService[]
  amenities: string
  sections: { title: string; content: string; image?: string }[]
  importantNotes: string
  transferHighlights: { destination: string; duration: string; price: string }[]
  seo: { title: string; description: string; ogImage: string }
  isActive: boolean
}

// ────────────────────────────────────────────────────────────
// Constants
// ────────────────────────────────────────────────────────────
const NAV_SECTIONS: SectionNavItem[] = [
  { id: 'summary',   label: 'Summary',    description: 'Core info & specs' },
  { id: 'terminals', label: 'Terminals',  description: 'T1, T2, T3 logistics' },
  { id: 'facilities',label: 'Facilities', description: 'Amenities & transport' },
  { id: 'transfers', label: 'Transfers',   description: 'Notes & pricing' },
  { id: 'content',   label: 'Content',    description: 'Storytelling sections' },
  { id: 'meta',      label: 'Meta',       description: 'SEO & publishing' },
]

const DEFAULT_FACILITIES: Facility[] = [
  { label: 'Free Wi-Fi',         available: true,  note: '' },
  { label: 'Currency Exchange',  available: true,  note: '' },
  { label: 'ATMs',               available: true,  note: '' },
  { label: 'Duty Free',          available: true,  note: '' },
  { label: 'Airport Hotel',      available: false, note: '' },
  { label: 'Lounges',            available: true,  note: '' },
  { label: 'Prayer Rooms',       available: true,  note: '' },
  { label: 'Medical Centre',     available: false, note: '' },
  { label: 'Pharmacy',           available: false, note: '' },
  { label: 'Kids Play Area',     available: false, note: '' },
  { label: 'Luggage Storage',    available: false, note: '' },
  { label: 'Metro Connection',   available: false, note: '' },
  { label: 'Bus Connection',     available: false, note: '' },
  { label: 'Taxi Rank',          available: true,  note: '' },
  { label: 'Car Rental',         available: false, note: '' },
]

const EMPTY: AirportForm = {
  name: '',
  slug: '',
  code: '',
  icaoCode: '',
  city: 'Dubai',
  country: 'UAE',
  description: '',
  shortDescription: '',
  coverImage: '',
  images: '',
  address: '',
  area: '',
  lat: 25.2532,
  lng: 55.3657,
  technicalSpecs: [
    { key: 'IATA Code', value: '' },
    { key: 'ICAO Code', value: '' },
    { key: 'Operator',  value: '' },
    { key: 'Opened',    value: '' },
    { key: 'Runways',   value: '' },
    { key: 'Terminals', value: '' },
    { key: 'Annual Passengers', value: '' },
    { key: 'Airlines Served',   value: '' },
    { key: 'Destinations',      value: '' },
    { key: 'Distance from Downtown Dubai', value: '' },
    { key: 'Distance from Dubai Marina',   value: '' },
  ],
  terminals: [],
  facilities: DEFAULT_FACILITIES,
  transport: [],
  dunetripServices: [],
  amenities: '',
  sections: [],
  importantNotes: '',
  transferHighlights: [],
  seo: { title: '', description: '', ogImage: '' },
  isActive: true,
}

// ────────────────────────────────────────────────────────────
// Safe JSON fetch helper
// ────────────────────────────────────────────────────────────
async function safeJson(res: Response) {
  const text = await res.text()
  try { return text ? JSON.parse(text) : {} } catch { return {} }
}

// ────────────────────────────────────────────────────────────
// Fetch
// ────────────────────────────────────────────────────────────
async function fetchAirport(id: string) {
  const res = await fetch(`/api/admin/airports/${id}`, { credentials: 'include' })
  if (!res.ok) return null
  const json = await safeJson(res)
  return json.data ?? json
}

// ────────────────────────────────────────────────────────────
// Page Component
// ────────────────────────────────────────────────────────────
export default function AirportDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const airportId = params?.id ?? ''

  const [form, setForm] = useState<AirportForm>({ ...EMPTY })
  const [activeId, setActiveId] = useState('summary')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // ── Load ──────────────────────────────────────────────────
  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      setError(null)
      if (airportId === 'new') {
        setForm({ ...EMPTY })
        setLoading(false)
        return
      }
      const data = await fetchAirport(airportId)
      if (!alive) return
      if (!data) {
        setError('Unable to load airport')
        setLoading(false)
        return
      }
      setForm({
        ...EMPTY,
        name:             data.name ?? '',
        slug:             data.slug ?? '',
        code:             data.code ?? '',
        icaoCode:         data.icaoCode ?? '',
        city:             data.city ?? 'Dubai',
        country:          data.country ?? 'UAE',
        description:      data.description ?? '',
        shortDescription: data.shortDescription ?? '',
        coverImage:       data.coverImage ?? '',
        images:           (data.images ?? []).join(', '),
        address:          data.location?.address ?? '',
        area:             data.location?.area ?? '',
        lat:              data.location?.coordinates?.[1] ?? 25.2532,
        lng:              data.location?.coordinates?.[0] ?? 55.3657,
        technicalSpecs:   data.technicalSpecs?.length ? data.technicalSpecs : EMPTY.technicalSpecs,
        terminals:        data.terminals ?? [],
        facilities:       data.facilities?.length ? data.facilities : DEFAULT_FACILITIES,
        transport:        data.transport ?? [],
        dunetripServices: data.dunetripServices ?? [],
        amenities:        (data.amenities ?? []).join(', '),
        sections:         data.sections ?? [],
        importantNotes:   data.importantNotes ?? '',
        transferHighlights: data.transferHighlights ?? [],
        seo: {
          title:       data.seo?.title ?? '',
          description: data.seo?.description ?? '',
          ogImage:     data.seo?.ogImage ?? '',
        },
        isActive: data.isActive !== false,
      })
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [airportId])

  // ── Payload ───────────────────────────────────────────────
  const payload = useMemo(() => ({
    ...form,
    images:    form.images ? form.images.split(',').map(s => s.trim()).filter(Boolean) : [],
    amenities: form.amenities ? form.amenities.split(',').map(s => s.trim()).filter(Boolean) : [],
    location: {
      address:     form.address,
      area:        form.area,
      city:        form.city,
      country:     form.country,
      coordinates: [Number(form.lng || 0), Number(form.lat || 0)],
    },
    sections: (form.sections || []).filter(s => s && (s.title || s.content || s.image)),
  }), [form])

  // ── Image Upload ──────────────────────────────────────────
  async function uploadFile(file: File): Promise<string | null> {
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('alt', `Airport Image - ${form.name}`)
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd, credentials: 'include' })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.message || 'Upload failed')
      return json.data.url as string
    } catch (err: unknown) {
      setError(`Upload failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
      return null
    }
  }

  // ── Save ──────────────────────────────────────────────────
  async function save() {
    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      const method   = airportId === 'new' ? 'POST' : 'PUT'
      const endpoint = airportId === 'new' ? '/api/admin/airports' : `/api/admin/airports/${airportId}`
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const json = await safeJson(res)
      if (!res.ok || json?.success === false) throw new Error(json?.message || `Save failed (${res.status})`)
      const id = airportId === 'new' ? json?.data?._id : airportId
      if (id && airportId === 'new') router.push(`/airports/${id}`)
      setNotice('Airport saved successfully.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Delete ────────────────────────────────────────────────
  async function deleteAirport() {
    if (airportId === 'new') return
    if (!confirm('Delete this airport? This cannot be undone.')) return
    const res = await fetch(`/api/admin/airports/${airportId}`, { method: 'DELETE', credentials: 'include' })
    if (res.ok) router.push('/airports')
    else {
      const json = await safeJson(res)
      setError(json?.message || 'Delete failed')
    }
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="admin-page animate-fadeUp space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-sand/60 mb-1">Airport Editorial Suite</p>
          <h1 className="font-display text-3xl text-sand">
            {form.name || 'New Airport'}
            {form.code && <span className="ml-3 text-gold font-mono text-xl">({form.code})</span>}
          </h1>
          {airportId !== 'new' && (
            <p className="text-sand/40 text-[10px] mt-1 uppercase tracking-widest">ID: {airportId}</p>
          )}
        </div>
        <Link href="/airports" className="btn-secondary text-sm px-4 py-2">← Back to Airports</Link>
      </div>

      {notice && <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{notice}</div>}
      {error  && <div className="alert-error">{error}</div>}
      {loading && <div className="text-sand/60 text-sm">Loading airport data…</div>}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Sidebar Nav */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <SettingsNav sections={NAV_SECTIONS} activeId={activeId} onSelect={setActiveId} />
            </div>
          </div>

          <div className="space-y-5">
            {/* Mobile Nav */}
            <div className="lg:hidden">
              <SettingsNav sections={NAV_SECTIONS} activeId={activeId} onSelect={setActiveId} orientation="horizontal" />
            </div>

            {/* ── SUMMARY TAB ─────────────────────────────── */}
            <SettingsCard id="summary" eyebrow="Core Info" title="Airport Summary" isActive={activeId === 'summary'}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-sm">Full Name</label>
                    <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Dubai International Airport" />
                  </div>
                  <div>
                    <label className="label-sm">Slug (URL)</label>
                    <input className="input-field" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="dubai-international-airport" />
                  </div>
                  <div>
                    <label className="label-sm">IATA Code</label>
                    <input className="input-field font-mono font-bold text-gold tracking-widest uppercase" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="DXB" maxLength={4} />
                  </div>
                  <div>
                    <label className="label-sm">ICAO Code</label>
                    <input className="input-field font-mono uppercase" value={form.icaoCode} onChange={e => setForm({ ...form, icaoCode: e.target.value.toUpperCase() })} placeholder="OMDB" maxLength={4} />
                  </div>
                  <div>
                    <label className="label-sm">City</label>
                    <input className="input-field" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div>
                    <label className="label-sm">Country</label>
                    <input className="input-field" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="label-sm">Short Subtitle (Tagline)</label>
                  <input className="input-field italic" value={form.shortDescription} onChange={e => setForm({ ...form, shortDescription: e.target.value })} placeholder="World's busiest international hub…" />
                </div>

                <div>
                  <label className="label-sm">Full Overview / Description</label>
                  <textarea className="input-field" rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Write a rich editorial description of the airport…" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-sm">Area / District</label>
                    <input className="input-field" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} placeholder="Garhoud" />
                  </div>
                  <div>
                    <label className="label-sm">Full Address</label>
                    <input className="input-field" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                  </div>
                  <div>
                    <label className="label-sm">Latitude</label>
                    <input className="input-field" type="number" step="0.0001" value={form.lat} onChange={e => setForm({ ...form, lat: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="label-sm">Longitude</label>
                    <input className="input-field" type="number" step="0.0001" value={form.lng} onChange={e => setForm({ ...form, lng: Number(e.target.value) })} />
                  </div>
                </div>

                {/* Technical Specs Table */}
                <div className="pt-4 border-t border-gold/10">
                  <p className="text-[11px] uppercase tracking-widest font-semibold text-gold/70 mb-3">Technical Specs Table</p>
                  <div className="space-y-2">
                    {form.technicalSpecs.map((spec, idx) => (
                      <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                        <input
                          className="input-field text-sand/60 text-sm"
                          value={spec.key}
                          onChange={e => {
                            const next = [...form.technicalSpecs]
                            next[idx] = { ...next[idx], key: e.target.value }
                            setForm({ ...form, technicalSpecs: next })
                          }}
                          placeholder="Spec name (e.g. Runways)"
                        />
                        <input
                          className="input-field text-sm"
                          value={spec.value}
                          onChange={e => {
                            const next = [...form.technicalSpecs]
                            next[idx] = { ...next[idx], value: e.target.value }
                            setForm({ ...form, technicalSpecs: next })
                          }}
                          placeholder="Value (e.g. 2 parallel)"
                        />
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, technicalSpecs: form.technicalSpecs.filter((_, i) => i !== idx) })}
                          className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors flex items-center justify-center text-sm"
                        >×</button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, technicalSpecs: [...form.technicalSpecs, { key: '', value: '' }] })}
                      className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20 transition-all uppercase tracking-widest"
                    >+ Add Spec Row</button>
                  </div>
                </div>
              </div>
            </SettingsCard>

            {/* ── TERMINALS TAB ───────────────────────────── */}
            <SettingsCard id="terminals" eyebrow="Gate Operations" title="Terminal Logistics" isActive={activeId === 'terminals'}>
              <div className="space-y-4">
                <p className="text-xs text-sand/40">Define each terminal with its airlines, facilities, and DuneTrip pickup zones.</p>
                {form.terminals.map((terminal, idx) => (
                  <div key={idx} className="glass p-4 rounded-xl border border-white/5 space-y-3 relative group">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, terminals: form.terminals.filter((_, i) => i !== idx) })}
                      className="absolute top-3 right-3 w-6 h-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 text-sm"
                    >×</button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="label-sm">Terminal Name</label>
                        <input className="input-field font-bold" value={terminal.name}
                          onChange={e => { const t = [...form.terminals]; t[idx] = { ...t[idx], name: e.target.value }; setForm({ ...form, terminals: t }) }}
                          placeholder="Terminal 3 — Emirates Exclusive" />
                      </div>
                      <div>
                        <label className="label-sm">DuneTrip Pickup Zone</label>
                        <input className="input-field text-gold" value={terminal.pickupZone}
                          onChange={e => { const t = [...form.terminals]; t[idx] = { ...t[idx], pickupZone: e.target.value }; setForm({ ...form, terminals: t }) }}
                          placeholder="Door 5, Arrivals — Concourse A/B/C" />
                      </div>
                    </div>
                    <div>
                      <label className="label-sm">Description</label>
                      <textarea className="input-field resize-none" rows={2} value={terminal.description}
                        onChange={e => { const t = [...form.terminals]; t[idx] = { ...t[idx], description: e.target.value }; setForm({ ...form, terminals: t }) }}
                        placeholder="Brief overview of this terminal…" />
                    </div>
                    <div>
                      <label className="label-sm">Airlines Served (comma-separated)</label>
                      <input className="input-field" value={terminal.airlines}
                        onChange={e => { const t = [...form.terminals]; t[idx] = { ...t[idx], airlines: e.target.value }; setForm({ ...form, terminals: t }) }}
                        placeholder="Emirates, Qantas" />
                    </div>
                    <div>
                      <label className="label-sm">In-Terminal Facilities</label>
                      <input className="input-field" value={terminal.facilities}
                        onChange={e => { const t = [...form.terminals]; t[idx] = { ...t[idx], facilities: e.target.value }; setForm({ ...form, terminals: t }) }}
                        placeholder="160+ shops, 60+ restaurants, 8 lounges" />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, terminals: [...form.terminals, { name: '', description: '', airlines: '', facilities: '', pickupZone: '', sortOrder: form.terminals.length }] })}
                  className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20 transition-all uppercase tracking-widest"
                >+ Add Terminal</button>
              </div>
            </SettingsCard>

            {/* ── FACILITIES TAB ──────────────────────────── */}
            <SettingsCard id="facilities" eyebrow="Ground Operations" title="Facilities & Transport" isActive={activeId === 'facilities'}>
              <div className="space-y-6">
                {/* Facilities Checklist */}
                <div>
                  <p className="text-[11px] uppercase tracking-widest font-semibold text-gold/70 mb-3">Facility Checklist</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {form.facilities.map((f, idx) => (
                      <div key={idx} className="glass p-3 rounded-xl border border-white/5 flex items-center gap-3">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gold/20 text-gold bg-navy"
                          checked={f.available}
                          onChange={e => {
                            const next = [...form.facilities]
                            next[idx] = { ...next[idx], available: e.target.checked }
                            setForm({ ...form, facilities: next })
                          }}
                        />
                        <span className={`text-xs font-medium flex-1 ${f.available ? 'text-sand' : 'text-sand/40 line-through'}`}>{f.label}</span>
                        <input
                          className="text-[10px] bg-transparent border-b border-white/10 text-sand/40 w-28 focus:outline-none focus:border-gold/40 placeholder:text-sand/20"
                          value={f.note}
                          onChange={e => {
                            const next = [...form.facilities]
                            next[idx] = { ...next[idx], note: e.target.value }
                            setForm({ ...form, facilities: next })
                          }}
                          placeholder="Optional note..."
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transport */}
                <ArrayFieldEditor
                  label="Transport Connections (Metro, Bus, Taxi)"
                  items={form.transport}
                  onChange={items => setForm({ ...form, transport: items as Transport[] })}
                  fields={[
                    { key: 'type', label: 'Type', type: 'text', placeholder: 'Metro' },
                    { key: 'details', label: 'Details', type: 'text', placeholder: 'Red Line — 30 min to Downtown Dubai' },
                    { key: 'operatingHours', label: 'Operating Hours', type: 'text', placeholder: '5:50 AM – 1:00 AM' },
                  ]}
                  newItemTemplate={{ type: '', details: '', operatingHours: '' }}
                />

                {/* DuneTrip Services */}
                <ArrayFieldEditor
                  label="DuneTrip Service Details (Meet & Greet, Flight Tracking)"
                  items={form.dunetripServices}
                  onChange={items => setForm({ ...form, dunetripServices: items as DuneTripService[] })}
                  fields={[
                    { key: 'label', label: 'Service Label', type: 'text', placeholder: 'Meet & Greet' },
                    { key: 'detail', label: 'Detail', type: 'text', placeholder: 'Available at all 3 terminals' },
                  ]}
                  newItemTemplate={{ label: '', detail: '' }}
                />
              </div>
            </SettingsCard>

            {/* ── TRANSFERS TAB ───────────────────────────── */}
            <SettingsCard id="transfers" eyebrow="Customer Experience" title="Traveler Info & Pricing" isActive={activeId === 'transfers'}>
              <div className="space-y-6">
                <div>
                  <label className="label-sm">Important Notes for Travelers (Markdown/Tips)</label>
                  <textarea
                    className="input-field min-h-[150px] font-mono text-sm leading-relaxed"
                    value={form.importantNotes}
                    onChange={e => setForm({ ...form, importantNotes: e.target.value })}
                    placeholder="e.g. Check which airport your airline uses — many budget travelers accidentally book to DXB when their flight is DWC..."
                  />
                  <p className="text-[10px] text-sand/40 mt-2 uppercase tracking-widest italic">Displayed in high-visibility box on web page.</p>
                </div>

                <div className="pt-4 border-t border-gold/10">
                  <ArrayFieldEditor
                    label="Sample Transfer Times & Pricing"
                    items={form.transferHighlights}
                    onChange={items => setForm({ ...form, transferHighlights: items as any })}
                    fields={[
                      { key: 'destination', label: 'Destination', type: 'text', placeholder: 'Dubai Marina' },
                      { key: 'duration',    label: 'Est. Time',   type: 'text', placeholder: '35–45 min' },
                      { key: 'price',       label: 'Start Price', type: 'text', placeholder: 'AED 175' },
                    ]}
                    newItemTemplate={{ destination: '', duration: '', price: '' }}
                  />
                </div>
              </div>
            </SettingsCard>

            {/* ── CONTENT TAB ─────────────────────────────── */}
            <SettingsCard id="content" eyebrow="Visuals & Storytelling" title="Editorial Content" isActive={activeId === 'content'}>
              <div className="space-y-6">
                <div>
                  <label className="label-sm">Hero / Cover Image URL</label>
                  <input className="input-field border-gold/30 bg-gold/5" value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })} placeholder="https://…" />
                  {form.coverImage && (
                    <div className="mt-2 h-32 rounded-xl overflow-hidden border border-gold/20">
                      <img src={form.coverImage} alt="Cover" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="label-sm">Gallery Images (comma-separated URLs)</label>
                  <textarea className="input-field resize-none" rows={3} value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} placeholder="https://…, https://…" />
                </div>

                <div className="pt-4 border-t border-gold/10">
                  <label className="label-sm mb-4">Luxury Storytelling Sections</label>
                  <SectionBuilder
                    sections={form.sections}
                    onChange={next => setForm({ ...form, sections: next })}
                    onUploadImage={uploadFile}
                  />
                </div>
              </div>
            </SettingsCard>

            {/* ── META TAB ────────────────────────────────── */}
            <SettingsCard id="meta" eyebrow="Configuration" title="SEO & Publishing" isActive={activeId === 'meta'}>
              <div className="space-y-4">
                <div>
                  <label className="label-sm">Amenities (comma-separated)</label>
                  <textarea className="input-field resize-none" rows={2} value={form.amenities} onChange={e => setForm({ ...form, amenities: e.target.value })} placeholder="Lounges, Zen Gardens, IMAX, Duty Free…" />
                </div>

                <div className="p-5 border border-gold/10 rounded-xl space-y-3 bg-navy/20">
                  <p className="text-[10px] text-gold uppercase tracking-widest font-black">Search Engine Optimization</p>
                  <div>
                    <label className="label-sm">Meta Title</label>
                    <input className="input-field" value={form.seo.title} onChange={e => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })} placeholder="Dubai International Airport (DXB) | DuneTrip" />
                  </div>
                  <div>
                    <label className="label-sm">Meta Description</label>
                    <textarea className="input-field resize-none" rows={2} value={form.seo.description} onChange={e => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })} />
                  </div>
                  <div>
                    <label className="label-sm">OG Share Image URL</label>
                    <input className="input-field" value={form.seo.ogImage} onChange={e => setForm({ ...form, seo: { ...form.seo, ogImage: e.target.value } })} placeholder="https://…" />
                  </div>
                </div>

                <label className="inline-flex items-center gap-3 cursor-pointer group pt-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gold/20 text-gold focus:ring-gold bg-navy"
                    checked={form.isActive}
                    onChange={e => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span className="text-xs uppercase tracking-widest font-bold text-sand/60 group-hover:text-gold transition-colors underline underline-offset-4 decoration-gold/20">
                    Published & Visible on Site
                  </span>
                </label>
              </div>
            </SettingsCard>

            {/* Save / Delete Row */}
            <div className="flex gap-4 pt-6 border-t border-gold/10">
              <button
                className="btn-primary flex-grow sm:flex-initial px-12 py-4 text-sm font-black tracking-widest"
                onClick={save}
                disabled={saving}
              >
                {saving ? 'SAVING…' : 'SAVE CHANGES'}
              </button>
              {airportId !== 'new' && (
                <button className="btn-danger opacity-50 hover:opacity-100 px-6" onClick={deleteAirport}>
                  DELETE
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
