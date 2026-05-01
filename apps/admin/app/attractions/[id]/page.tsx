'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { SettingsCard, SettingsNav, SectionNavItem } from '../../../components/settings-layout'
import { SelectField } from '@dunetrip/ui'
import SectionBuilder from '@/components/ui/SectionBuilder'

type AttractionForm = {
  name: string
  slug: string
  category: string
  shortDescription: string
  description: string
  tips: string
  duration: string
  coverImage: string
  images: string
  address: string
  area: string
  city: string
  lat: number
  lng: number
  admissionAdult: string
  admissionChild: string
  admissionCurrency: string
  transferPrice: string
  distanceFromAirport: string
  tags: string
  openingHoursJson: string
  rating: string
  reviewCount: string
  isFeatured: boolean
  isActive: boolean
  sections: any[]
}

const EMPTY: AttractionForm = {
  name: '',
  slug: '',
  category: 'landmark',
  shortDescription: '',
  description: '',
  tips: '',
  duration: '',
  coverImage: '',
  images: '',
  address: '',
  area: 'Downtown Dubai',
  city: 'Dubai',
  lat: 25.2048,
  lng: 55.2708,
  admissionAdult: '',
  admissionChild: '',
  admissionCurrency: 'AED',
  transferPrice: '',
  distanceFromAirport: '',
  tags: '',
  openingHoursJson: '',
  rating: '',
  reviewCount: '',
  isFeatured: false,
  isActive: true,
  sections: [],
}

const NAV_SECTIONS: SectionNavItem[] = [
  { id: 'overview', label: 'Overview', description: 'Name, slug, copy' },
  { id: 'location', label: 'Location', description: 'Address & coordinates' },
  { id: 'media', label: 'Media', description: 'Cover & gallery' },
  { id: 'pricing', label: 'Pricing', description: 'Tickets & transfer' },
  { id: 'meta', label: 'Meta', description: 'Tags, hours, stats' },
  { id: 'content', label: 'Content', description: 'Sections builder' },
]

const CATEGORIES = ['landmark','adventure','cultural','shopping','beach','entertainment','dining','nature']

function isValidUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return false
  try {
    new URL(trimmed)
    return true
  } catch {
    return false
  }
}

async function fetchAttraction(id: string) {
  const res = await fetch(`/api/admin/attractions/${id}`, { credentials: 'include' })
  if (!res.ok) return null
  const json = await res.json()
  return json.data ?? json
}

export default function AttractionDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const attractionId = params?.id ?? ''

  const [form, setForm] = useState<AttractionForm>({ ...EMPTY })
  const [activeId, setActiveId] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      setError(null)
      if (attractionId === 'new') {
        setForm({ ...EMPTY })
        setLoading(false)
        return
      }
      const data = await fetchAttraction(attractionId)
      if (!alive) return
      if (!data) {
        setError('Unable to load attraction')
        setLoading(false)
        return
      }

      setForm({
        name: data.name ?? '',
        slug: data.slug ?? '',
        category: data.category ?? 'landmark',
        shortDescription: data.shortDescription ?? '',
        description: data.description ?? '',
        tips: data.tips ?? '',
        duration: data.duration ?? '',
        coverImage: data.coverImage ?? '',
        images: Array.isArray(data.images) ? data.images.join(', ') : '',
        address: data.location?.address ?? '',
        area: data.location?.area ?? 'Downtown Dubai',
        city: data.location?.city ?? 'Dubai',
        lat: data.location?.coordinates?.[1] ?? 25.2048,
        lng: data.location?.coordinates?.[0] ?? 55.2708,
        admissionAdult: data.admissionFee?.adult !== undefined ? String(data.admissionFee.adult) : '',
        admissionChild: data.admissionFee?.child !== undefined ? String(data.admissionFee.child) : '',
        admissionCurrency: data.admissionFee?.currency ?? 'AED',
        transferPrice: data.transferPrice !== undefined ? String(data.transferPrice) : '',
        distanceFromAirport: data.distanceFromAirport !== undefined ? String(data.distanceFromAirport) : '',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : '',
        openingHoursJson: data.openingHours ? JSON.stringify(data.openingHours, null, 2) : '',
        rating: data.rating !== undefined ? String(data.rating) : '',
        reviewCount: data.reviewCount !== undefined ? String(data.reviewCount) : '',
        isFeatured: !!data.isFeatured,
        isActive: !!data.isActive,
        sections: data.sections ?? [],
      })
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [attractionId])

  const validationError = useMemo(() => {
    if (!form.name.trim()) return 'Name is required'
    if (attractionId !== 'new' && !form.slug.trim()) return 'Slug is required'
    if (!form.shortDescription.trim()) return 'Short description is required'
    if (!form.description.trim()) return 'Description is required'
    if (!form.address.trim()) return 'Address is required'
    if (!form.area.trim()) return 'Area is required'
    if (!Number.isFinite(form.lat)) return 'Latitude must be a number'
    if (!Number.isFinite(form.lng)) return 'Longitude must be a number'
    if (!CATEGORIES.includes(form.category)) return 'Category is invalid'
    return null
  }, [form, attractionId])

  const payload = useMemo(() => {
    let openingHours: any = null
    const hoursText = form.openingHoursJson.trim()
    if (hoursText) {
      try {
        openingHours = JSON.parse(hoursText)
      } catch {
        // Keep undefined; validation handled on save.
      }
    }

    const images = form.images
      ? form.images.split(',').map((s: string) => s.trim()).filter(Boolean)
      : []

    const tags = form.tags
      ? form.tags.split(',').map((s: string) => s.trim()).filter(Boolean)
      : []

    const admissionAdult = form.admissionAdult.trim()
    const admissionChild = form.admissionChild.trim()
    const transferPrice = form.transferPrice.trim()
    const distanceFromAirport = form.distanceFromAirport.trim()
    const rating = form.rating.trim()
    const reviewCount = form.reviewCount.trim()

    // Sanitize sections: remove empty titles/content
    const validSections = form.sections.filter(s => s.title?.trim() || s.content?.trim())

    const next: Record<string, unknown> = {
      name: form.name,
      category: form.category,
      shortDescription: form.shortDescription,
      description: form.description,
      tips: form.tips ? form.tips : null,
      duration: form.duration ? form.duration : null,
      coverImage: form.coverImage ? form.coverImage : null,
      images,
      location: {
        address: form.address,
        area: form.area,
        city: form.city,
        coordinates: [Number(form.lng) || 55.2708, Number(form.lat) || 25.2048],
      },
      admissionFee:
        admissionAdult !== '' || admissionChild !== ''
          ? {
              adult: admissionAdult !== '' ? Number(admissionAdult) : 0,
              child: admissionChild !== '' ? Number(admissionChild) : 0,
              currency: form.admissionCurrency || 'AED',
            }
          : null,
      transferPrice: transferPrice !== '' ? Number(transferPrice) : 0,
      distanceFromAirport: distanceFromAirport !== '' ? Number(distanceFromAirport) : 0,
      openingHours: hoursText ? openingHours : null,
      tags,
      rating: rating !== '' ? Number(rating) : 0,
      reviewCount: reviewCount !== '' ? Number(reviewCount) : 0,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      sections: validSections,
    }

    const slugValue = form.slug.trim()
    if (slugValue) next.slug = slugValue
    return next
  }, [form])

  async function uploadImage(file: File): Promise<string | null> {
    setUploadingImg(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/media', { 
        method: 'POST', 
        body: fd,
        credentials: 'include'
      })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      return data.secure_url || data.url || null
    } catch (err: any) {
      console.error('Upload error:', err)
      setError(`Upload failed: ${err.message}`)
      return null
    } finally {
      setUploadingImg(false)
    }
  }

  async function save() {
    setSaving(true)
    try {
      if (validationError) throw new Error(validationError)
      const hoursText = form.openingHoursJson.trim()
      if (hoursText) JSON.parse(hoursText) // validate

      const method = attractionId === 'new' ? 'POST' : 'PUT'
      const endpoint = attractionId === 'new' ? '/api/admin/attractions' : `/api/admin/attractions/${attractionId}`
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || json?.success === false) throw new Error(json?.message || 'Save failed')
      const id = attractionId === 'new' ? json?.data?._id : attractionId
      if (id && attractionId === 'new') router.push(`/attractions/${id}`)
    } catch (err: any) {
      setError(err?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function deleteAttraction() {
    if (attractionId === 'new') return
    if (!confirm('Delete this attraction?')) return
    await fetch(`/api/admin/attractions/${attractionId}`, { method: 'DELETE', credentials: 'include' })
    router.push('/attractions')
  }

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-sand/60 mb-1">Attraction Detail</p>
          <h1 className="font-display text-3xl text-sand">{form.name || 'New Attraction'}</h1>
          {attractionId !== 'new' && <p className="text-sand/50 text-sm mt-1">ID: {attractionId}</p>}
        </div>
        <Link href="/attractions" className="btn-secondary">← Back to Attractions</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading && <div className="text-sand/60 text-sm">Loading…</div>}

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

            <SettingsCard id="overview" eyebrow="Overview" title="Basics" isActive={activeId === 'overview'}>
              <div className="space-y-3">
                <div>
                  <label className="label-sm">Name</label>
                  <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Slug</label>
                  <input className="input-field" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="burj-khalifa" />
                </div>
                <SelectField
                  label="Category"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  options={CATEGORIES.map(c => ({ value: c, label: c }))}
                />
                <div>
                  <label className="label-sm">Duration</label>
                  <input className="input-field" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 2-3 hours" />
                </div>
                <div>
                  <label className="label-sm">Short Description</label>
                  <input className="input-field" value={form.shortDescription} onChange={e => setForm({ ...form, shortDescription: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Description</label>
                  <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Tips</label>
                  <textarea className="input-field" rows={2} value={form.tips} onChange={e => setForm({ ...form, tips: e.target.value })} />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="location" eyebrow="Location" title="Address & Geo" isActive={activeId === 'location'}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-sm">Area</label>
                  <input className="input-field" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Address</label>
                  <input className="input-field" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">City</label>
                  <input className="input-field" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Distance From Airport (km)</label>
                  <input className="input-field" type="number" value={form.distanceFromAirport} onChange={e => setForm({ ...form, distanceFromAirport: e.target.value })} />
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

            <SettingsCard id="media" eyebrow="Media" title="Images" isActive={activeId === 'media'}>
              <div className="space-y-3">
                <div>
                  <label className="label-sm">Cover Image URL</label>
                  <input className="input-field" value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })} placeholder="https://..." />
                </div>
                {isValidUrl(form.coverImage) ? (
                  <div className="rounded-xl overflow-hidden border border-gold/15 bg-black/30">
                    {/* Use <img> to avoid next/image remote config requirements in admin. */}
                    <img src={form.coverImage.trim()} alt="Cover preview" className="w-full h-48 object-cover" />
                  </div>
                ) : null}
                <div>
                  <label className="label-sm">Gallery URLs (comma separated)</label>
                  <textarea className="input-field" rows={2} value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} placeholder="https://... , https://..." />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="pricing" eyebrow="Pricing" title="Tickets & Transfer" isActive={activeId === 'pricing'}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-sm">Admission Adult</label>
                  <input className="input-field" type="number" value={form.admissionAdult} onChange={e => setForm({ ...form, admissionAdult: e.target.value })} placeholder="0 = Free" />
                </div>
                <div>
                  <label className="label-sm">Admission Child</label>
                  <input className="input-field" type="number" value={form.admissionChild} onChange={e => setForm({ ...form, admissionChild: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Currency</label>
                  <input className="input-field" value={form.admissionCurrency} onChange={e => setForm({ ...form, admissionCurrency: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Transfer Price (AED)</label>
                  <input className="input-field" type="number" value={form.transferPrice} onChange={e => setForm({ ...form, transferPrice: e.target.value })} />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="meta" eyebrow="Meta" title="Status & Metrics" isActive={activeId === 'meta'}>
              <div className="space-y-3">
                <div>
                  <label className="label-sm">Tags (comma separated)</label>
                  <input className="input-field" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
                </div>
                <div>
                  <label className="label-sm">Opening Hours (JSON)</label>
                  <textarea
                    className="input-field font-mono"
                    rows={6}
                    value={form.openingHoursJson}
                    onChange={e => setForm({ ...form, openingHoursJson: e.target.value })}
                    placeholder={`{\n  "Mon": "10:00-22:00"\n}`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-sm">Rating (0-5)</label>
                    <input className="input-field" type="number" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} />
                  </div>
                  <div>
                    <label className="label-sm">Review Count</label>
                    <input className="input-field" type="number" value={form.reviewCount} onChange={e => setForm({ ...form, reviewCount: e.target.value })} />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="label-sm">Featured</label>
                  <input type="checkbox" checked={form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} />
                </div>
                <div className="flex items-center gap-3">
                  <label className="label-sm">Active</label>
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
                </div>
              </div>
            </SettingsCard>

            <SettingsCard id="content" eyebrow="Content" title="Sections" isActive={activeId === 'content'}>
              <SectionBuilder
                sections={form.sections}
                onChange={next => setForm({ ...form, sections: next })}
                onUploadImage={uploadImage}
              />
            </SettingsCard>

            <div className="flex gap-3 pt-2">
              {attractionId !== 'new' && (
                <button className="btn-danger" onClick={deleteAttraction}>Delete</button>
              )}
              <button className="btn-primary" onClick={save} disabled={!!validationError || saving || uploadingImg}>
                {uploadingImg ? 'Uploading…' : saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
