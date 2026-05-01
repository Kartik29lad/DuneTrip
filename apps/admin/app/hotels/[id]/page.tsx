'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { SettingsCard, SettingsNav, SectionNavItem } from '../../../components/settings-layout'
import { SelectField } from '@dunetrip/ui'
import SectionBuilder from '@/components/ui/SectionBuilder'
import ArrayFieldEditor from '@/components/ui/ArrayFieldEditor'

type HotelForm = {
  name: string
  slug: string
  category: string
  stars: number
  rating?: number
  reviewCount?: number
  description: string
  shortDescription: string
  coverImage: string
  gallery: any[] // Object array now
  phone: string
  website: string
  email?: string
  checkInTime: string
  checkOutTime: string
  isFeatured: boolean
  isActive: boolean
  address: string
  area: string
  city: string
  country?: string
  lat: number
  lng: number
  transferPrice?: number
  distanceFromAirport?: number
  amenities: string
  tags: string
  sections: any[]
  highlights: any[]
  policies: any[]
  faq: any[]
  contacts: any[]
  seo: {
    title: string
    description: string
    ogImage: string
  }
  nearbyAttractions: string 
  relatedHotels: string 
}

const NAV_SECTIONS: SectionNavItem[] = [
  { id: 'summary', label: 'Summary', description: 'Headline info' },
  { id: 'location', label: 'Location', description: 'Area & coordinates' },
  { id: 'content', label: 'Content', description: 'Descriptions & sections' },
  { id: 'rich', label: 'Rich Content', description: 'Highlights & Contacts' },
  { id: 'legal', label: 'Policies & FAQ', description: 'Accordions' },
  { id: 'meta', label: 'Meta', description: 'SEO & Flags' },
]

const EMPTY: HotelForm = {
  name: '',
  category: 'luxury',
  stars: 5,
  description: '',
  shortDescription: '',
  coverImage: '',
  gallery: [],
  slug: '',
  phone: '',
  website: '',
  email: '',
  checkInTime: '15:00',
  checkOutTime: '12:00',
  rating: undefined,
  reviewCount: undefined,
  isFeatured: false,
  isActive: true,
  address: '',
  area: 'Downtown Dubai',
  city: 'Dubai',
  country: 'UAE',
  lat: 25.2048,
  lng: 55.2708,
  transferPrice: undefined,
  distanceFromAirport: undefined,
  amenities: '',
  tags: '',
  sections: [],
  highlights: [],
  policies: [],
  faq: [],
  contacts: [],
  seo: { title: '', description: '', ogImage: '' },
  nearbyAttractions: '',
  relatedHotels: '',
}

async function fetchHotel(id: string) {
  const res = await fetch(`/api/admin/hotels/${id}`, { credentials: 'include' })
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? json
}

export default function HotelDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const hotelId = params?.id ?? ''

  const [form, setForm] = useState<HotelForm>({ ...EMPTY })
  const [activeId, setActiveId] = useState('summary')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      setError(null)
      if (hotelId === 'new') {
        setForm({ ...EMPTY })
        setLoading(false)
        return
      }
      const data = await fetchHotel(hotelId)
      if (!alive) return
      if (!data) {
        setError('Unable to load hotel')
        setLoading(false)
        return
      }
      setForm({
        ...EMPTY,
        name: data.name ?? '',
        slug: data.slug ?? '',
        category: data.category ?? 'luxury',
        stars: data.stars ?? 5,
        rating: data.rating,
        reviewCount: data.reviewCount,
        description: data.description ?? '',
        shortDescription: data.shortDescription ?? '',
        coverImage: data.coverImage ?? '',
        gallery: data.gallery || [],
        phone: data.phone ?? '',
        website: data.website ?? '',
        email: data.email ?? '',
        checkInTime: data.checkInTime ?? '15:00',
        checkOutTime: data.checkOutTime ?? '12:00',
        isFeatured: !!data.isFeatured,
        isActive: !!data.isActive,
        address: data.location?.address ?? '',
        area: data.location?.area ?? 'Downtown Dubai',
        city: data.location?.city ?? 'Dubai',
        country: data.location?.country ?? 'UAE',
        lat: data.location?.coordinates?.[1] ?? 25.2048,
        lng: data.location?.coordinates?.[0] ?? 55.2708,
        transferPrice: data.transferPrice,
        distanceFromAirport: data.distanceFromAirport,
        amenities: (data.amenities ?? []).join(', '),
        tags: (data.tags ?? []).join(', '),
        sections: data.sections ?? [],
        highlights: data.highlights ?? [],
        policies: data.policies ?? [],
        faq: data.faq ?? [],
        contacts: data.contacts ?? [],
        seo: {
          title: data.seo?.title || '',
          description: data.seo?.description || '',
          ogImage: data.seo?.ogImage || '',
        },
        nearbyAttractions: (data.nearbyAttractions ?? []).join(', '),
        relatedHotels: (data.relatedHotels ?? []).join(', '),
      })
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [hotelId])

  const payload = useMemo(() => ({
    ...form,
    amenities: form.amenities ? form.amenities.split(',').map(s => s.trim()).filter(Boolean) : [],
    tags: form.tags ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : [],
    // Sanitize gallery: Filter out any items with empty URLs to prevent validation failures
    gallery: (form.gallery || []).filter(g => g && g.url?.trim()),
    images: (form.gallery || []).map(g => g.url).filter(Boolean),
    location: {
      address: form.address,
      area: form.area,
      city: form.city,
      country: form.country,
      coordinates: [Number(form.lng || 0), Number(form.lat || 0)],
    },
    nearbyAttractions: form.nearbyAttractions ? form.nearbyAttractions.split(',').map(s => s.trim()).filter(Boolean) : [],
    relatedHotels: form.relatedHotels ? form.relatedHotels.split(',').map(s => s.trim()).filter(Boolean) : [],
    // Sanitize sections: ensure they have at least content
    sections: (form.sections || []).filter(s => s && (s.title || s.content || s.image)),
  }), [form])

  async function uploadFile(file: File) {
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('alt', `Hotel Image - ${form.name}`)
      
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: fd,
        credentials: 'include'
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.message || 'Upload failed')
      return json.data.url as string
    } catch (err: any) {
      setError(`Upload failed: ${err.message}`)
      return null
    }
  }

  async function save() {
    setSaving(true)
    try {
      const method = hotelId === 'new' ? 'POST' : 'PUT'
      const endpoint = hotelId === 'new' ? '/api/admin/hotels' : `/api/admin/hotels/${hotelId}`
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || json?.success === false) throw new Error(json?.message || 'Save failed')
      const id = hotelId === 'new' ? json?.data?._id : hotelId
      if (id && hotelId === 'new') router.push(`/hotels/${id}`)
    } catch (err: any) {
      setError(err?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function deleteHotel() {
    if (hotelId === 'new') return
    if (!confirm('Delete this hotel?')) return
    await fetch(`/api/admin/hotels/${hotelId}`, { method: 'DELETE', credentials: 'include' })
    router.push('/hotels')
  }

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-sand/60 mb-1">Hotel Detail Suite</p>
          <h1 className="font-display text-3xl text-sand">{form.name || 'New Hotel'}</h1>
          {hotelId !== 'new' && <p className="text-sand/50 text-sm mt-1 uppercase tracking-widest text-[10px]">Database ID: {hotelId}</p>}
        </div>
        <Link href="/hotels" className="btn-secondary">← Back to Hotels</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading && <div className="text-sand/60 text-sm">Loading hotel data…</div>}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <SettingsNav sections={NAV_SECTIONS} activeId={activeId} onSelect={setActiveId} />
            </div>
          </div>
          <div className="space-y-5">
            <div className="lg:hidden">
              <SettingsNav
                sections={NAV_SECTIONS}
                activeId={activeId}
                onSelect={setActiveId}
                orientation="horizontal"
              />
            </div>

            <SettingsCard id="summary" eyebrow="Headline" title="General Info" isActive={activeId === 'summary'}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-sm">Name</label>
                    <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label-sm">Slug (URL)</label>
                    <input className="input-field" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="burj-al-arab" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <SelectField
                    label="Category"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    options={['budget','midrange','luxury','ultra-luxury'].map(c => ({ value: c, label: c.toUpperCase() }))}
                  />
                  <SelectField
                    label="Stars"
                    value={String(form.stars)}
                    onChange={e => setForm({ ...form, stars: Number(e.target.value) })}
                    options={[1,2,3,4,5,6,7].map(s => ({ value: String(s), label: `${s} ★` }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-sm">Rating (0-5)</label>
                    <input className="input-field" type="number" step="0.1" value={form.rating ?? ''} onChange={e => setForm({ ...form, rating: e.target.value === '' ? undefined : Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="label-sm">Review Count</label>
                    <input className="input-field" type="number" value={form.reviewCount ?? ''} onChange={e => setForm({ ...form, reviewCount: e.target.value === '' ? undefined : Number(e.target.value) })} />
                  </div>
                </div>
                <div>
                  <label className="label-sm">Short Catchy Subtitle</label>
                  <input className="input-field font-medium italic" value={form.shortDescription} onChange={e => setForm({ ...form, shortDescription: e.target.value })} placeholder="Ex: An icon of architectural innovation..." />
                </div>
                <div>
                  <label className="label-sm">Full Description</label>
                  <textarea className="input-field" rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="location" eyebrow="Geolocation" title="Mapping Data" isActive={activeId === 'location'}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-sm">Area (ex: Dubai Marina)</label>
                  <input className="input-field" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Full Address</label>
                  <input className="input-field" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">City</label>
                  <input className="input-field" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                    <label className="label-sm">Country</label>
                    <input className="input-field" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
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
            </SettingsCard>

            <SettingsCard id="content" eyebrow="Visuals" title="Gallery & Sections" isActive={activeId === 'content'}>
              <div className="space-y-6">
                <div>
                  <label className="label-sm">Hero Image URL</label>
                  <input className="input-field border-gold/30 bg-gold/5" value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })} placeholder="https://..." />
                </div>
                
                <ArrayFieldEditor 
                  label="Detailed Photo Gallery"
                  items={form.gallery}
                  onChange={items => setForm({ ...form, gallery: items })}
                  fields={[
                    { key: 'url', label: 'Image URL', type: 'text', placeholder: 'https://...' },
                    { key: 'alt', label: 'Alt Text', type: 'text', placeholder: 'Room view' },
                    { key: 'isVisible', label: 'Show', type: 'boolean' }
                  ]}
                  newItemTemplate={{ url: '', alt: '', isVisible: true, sortOrder: 0 }}
                />

                <div className="pt-4 border-t border-gold/10">
                  <label className="label-sm mb-4">Editorial Sections</label>
                  <SectionBuilder
                    sections={form.sections}
                    onChange={next => setForm({ ...form, sections: next })}
                    onUploadImage={uploadFile}
                  />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="rich" eyebrow="Rich Content" title="Engagement & Contacts" isActive={activeId === 'rich'}>
               <div className="space-y-8">
                  <ArrayFieldEditor 
                    label="Highlights (Icon + Text)"
                    items={form.highlights}
                    onChange={items => setForm({ ...form, highlights: items })}
                    fields={[
                      { key: 'icon', label: 'Icon (Emoji)', type: 'text', placeholder: '🏊' },
                      { key: 'text', label: 'Short Header', type: 'text', placeholder: 'Olympic Size Pool' },
                      { key: 'isVisible', label: 'Visible', type: 'boolean' }
                    ]}
                    newItemTemplate={{ icon: '✨', text: '', isVisible: true, sortOrder: 0 }}
                  />

                  <ArrayFieldEditor 
                    label="Contact Methods"
                    items={form.contacts}
                    onChange={items => setForm({ ...form, contacts: items })}
                    fields={[
                      { key: 'label', label: 'Label', type: 'text', placeholder: 'Official WhatsApp' },
                      { key: 'type', label: 'Type', type: 'select', options: [
                        { value: 'phone', label: 'Phone' },
                        { value: 'email', label: 'Email' },
                        { value: 'link', label: 'Website' },
                        { value: 'whatsapp', label: 'WhatsApp' }
                      ]},
                      { key: 'value', label: 'Value/Link', type: 'text', placeholder: '+971...' },
                      { key: 'isVisible', label: 'Show', type: 'boolean' }
                    ]}
                    newItemTemplate={{ label: '', type: 'phone', value: '', isVisible: true, sortOrder: 0 }}
                  />
               </div>
            </SettingsCard>

            <SettingsCard id="legal" eyebrow="Accordions" title="Policies & FAQ" isActive={activeId === 'legal'}>
               <div className="space-y-8">
                  <ArrayFieldEditor 
                    label="Hotel Policies"
                    items={form.policies}
                    onChange={items => setForm({ ...form, policies: items })}
                    fields={[
                      { key: 'title', label: 'Policy Title', type: 'text', placeholder: 'Cancellation' },
                      { key: 'content', label: 'Details', type: 'textarea', placeholder: 'Full refund 24h before...' },
                      { key: 'isVisible', label: 'Show', type: 'boolean' }
                    ]}
                    newItemTemplate={{ title: '', content: '', isVisible: true, sortOrder: 0 }}
                  />

                  <ArrayFieldEditor 
                    label="Hotel FAQ"
                    items={form.faq}
                    onChange={items => setForm({ ...form, faq: items })}
                    fields={[
                      { key: 'question', label: 'Question', type: 'text', placeholder: 'Is there parking?' },
                      { key: 'answer', label: 'Answer', type: 'textarea', placeholder: 'Yes, valet is free...' },
                      { key: 'isVisible', label: 'Show', type: 'boolean' }
                    ]}
                    newItemTemplate={{ question: '', answer: '', isVisible: true, sortOrder: 0 }}
                  />
               </div>
            </SettingsCard>

            <SettingsCard id="meta" eyebrow="Settings" title="Meta, Tags & SEO" isActive={activeId === 'meta'}>
              <div className="space-y-6">
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-sm">Primary Phone</label>
                      <input className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="label-sm">Email Address</label>
                      <input className="input-field" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div>
                      <label className="label-sm">Website URL</label>
                      <input className="input-field" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
                    </div>
                    <div>
                      <label className="label-sm">Transfer Price (AED)</label>
                      <input className="input-field font-bold text-gold" type="number" value={form.transferPrice ?? ''} onChange={e => setForm({ ...form, transferPrice: Number(e.target.value) || undefined })} />
                    </div>
                    <div>
                        <label className="label-sm">Distance from Airport (km)</label>
                        <input className="input-field" type="number" step="0.1" value={form.distanceFromAirport ?? ''} onChange={e => setForm({ ...form, distanceFromAirport: Number(e.target.value) || undefined })} />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label-sm">Check-in Time</label>
                      <input className="input-field" value={form.checkInTime} onChange={e => setForm({ ...form, checkInTime: e.target.value })} />
                    </div>
                    <div>
                      <label className="label-sm">Check-out Time</label>
                      <input className="input-field" value={form.checkOutTime} onChange={e => setForm({ ...form, checkOutTime: e.target.value })} />
                    </div>
                  </div>

                <div>
                  <label className="label-sm">Amenities (comma separated list)</label>
                  <textarea className="input-field" rows={2} value={form.amenities} onChange={e => setForm({ ...form, amenities: e.target.value })} />
                </div>
                
                <div>
                  <label className="label-sm">Tags (comma separated)</label>
                  <input className="input-field" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="label-sm">Related Hotels (Slugs, comma sep)</label>
                      <input className="input-field" value={form.relatedHotels} onChange={e => setForm({ ...form, relatedHotels: e.target.value })} placeholder="slug-1, slug-2" />
                   </div>
                   <div>
                      <label className="label-sm">Nearby Attractions (Slugs, comma sep)</label>
                      <input className="input-field" value={form.nearbyAttractions} onChange={e => setForm({ ...form, nearbyAttractions: e.target.value })} placeholder="slug-1, slug-2" />
                   </div>
                </div>

                <div className="p-5 border border-gold/10 rounded-xl space-y-3 bg-navy/20">
                    <p className="text-[10px] text-gold uppercase tracking-widest font-black flex items-center gap-2">
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                       Search Engine Optimization (SEO)
                    </p>
                    <div>
                       <label className="label-sm">Meta Title</label>
                       <input className="input-field" value={form.seo.title} onChange={e => setForm({ ...form, seo: { ...form.seo, title: e.target.value }})} />
                    </div>
                    <div>
                       <label className="label-sm">Meta Description</label>
                       <textarea className="input-field" rows={2} value={form.seo.description} onChange={e => setForm({ ...form, seo: { ...form.seo, description: e.target.value }})} />
                    </div>
                    <div>
                       <label className="label-sm">OG Share Image (URL)</label>
                       <input className="input-field" value={form.seo.ogImage} onChange={e => setForm({ ...form, seo: { ...form.seo, ogImage: e.target.value }})} />
                    </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-4">
                  <label className="inline-flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-gold/20 text-gold focus:ring-gold bg-navy" checked={form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} />
                    <span className="text-xs uppercase tracking-widest font-bold text-sand/60 group-hover:text-gold transition-colors underline underline-offset-4 decoration-gold/20">Featured Property</span>
                  </label>
                  <label className="inline-flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-gold/20 text-gold focus:ring-gold bg-navy" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
                    <span className="text-xs uppercase tracking-widest font-bold text-sand/60 group-hover:text-gold transition-colors underline underline-offset-4 decoration-gold/20">Published & Visible</span>
                  </label>
                </div>
              </div>
            </SettingsCard>

            <div className="flex gap-4 pt-6 border-t border-gold/10">
              <button className="btn-primary flex-grow sm:flex-initial px-12 py-4 text-sm font-black tracking-widest" onClick={save} disabled={saving}>
                {saving ? 'UPDATING DB…' : 'SAVE CHANGES'}
              </button>
              {hotelId !== 'new' && (
                <button className="btn-danger opacity-50 hover:opacity-100 px-6" onClick={deleteHotel}>REMOVE</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
