'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Modal from '@/components/ui/Modal'
import { DataTable, Column, StatCard } from '@/components/ui/DataTable'
import { SelectField } from '@dunetrip/ui'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })

  return res.json()
}

function SEOHealthPulse({ text, min, max }: { text: string; min: number; max: number }) {
  const len = text?.length || 0
  let color = 'text-red-400'
  if (len >= min && len <= max) color = 'text-emerald-400'
  else if (len > 0) color = 'text-amber-400'
  
  return (
    <div className="flex items-center gap-1.5 mt-1">
      <div className={`w-1.5 h-1.5 rounded-full ${color.replace('text-', 'bg-')} shadow-[0_0_8px_currentColor] animate-pulse`} />
      <span className={`text-[10px] font-bold uppercase tracking-widest ${color}`}>{len} / {max} chars</span>
    </div>
  )
}

function GooglePreview({ title, desc, slug }: { title: string; desc: string; slug: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-xl max-w-lg border border-gray-100 text-left">
       <p className="text-[#202124] text-[14px] leading-tight mb-1 truncate">https://dunetrip.com/{slug}</p>
       <h3 className="text-[#1a0dab] text-[20px] leading-tight mb-1 hover:underline cursor-pointer font-medium truncate">
         {title || 'Untiltled Page | DuneTrip'}
       </h3>
       <p className="text-[#4d5156] text-[14px] leading-relaxed line-clamp-2">
         {desc || 'Expert premium transfers across Dubai and the UAE. Experience luxury desert travel with DuneTrip.'}
       </p>
    </div>
  )
}

function SocialPreview({ title, desc, image, platform }: { title: string; desc: string; image?: string; platform: 'whatsapp' | 'facebook' }) {
  const isWA = platform === 'whatsapp'
  return (
    <div className={`${isWA ? 'bg-[#075e54] p-3 rounded-2xl' : 'bg-white rounded-xl overflow-hidden border border-gray-200'} max-w-sm shadow-2xl text-left`}>
      <div className={`${isWA ? 'bg-[#dcf8c6] rounded-xl overflow-hidden' : ''}`}>
        <div className="aspect-[1.91/1] bg-navy-dark relative overflow-hidden">
          {image ? (
            <img src={image} className="w-full h-full object-cover" alt="og" />
          ) : (
            <div className="flex items-center justify-center h-full text-sand/10 text-4xl">DuneTrip</div>
          )}
        </div>
        <div className={`${isWA ? 'p-3' : 'p-4 bg-[#f0f2f5]'}`}>
          <p className={`${isWA ? 'text-black font-bold text-sm' : 'text-[#65676b] text-[12px] uppercase font-semibold'}`}>{title || 'DuneTrip Luxury'}</p>
          <p className={`${isWA ? 'text-black/60 text-xs line-clamp-1 mt-0.5' : 'text-[#1c1e21] font-bold text-base line-clamp-2 mt-1'}`}>
            {desc || 'Premium Chauffeur Services in UAE'}
          </p>
        </div>
      </div>
    </div>
  )
}

type PageType = 'home' | 'static' | 'auth' | 'planner' | 'marketing'
type PageStatus = 'draft' | 'published'

interface SitePageRow {
  _id: string
  pageKey: string
  pageType: PageType
  routePath?: string
  title: string
  slug?: string
  summary?: string
  sections: unknown[]
  seo?: {
    title?: string
    description?: string
    keywords?: string[]
    openGraphImage?: string
  }
  status: PageStatus
  isActive: boolean
  version: number
  updatedBy?: string
  updatedAt: string
}

interface SitePageForm {
  pageKey: string
  pageType: PageType
  routePath: string
  title: string
  slug: string
  summary: string
  status: PageStatus
  isActive: boolean
  version: number
  updatedBy: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  openGraphImage: string
  sections: any[]
}

const PAGE_TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'home', label: 'Home' },
  { value: 'static', label: 'Static' },
  { value: 'auth', label: 'Auth' },
  { value: 'planner', label: 'Planner' },
  { value: 'marketing', label: 'Marketing' },
]

const STATUS_OPTIONS = [
  { value: '', label: 'All status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
]

const SECTION_TYPES = [
  { value: 'hero', label: 'Main Hero' },
  { value: 'feature-grid', label: 'Feature Grid' },
  { value: 'step-grid', label: 'Step/Process Grid' },
  { value: 'faq', label: 'FAQ Accordion' },
  { value: 'stats', label: 'Statistics Grid' },
  { value: 'rich-text', label: 'Rich Text / Body' },
  { value: 'cta-banner', label: 'Call to Action Banner' },
  { value: 'promo-list', label: 'Promotions List' },
]

function SectionEditor({ section, onChange, onRemove, onMoveUp, onMoveDown, isFirst, isLast }: any) {
  const update = (patch: any) => onChange({ ...section, ...patch })

  return (
    <div className="rounded-xl border border-gold/15 bg-navy/40 overflow-hidden shadow-lg transition-all hover:border-gold/30">
      {/* Header */}
      <div className="bg-gold/5 px-4 py-2 border-b border-gold/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gold/60">Section Type:</span>
          <select 
            value={section.sectionType} 
            onChange={e => update({ sectionType: e.target.value })}
            className="bg-transparent text-[10px] font-bold uppercase tracking-widest text-gold focus:outline-none cursor-pointer"
          >
            {SECTION_TYPES.map(t => <option key={t.value} value={t.value} className="bg-navy-dark">{t.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onMoveUp} disabled={isFirst} className="p-1 text-gold/40 hover:text-gold disabled:opacity-20 transition-colors">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
          </button>
          <button onClick={onMoveDown} disabled={isLast} className="p-1 text-gold/40 hover:text-gold disabled:opacity-20 transition-colors">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
          </button>
          <div className="w-px h-3 bg-gold/10 mx-1" />
          <button onClick={onRemove} className="p-1 text-red-400/40 hover:text-red-400 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      {/* Content Form */}
      <div className="p-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold mb-1 block">Title</span>
            <input 
              className="input-field py-1.5 text-sm" 
              value={section.title || ''} 
              onChange={e => update({ title: e.target.value })} 
              placeholder="Section Heading"
            />
          </label>
          <label className="block">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold mb-1 block">Eyebrow</span>
            <input 
              className="input-field py-1.5 text-sm" 
              value={section.eyebrow || ''} 
              onChange={e => update({ eyebrow: e.target.value })} 
              placeholder="Little text above title"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold mb-1 block">Subtitle / Description</span>
          <textarea 
            className="input-field py-1.5 text-sm min-h-[60px]" 
            value={section.subtitle || ''} 
            onChange={e => update({ subtitle: e.target.value })} 
            placeholder="Brief description..."
          />
        </label>

        {/* Section-Specific Fields */}
        {section.sectionType === 'hero' && (
          <label className="block">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold mb-1 block">Background Image URL</span>
            <input 
              className="input-field py-1.5 text-sm" 
              value={section.image?.url || ''} 
              onChange={e => update({ image: { url: e.target.value } })} 
              placeholder="https://images.cloudinary.com/..."
            />
          </label>
        )}

        {section.sectionType === 'faq' && (
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold block">FAQs</span>
            {(section.faqs || []).map((faq: any, i: number) => (
              <div key={i} className="flex gap-2 items-start bg-white/3 p-2 rounded-lg border border-white/5">
                <div className="flex-1 space-y-2">
                  <input 
                    className="w-full bg-transparent border-b border-gold/10 text-xs text-sand focus:border-gold outline-none py-0.5" 
                    value={faq.question || ''} 
                    onChange={e => {
                      const newFaqs = [...section.faqs]; newFaqs[i].question = e.target.value
                      update({ faqs: newFaqs })
                    }}
                    placeholder="Question?"
                  />
                  <textarea 
                    className="w-full bg-transparent text-[11px] text-sand/60 outline-none resize-none" 
                    value={faq.answer || ''} 
                    onChange={e => {
                      const newFaqs = [...section.faqs]; newFaqs[i].answer = e.target.value
                      update({ faqs: newFaqs })
                    }}
                    placeholder="Answer text here..."
                  />
                </div>
                <button 
                  onClick={() => {
                    const newFaqs = section.faqs.filter((_: any, idx: number) => idx !== i)
                    update({ faqs: newFaqs })
                  }}
                  className="p-1 text-red-400/20 hover:text-red-400 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
            <button 
              onClick={() => update({ faqs: [...(section.faqs || []), { question: '', answer: '' }] })}
              className="w-full py-1.5 rounded-lg border border-dashed border-gold/20 text-gold/40 hover:text-gold hover:border-gold/40 hover:bg-gold/5 text-[10px] font-bold uppercase tracking-widest transition-all"
            >
              + Add FAQ Item
            </button>
          </div>
        )}

        {(section.sectionType === 'feature-grid' || section.sectionType === 'step-grid') && (
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold block">Grid Items</span>
            <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
              {(section.items || []).map((item: any, i: number) => (
                <div key={i} className="bg-white/3 p-3 rounded-lg border border-white/5 space-y-2">
                  <div className="flex justify-between gap-2">
                    <input 
                      className="flex-1 bg-transparent border-b border-gold/10 text-xs text-sand font-bold outline-none" 
                      value={item.title || ''} 
                      onChange={e => {
                        const newItems = [...section.items]; newItems[i].title = e.target.value
                        update({ items: newItems })
                      }}
                      placeholder="Title"
                    />
                    <button onClick={() => update({ items: section.items.filter((_: any, idx: number) => idx !== i) })} className="text-red-400/20 hover:text-red-400">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  <textarea 
                    className="w-full bg-transparent text-[10px] text-sand/50 outline-none resize-none" 
                    value={item.description || ''} 
                    onChange={e => {
                      const newItems = [...section.items]; newItems[i].description = e.target.value
                      update({ items: newItems })
                    }}
                    placeholder="Description..."
                  />
                  <div className="flex gap-2">
                    <input className="flex-1 bg-transparent border-b border-gold/10 text-[9px] text-gold outline-none" value={item.icon || ''} onChange={e => {
                      const newItems = [...section.items]; newItems[i].icon = e.target.value
                      update({ items: newItems })
                    }} placeholder="Icon Emoji" />
                    <input className="flex-1 bg-transparent border-b border-gold/10 text-[9px] text-gold outline-none" value={item.badge || ''} onChange={e => {
                      const newItems = [...section.items]; newItems[i].badge = e.target.value
                      update({ items: newItems })
                    }} placeholder="Badge" />
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => update({ items: [...(section.items || []), { title: '', description: '', icon: '✨', badge: '', isVisible: true }] })}
              className="w-full py-1.5 rounded-lg border border-dashed border-gold/20 text-gold/40 hover:text-gold hover:border-gold/40 hover:bg-gold/5 text-[10px] font-bold uppercase tracking-widest transition-all"
            >
              + Add Grid Item
            </button>
          </div>
        )}

        {section.sectionType === 'rich-text' && (
          <label className="block">
            <span className="text-[10px] uppercase tracking-wider text-sand/40 font-bold mb-1 block">Body Text</span>
            <textarea 
              className="input-field py-1.5 text-sm min-h-[160px] font-mono" 
              value={section.body || ''} 
              onChange={e => update({ body: e.target.value })} 
              placeholder="Use newlines for paragraphs. Start line with - for lists."
            />
          </label>
        )}
        
        {/* Toggle visibility */}
        <label className="flex items-center gap-2 cursor-pointer pt-2 group">
          <input 
            type="checkbox" 
            checked={section.isVisible !== false} 
            onChange={e => update({ isVisible: e.target.checked })}
            className="w-3.5 h-3.5 rounded border-gold/20 bg-gold/5 text-gold focus:ring-gold"
          />
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-sand/30 group-hover:text-sand/50 transition-colors">Visible on site</span>
        </label>
      </div>
    </div>
  )
}

function SectionManager({ sections, onChange }: { sections: any[]; onChange: (s: any[]) => void }) {
  const addSection = () => {
    onChange([...sections, { sectionType: 'hero', title: '', isVisible: true, sortOrder: sections.length }])
  }

  const removeSection = (index: number) => {
    const next = sections.filter((_, i) => i !== index)
    onChange(next)
  }

  const moveSection = (index: number, dir: 'up' | 'down') => {
    const next = [...sections]
    const targetIdx = dir === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= next.length) return
    const [item] = next.splice(index, 1)
    next.splice(targetIdx, 0, item)
    // Update sortOrder
    const final = next.map((s, i) => ({ ...s, sortOrder: i }))
    onChange(final)
  }

  const updateSection = (index: number, patch: any) => {
    const next = [...sections]
    next[index] = patch
    onChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Page Sections</span>
        <span className="text-[10px] font-mono text-gold bg-gold/10 px-2 py-0.5 rounded border border-gold/15">{sections.length} Active</span>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {sections.map((section, idx) => (
          <SectionEditor 
            key={idx} 
            section={section} 
            isFirst={idx === 0}
            isLast={idx === sections.length - 1}
            onChange={(p: any) => updateSection(idx, p)}
            onRemove={() => removeSection(idx)}
            onMoveUp={() => moveSection(idx, 'up')}
            onMoveDown={() => moveSection(idx, 'down')}
          />
        ))}
        {sections.length === 0 && (
          <div className="py-12 border border-dashed border-gold/15 rounded-xl flex flex-col items-center justify-center text-sand/20 gap-3">
             <span className="text-4xl">🌫️</span>
             <p className="text-xs font-bold uppercase tracking-widest">No sections defined</p>
          </div>
        )}
      </div>

      <button 
        onClick={addSection}
        className="w-full py-3 rounded-xl bg-gold/10 border border-gold/20 hover:bg-gold/20 hover:border-gold/40 text-gold text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
        Add New Section
      </button>
    </div>
  )
}

const EMPTY_FORM: SitePageForm = {
  pageKey: '',
  pageType: 'static',
  routePath: '',
  title: '',
  slug: '',
  summary: '',
  status: 'draft',
  isActive: true,
  version: 1,
  updatedBy: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  openGraphImage: '',
  sections: [],
}

function toForm(page?: SitePageRow | null): SitePageForm {
  if (!page) return { ...EMPTY_FORM }

  return {
    pageKey: page.pageKey,
    pageType: page.pageType,
    routePath: page.routePath ?? '',
    title: page.title,
    slug: page.slug ?? '',
    summary: page.summary ?? '',
    status: page.status,
    isActive: page.isActive,
    version: page.version,
    updatedBy: page.updatedBy ?? '',
    seoTitle: page.seo?.title ?? '',
    seoDescription: page.seo?.description ?? '',
    seoKeywords: (page.seo?.keywords ?? []).join(', '),
    openGraphImage: page.seo?.openGraphImage ?? '',
    sections: page.sections ?? [],
  }
}

export default function SitePagesPage() {
  const [pages, setPages] = useState<SitePageRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pageTypeFilter, setPageTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<SitePageForm>({ ...EMPTY_FORM })
  const [editId, setEditId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
      })

      if (search.trim()) params.set('search', search.trim())
      if (pageTypeFilter) params.set('pageType', pageTypeFilter)
      if (statusFilter) params.set('status', statusFilter)

      const res = await apiFetch(`/api/site-pages?${params}`)
      if (!res.success) {
        throw new Error(res.message ?? 'Failed to load site pages.')
      }
      setPages((res.data ?? []) as SitePageRow[])
      setTotal(res.pagination?.total ?? 0)
    } catch {
      setError('Failed to load site pages.')
    } finally {
      setLoading(false)
    }
  }, [page, pageTypeFilter, search, statusFilter])

  useEffect(() => {
    load()
  }, [load])

  function openNew() {
    setEditId(null)
    setForm({ ...EMPTY_FORM })
    setModalOpen(true)
  }

  function openEdit(row: SitePageRow) {
    setEditId(row._id)
    setForm(toForm(row))
    setModalOpen(true)
  }

  async function save() {
    setSaving(true)
    setError(null)

    try {
      const payload = {
        pageKey: form.pageKey,
        pageType: form.pageType,
        routePath: form.routePath,
        title: form.title,
        slug: form.slug,
        summary: form.summary,
        status: form.status,
        isActive: form.isActive,
        version: form.version,
        updatedBy: form.updatedBy,
        sections: form.sections,
        seo: {
          title: form.seoTitle,
          description: form.seoDescription,
          keywords: form.seoKeywords.split(',').map(item => item.trim()).filter(Boolean),
          openGraphImage: form.openGraphImage,
        },
      }

      if (editId) {
        const res = await apiFetch(`/api/site-pages/${editId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        if (!res.success) {
          throw new Error(res.message ?? 'Failed to save site page.')
        }
      } else {
        const res = await apiFetch('/api/site-pages', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        if (!res.success) {
          throw new Error(res.message ?? 'Failed to save site page.')
        }
      }

      setModalOpen(false)
      setForm({ ...EMPTY_FORM })
      setEditId(null)
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save site page.')
    } finally {
      setSaving(false)
    }
  }

  async function deletePage(id: string) {
    if (!confirm('Delete this site page? This cannot be undone.')) return

    try {
      const res = await apiFetch(`/api/site-pages/${id}`, { method: 'DELETE' })
      if (!res.success) {
        throw new Error(res.message ?? 'Failed to delete site page.')
      }
      await load()
    } catch {
      setError('Failed to delete site page.')
    }
  }

  const publishedCount = useMemo(
    () => pages.filter(item => item.status === 'published').length,
    [pages]
  )

  const activeCount = useMemo(
    () => pages.filter(item => item.isActive).length,
    [pages]
  )

  const columns: Column<SitePageRow>[] = [
    {
      key: 'title',
      label: 'Page',
      render: row => (
        <div>
          <p className="text-sm font-medium text-sand">{row.title}</p>
          <p className="text-xs text-sand/40">
            {row.pageKey}
            {row.slug ? ` / ${row.slug}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'pageType',
      label: 'Type',
      render: row => (
        <span
          className="text-xs px-2.5 py-1 rounded-full capitalize"
          style={{ background: 'rgba(201,168,76,0.08)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.18)' }}
        >
          {row.pageType}
        </span>
      ),
    },
    {
      key: 'routePath',
      label: 'Route',
      render: row => <span className="text-sm text-sand/80">{row.routePath || '-'}</span>,
    },
    {
      key: 'sections',
      label: 'Sections',
      render: row => <span className="text-sm text-sand/80">{row.sections?.length ?? 0}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: row => (
        <span className={row.status === 'published' ? 'badge-active' : 'badge-inactive'}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Visibility',
      render: row => (
        <span className={row.isActive ? 'badge-active' : 'badge-inactive'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Updated',
      render: row => (
        <div>
          <p className="text-sm text-sand/80">{new Date(row.updatedAt).toLocaleDateString()}</p>
          <p className="text-xs text-sand/35">{row.updatedBy || 'System'}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: row => (
        <div className="flex gap-2" onClick={event => event.stopPropagation()}>
          <button onClick={() => openEdit(row)} className="btn-secondary text-xs py-1.5 px-3">
            Edit
          </button>
          <button onClick={() => deletePage(row._id)} className="btn-danger text-xs py-1.5 px-3">
            Delete
          </button>
        </div>
      ),
    },
  ]

  const stats: StatCard[] = [
    { label: 'Total Pages',    value: total,          color: 'gold',   icon: '📄' },
    { label: 'Published',      value: publishedCount, color: 'green',  icon: '🟢' },
    { label: 'Visible/Active', value: activeCount,    color: 'blue',   icon: '👁️' },
  ]

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
            Website Control
          </p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Site Pages</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
            Create and manage database-backed page content blocks for the website.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={openNew} className="btn-primary py-2 px-5">
            Add Page
          </button>
        </div>
      </div>

      {error ? (
        <div className="glass rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-300/90">
          {error}
        </div>
      ) : null}

      <div className="glass rounded-xl2 border border-gold/15 p-4">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
          <input
            type="text"
            className="input-field"
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by page key, title, or route"
          />
          <SelectField
            value={pageTypeFilter}
            onChange={e => {
              setPageTypeFilter(e.target.value)
              setPage(1)
            }}
            options={PAGE_TYPE_OPTIONS}
          />
          <SelectField
            value={statusFilter}
            onChange={e => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={pages}
        loading={loading}
        error={error}
        total={total}
        page={page}
        limit={12}
        onPageChange={setPage}
        emptyMessage="No site pages found."
        emptyIcon="📄"
        stats={stats}
        csvFilename="site-pages"
        onRefresh={load}
        title="CMS — Website Pages"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Site Page' : 'Create Site Page'}
        size="xl"
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] overflow-hidden">
          {/* Editor Side */}
          <div className="space-y-6 overflow-y-auto pr-2 max-h-[75vh] custom-scrollbar">
            <div className="grid gap-4 md:grid-cols-2 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold opacity-60 col-span-full">Base Page Configuration</p>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Page Key</span>
                <input
                  className="input-field"
                  value={form.pageKey}
                  onChange={e => setForm(prev => ({ ...prev, pageKey: e.target.value }))}
                  placeholder="homepage"
                />
              </label>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Internal Title</span>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Homepage"
                />
              </label>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Page Type</span>
                <SelectField
                  value={form.pageType}
                  onChange={e => setForm(prev => ({ ...prev, pageType: e.target.value as PageType }))}
                  options={PAGE_TYPE_OPTIONS.filter(option => option.value)}
                />
              </label>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Publishing Status</span>
                <SelectField
                  value={form.status}
                  onChange={e => setForm(prev => ({ ...prev, status: e.target.value as PageStatus }))}
                  options={STATUS_OPTIONS.filter(option => option.value)}
                />
              </label>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Route Path</span>
                <input
                  className="input-field"
                  value={form.routePath}
                  onChange={e => setForm(prev => ({ ...prev, routePath: e.target.value }))}
                  placeholder="/help"
                />
              </label>
              <label className="space-y-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">Version</span>
                <input
                  type="number"
                  min={1}
                  className="input-field"
                  value={form.version}
                  onChange={e => setForm(prev => ({ ...prev, version: Number.parseInt(e.target.value || '1', 10) }))}
                />
              </label>
            </div>

            {/* SEO Section */}
            <div className="space-y-5 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold opacity-60">SEO & Social Strategy</p>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50 font-bold">SEO Meta Title</span>
                  <SEOHealthPulse text={form.seoTitle} min={30} max={60} />
                </div>
                <input value={form.seoTitle} onChange={e => setForm(p => ({ ...p, seoTitle: e.target.value }))} className="input-field" placeholder="Luxury Transfers Dubai | DuneTrip" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50 font-bold">SEO Meta Description</span>
                  <SEOHealthPulse text={form.seoDescription} min={120} max={160} />
                </div>
                <textarea 
                  value={form.seoDescription} 
                  onChange={e => setForm(p => ({ ...p, seoDescription: e.target.value }))} 
                  className="input-field min-h-[100px] text-sm leading-relaxed" 
                  placeholder="The description that appears in search engines..."
                />
              </div>

              <label className="space-y-2 block">
                <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50 font-bold">Social Share Image (OG Image)</span>
                <input value={form.openGraphImage} onChange={e => setForm(p => ({ ...p, openGraphImage: e.target.value }))} className="input-field" placeholder="https://res.cloudinary.com/..." />
              </label>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-gold/15 px-4 py-3 bg-white/[0.02] cursor-pointer group">
              <input
                type="checkbox"
                className="w-4 h-4 accent-gold"
                checked={form.isActive}
                onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
              />
              <span className="text-sm text-sand/80 group-hover:text-sand transition-colors">Visible on Website Frontend</span>
            </label>

            {/* Section Manager */}
            <div className="pt-2">
              <SectionManager 
                sections={form.sections} 
                onChange={s => setForm(p => ({ ...p, sections: s }))} 
              />
            </div>
          </div>

          {/* Visual Preview Side */}
          <div className="space-y-8 bg-black/40 p-6 rounded-3xl border border-white/5 overflow-y-auto max-h-[75vh] custom-scrollbar shadow-inner text-center">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-widest text-sand/30">Google Preview</p>
                <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 uppercase font-black">Desktop View</span>
              </div>
              <GooglePreview title={form.seoTitle} desc={form.seoDescription} slug={form.slug} />
            </div>

            <div className="divider-gold opacity-10" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-widest text-sand/30">WhatsApp Preview</p>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase font-black">Link Preview</span>
              </div>
              <div className="flex justify-center">
                <SocialPreview platform="whatsapp" title={form.seoTitle} desc={form.seoDescription} image={form.openGraphImage} />
              </div>
            </div>

            <div className="divider-gold opacity-10" />

            <div className="space-y-4">
               <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-widest text-sand/30">Facebook Card</p>
                <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 uppercase font-black">Feed Post</span>
              </div>
              <SocialPreview platform="facebook" title={form.seoTitle} desc={form.seoDescription} image={form.openGraphImage} />
            </div>

            <div className="pt-6 sticky bottom-0 bg-navy-dark/80 backdrop-blur-md -mx-6 -mb-6 p-6 border-t border-white/5">
              <button 
                onClick={save} 
                disabled={saving} 
                className="btn-primary w-full py-4 text-sm flex items-center justify-center gap-3 group relative overflow-hidden shadow-[0_0_30px_rgba(201,168,76,0.15)]"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <span className="relative z-10 font-bold uppercase tracking-widest text-xs">{saving ? 'Deploying...' : 'Publish Site Changes'}</span>
                {!saving && <svg className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>}
              </button>
              <button onClick={() => setModalOpen(false)} className="w-full text-[10px] uppercase font-bold tracking-[0.2em] text-sand/20 hover:text-sand/50 transition-colors mt-6">
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
