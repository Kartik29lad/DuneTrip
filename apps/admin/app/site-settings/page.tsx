'use client'

import { useCallback, useEffect, useState } from 'react'
import { SectionNavItem, SettingsNav, SettingsCard } from '../../components/settings-layout'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  return res.json()
}

interface LinkItem {
  label: string
  href: string
  openInNewTab?: boolean
  isVisible?: boolean
  sortOrder?: number
}

interface SocialLink extends LinkItem {
  platform: string
}

interface SelectOption {
  value: string | number
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface RideCategory {
  id: string
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface SiteSettingsData {
  siteKey: string
  brand: {
    name: string
    shortName?: string
    tagline?: string
    logoUrl?: string
    siteUrl?: string
  }
  contact: {
    supportEmail?: string
    supportPhone?: string
    whatsapp?: string
    address?: string
    businessHours?: string
    socials: SocialLink[]
  }
  navigation: {
    headerLinks: LinkItem[]
    footerGroups: Array<{
      title: string
      links: LinkItem[]
      sortOrder?: number
      isVisible?: boolean
    }>
    legalLinks: LinkItem[]
  }
  featureToggles?: {
    showAbout?: boolean
    showHelp?: boolean
    showLegal?: boolean
    showPromotions?: boolean
    showTripPlanner?: boolean
    dynamicPricingEnabled?: boolean
  }
  branding?: {
    logoLight?: string
    logoDark?: string
    favicon?: string
    ogImageDefault?: string
    heroDefaults?: Record<string, string>
  }
  seoDefaults: {
    title?: string
    description?: string
    keywords: string[]
    openGraphImage?: string
    twitterHandle?: string
    canonicalUrl?: string
    robotsEnabled?: boolean
    sitemapEnabled?: boolean
    analytics?: {
      gaId?: string
      metaPixelId?: string
      tiktokId?: string
    }
  }
  transferConfig: {
    minimumAdvanceHours: number
    rideCategories: RideCategory[]
    airportDirections: SelectOption[]
    childSeatOptions: SelectOption[]
    supportedCurrencies: SelectOption[]
    passengerOptions: SelectOption[]
    passengerLimit: number
    luggageLimit: number
    roundTripDiscountPercent?: number
    promoEnabled: boolean
    promoPlaceholder?: string
    helperText?: string
    meetAndGreetImageUrl?: string
    extraLuggageImageUrl?: string
    bookingUX?: {
      placeholders?: {
        pickup?: string
        dropoff?: string
        date?: string
        passengers?: string
      }
      validationMessages?: {
        requiredPickup?: string
        requiredDropoff?: string
        requiredDate?: string
        passengerLimit?: string
      }
      promoHelper?: string
      childSeatNote?: string
    }
  }
  tripPlannerConfig: {
    introTitle?: string
    introSubtitle?: string
    interests: SelectOption[]
    budgets: SelectOption[]
    durations: SelectOption[]
    travelerOptions: SelectOption[]
  }
  contentPages?: {
    about?: { isVisible?: boolean; title?: string; summary?: string }
    help?: { isVisible?: boolean; title?: string; summary?: string }
    legal?: { isVisible?: boolean; title?: string; summary?: string }
    promotions?: { isVisible?: boolean; title?: string; summary?: string }
    tripPlanner?: { isVisible?: boolean; title?: string; summary?: string }
  }
  authContent: {
    loginTitle?: string
    loginSubtitle?: string
    registerTitle?: string
    registerSubtitle?: string
    termsUrl?: string
    privacyUrl?: string
  }
  support?: {
    contacts?: Array<{
      label: string
      type?: 'email' | 'phone' | 'whatsapp' | 'link'
      value: string
      isVisible?: boolean
      sortOrder?: number
    }>
    whatsappTemplate?: string
  }
  localization?: {
    currencyFormat?: string
    dateFormat?: string
    timeFormat?: string
    locale?: string
    timezone?: string
  }
}

type FooterGroup = SiteSettingsData['navigation']['footerGroups'][number]
type SupportContact = NonNullable<NonNullable<SiteSettingsData['support']>['contacts']>[number]

const NAV_SECTIONS: SectionNavItem[] = [
  { id: 'home', label: 'Home', description: 'Homepage content and global section setup' },
  { id: 'book-transfer', label: 'Book Transfer', description: 'Transfer flow and booking settings' },
  { id: 'hotels', label: 'Hotels', description: 'Hotel-facing homepage and nav content' },
  { id: 'attractions', label: 'Attractions', description: 'Attractions-facing homepage and nav content' },
  { id: 'ai-planner', label: 'AI Planner', description: 'Planner content, steps, and auth copy' },
  { id: 'fleet', label: 'Fleet', description: 'Fleet-facing homepage and nav content' },
  { id: 'airports', label: 'Airports', description: 'Airport-facing media defaults and content' },
  { id: 'about', label: 'About', description: 'About page content and brand story details' },
  { id: 'help', label: 'Help', description: 'Help center content and support details' },
  { id: 'pricing', label: 'Pricing', description: 'Dynamic pricing engine and schedule rules' },
]

function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: React.ReactNode
  hint?: string
}) {
  return (
    <label className="space-y-2">
      <span className="text-[11px] uppercase tracking-[0.16em] text-sand/50">{label}</span>
      {children}
      {hint ? <p className="text-xs text-sand/35">{hint}</p> : null}
    </label>
  )
}

export default function SiteSettingsPage() {
  const [form, setForm] = useState<SiteSettingsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState(NAV_SECTIONS[0].id)
  const [priceRules, setPriceRules] = useState<any[]>([])
  const [rideTypes, setRideTypes] = useState<any[]>([])
  const [loadingRules, setLoadingRules] = useState(false)
  const [editingRule, setEditingRule] = useState<any>(null)
  const [showRuleModal, setShowRuleModal] = useState(false)
  const [ruleForm, setRuleForm] = useState<any>({
    name: '', isEnabled: true, type: 'day_of_week', multiplier: 1, flatFee: 0,
    priority: 0, days: [], months: [], description: '', rideTypeIds: []
  })
  const activeTabLabel = NAV_SECTIONS.find(section => section.id === activeSection)?.label ?? 'Site'

  const handleNavSelect = useCallback((id: string) => {
    setActiveSection(id)
  }, [])

  const isTabActive = useCallback((...tabIds: string[]) => tabIds.includes(activeSection), [activeSection])

  const updateSocialLink = useCallback((index: number, field: keyof SocialLink, value: string | number | boolean) => {
    setForm(prev => {
      if (!prev) return prev
      const socials = [...(prev.contact.socials ?? [])]
      socials[index] = { ...socials[index], [field]: value }
      return { ...prev, contact: { ...prev.contact, socials } }
    })
  }, [])

  const addSocialLink = useCallback(() => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        contact: {
          ...prev.contact,
          socials: [
            ...(prev.contact.socials ?? []),
            { platform: '', label: '', href: '', openInNewTab: false, isVisible: true, sortOrder: prev.contact.socials?.length ?? 0 },
          ],
        },
      }
    })
  }, [])

  const removeSocialLink = useCallback((index: number) => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        contact: {
          ...prev.contact,
          socials: (prev.contact.socials ?? []).filter((_, i) => i !== index),
        },
      }
    })
  }, [])

  const updateLinkArray = useCallback((target: 'headerLinks' | 'legalLinks', index: number, field: keyof LinkItem, value: string | number | boolean) => {
    setForm(prev => {
      if (!prev) return prev
      const links = [...(prev.navigation[target] ?? [])]
      links[index] = { ...links[index], [field]: value }
      return { ...prev, navigation: { ...prev.navigation, [target]: links } }
    })
  }, [])

  const addLinkArrayItem = useCallback((target: 'headerLinks' | 'legalLinks') => {
    setForm(prev => {
      if (!prev) return prev
      const links = prev.navigation[target] ?? []
      return {
        ...prev,
        navigation: {
          ...prev.navigation,
          [target]: [...links, { label: '', href: '', openInNewTab: false, isVisible: true, sortOrder: links.length }],
        },
      }
    })
  }, [])

  const removeLinkArrayItem = useCallback((target: 'headerLinks' | 'legalLinks', index: number) => {
    setForm(prev => {
      if (!prev) return prev
      const links = (prev.navigation[target] ?? []).filter((_, i) => i !== index)
      return { ...prev, navigation: { ...prev.navigation, [target]: links } }
    })
  }, [])

  const updateFooterGroup = useCallback((index: number, field: keyof FooterGroup, value: string | number | boolean | LinkItem[]) => {
    setForm(prev => {
      if (!prev) return prev
      const footerGroups = [...(prev.navigation.footerGroups ?? [])]
      footerGroups[index] = { ...footerGroups[index], [field]: value }
      return { ...prev, navigation: { ...prev.navigation, footerGroups } }
    })
  }, [])

  const updateFooterGroupLink = useCallback((groupIndex: number, linkIndex: number, field: keyof LinkItem, value: string | number | boolean) => {
    setForm(prev => {
      if (!prev) return prev
      const footerGroups = [...(prev.navigation.footerGroups ?? [])]
      const links = [...(footerGroups[groupIndex]?.links ?? [])]
      links[linkIndex] = { ...links[linkIndex], [field]: value }
      footerGroups[groupIndex] = { ...footerGroups[groupIndex], links }
      return { ...prev, navigation: { ...prev.navigation, footerGroups } }
    })
  }, [])

  const addFooterGroup = useCallback(() => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        navigation: {
          ...prev.navigation,
          footerGroups: [...(prev.navigation.footerGroups ?? []), { title: '', sortOrder: prev.navigation.footerGroups?.length ?? 0, isVisible: true, links: [] }],
        },
      }
    })
  }, [])

  const removeFooterGroup = useCallback((groupIndex: number) => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        navigation: {
          ...prev.navigation,
          footerGroups: (prev.navigation.footerGroups ?? []).filter((_, i) => i !== groupIndex),
        },
      }
    })
  }, [])

  const addFooterGroupLink = useCallback((groupIndex: number) => {
    setForm(prev => {
      if (!prev) return prev
      const footerGroups = [...(prev.navigation.footerGroups ?? [])]
      const links = footerGroups[groupIndex]?.links ?? []
      footerGroups[groupIndex] = {
        ...footerGroups[groupIndex],
        links: [...links, { label: '', href: '', openInNewTab: false, isVisible: true, sortOrder: links.length }],
      }
      return { ...prev, navigation: { ...prev.navigation, footerGroups } }
    })
  }, [])

  const removeFooterGroupLink = useCallback((groupIndex: number, linkIndex: number) => {
    setForm(prev => {
      if (!prev) return prev
      const footerGroups = [...(prev.navigation.footerGroups ?? [])]
      const links = (footerGroups[groupIndex]?.links ?? []).filter((_, i) => i !== linkIndex)
      footerGroups[groupIndex] = { ...footerGroups[groupIndex], links }
      return { ...prev, navigation: { ...prev.navigation, footerGroups } }
    })
  }, [])

  const updateHeroDefault = useCallback((key: string, value: string) => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        branding: {
          ...prev.branding,
          heroDefaults: { ...(prev.branding?.heroDefaults ?? {}), [key]: value },
        },
      }
    })
  }, [])

  const removeHeroDefault = useCallback((key: string) => {
    setForm(prev => {
      if (!prev) return prev
      const heroDefaults = { ...(prev.branding?.heroDefaults ?? {}) }
      delete heroDefaults[key]
      return { ...prev, branding: { ...prev.branding, heroDefaults } }
    })
  }, [])

  const addHeroDefault = useCallback(() => {
    setForm(prev => {
      if (!prev) return prev
      const heroDefaults = { ...(prev.branding?.heroDefaults ?? {}) }
      if (!heroDefaults['new-page']) {
        heroDefaults['new-page'] = ''
      } else {
        heroDefaults[`new-page-${Object.keys(heroDefaults).length}`] = ''
      }
      return { ...prev, branding: { ...prev.branding, heroDefaults } }
    })
  }, [])

  const renameHeroDefault = useCallback((oldKey: string, nextKey: string) => {
    setForm(prev => {
      if (!prev) return prev
      const trimmed = nextKey.trim()
      if (!trimmed || trimmed === oldKey) return prev
      const current = prev.branding?.heroDefaults ?? {}
      if (current[trimmed] !== undefined) return prev
      const heroDefaults = { ...current }
      const value = heroDefaults[oldKey]
      delete heroDefaults[oldKey]
      heroDefaults[trimmed] = value
      return { ...prev, branding: { ...prev.branding, heroDefaults } }
    })
  }, [])

  const updateSelectOptionArray = useCallback((
    target: 'airportDirections' | 'childSeatOptions' | 'supportedCurrencies' | 'passengerOptions' | 'interests' | 'budgets' | 'durations' | 'travelerOptions',
    index: number,
    field: keyof SelectOption,
    value: string | number | boolean
  ) => {
    setForm(prev => {
      if (!prev) return prev
      const inTransfer = target === 'airportDirections' || target === 'childSeatOptions' || target === 'supportedCurrencies' || target === 'passengerOptions'
      if (inTransfer) {
        const options = [...(prev.transferConfig[target] ?? [])]
        options[index] = { ...options[index], [field]: value }
        return { ...prev, transferConfig: { ...prev.transferConfig, [target]: options } }
      }
      const options = [...(prev.tripPlannerConfig[target] ?? [])]
      options[index] = { ...options[index], [field]: value }
      return { ...prev, tripPlannerConfig: { ...prev.tripPlannerConfig, [target]: options } }
    })
  }, [])

  const addSelectOptionArrayItem = useCallback((
    target: 'airportDirections' | 'childSeatOptions' | 'supportedCurrencies' | 'passengerOptions' | 'interests' | 'budgets' | 'durations' | 'travelerOptions'
  ) => {
    setForm(prev => {
      if (!prev) return prev
      const inTransfer = target === 'airportDirections' || target === 'childSeatOptions' || target === 'supportedCurrencies' || target === 'passengerOptions'
      if (inTransfer) {
        const options = prev.transferConfig[target] ?? []
        return {
          ...prev,
          transferConfig: {
            ...prev.transferConfig,
            [target]: [...options, { value: '', label: '', description: '', isEnabled: true, sortOrder: options.length }],
          },
        }
      }
      const options = prev.tripPlannerConfig[target] ?? []
      return {
        ...prev,
        tripPlannerConfig: {
          ...prev.tripPlannerConfig,
          [target]: [...options, { value: '', label: '', description: '', isEnabled: true, sortOrder: options.length }],
        },
      }
    })
  }, [])

  const removeSelectOptionArrayItem = useCallback((
    target: 'airportDirections' | 'childSeatOptions' | 'supportedCurrencies' | 'passengerOptions' | 'interests' | 'budgets' | 'durations' | 'travelerOptions',
    index: number
  ) => {
    setForm(prev => {
      if (!prev) return prev
      const inTransfer = target === 'airportDirections' || target === 'childSeatOptions' || target === 'supportedCurrencies' || target === 'passengerOptions'
      if (inTransfer) {
        const options = (prev.transferConfig[target] ?? []).filter((_, i) => i !== index)
        return { ...prev, transferConfig: { ...prev.transferConfig, [target]: options } }
      }
      const options = (prev.tripPlannerConfig[target] ?? []).filter((_, i) => i !== index)
      return { ...prev, tripPlannerConfig: { ...prev.tripPlannerConfig, [target]: options } }
    })
  }, [])

  const updateRideCategory = useCallback((index: number, field: keyof RideCategory, value: string | number | boolean) => {
    setForm(prev => {
      if (!prev) return prev
      const rideCategories = [...(prev.transferConfig.rideCategories ?? [])]
      rideCategories[index] = { ...rideCategories[index], [field]: value }
      return { ...prev, transferConfig: { ...prev.transferConfig, rideCategories } }
    })
  }, [])

  const addRideCategory = useCallback(() => {
    setForm(prev => {
      if (!prev) return prev
      const rideCategories = prev.transferConfig.rideCategories ?? []
      return {
        ...prev,
        transferConfig: {
          ...prev.transferConfig,
          rideCategories: [...rideCategories, { id: '', label: '', description: '', isEnabled: true, sortOrder: rideCategories.length }],
        },
      }
    })
  }, [])

  const removeRideCategory = useCallback((index: number) => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        transferConfig: {
          ...prev.transferConfig,
          rideCategories: (prev.transferConfig.rideCategories ?? []).filter((_, i) => i !== index),
        },
      }
    })
  }, [])

  const updateSupportContact = useCallback((index: number, field: keyof SupportContact, value: string | number | boolean | undefined) => {
    setForm(prev => {
      if (!prev) return prev
      const contacts = [...(prev.support?.contacts ?? [])]
      contacts[index] = { ...contacts[index], [field]: value }
      return { ...prev, support: { ...prev.support, contacts } }
    })
  }, [])

  const addSupportContact = useCallback(() => {
    setForm(prev => {
      if (!prev) return prev
      const contacts = prev.support?.contacts ?? []
      return {
        ...prev,
        support: {
          ...prev.support,
          contacts: [...contacts, { label: '', type: 'email', value: '', isVisible: true, sortOrder: contacts.length }],
        },
      }
    })
  }, [])

  const removeSupportContact = useCallback((index: number) => {
    setForm(prev => {
      if (!prev) return prev
      return {
        ...prev,
        support: {
          ...prev.support,
          contacts: (prev.support?.contacts ?? []).filter((_, i) => i !== index),
        },
      }
    })
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await apiFetch('/api/site-settings')
      if (!res.success) {
        throw new Error(res.message ?? 'Failed to load site settings.')
      }
      const data = res.data as SiteSettingsData
      setForm(data)
    } catch {
      setError('Failed to load site settings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const fetchPriceRules = useCallback(async () => {
    setLoadingRules(true)
    try {
      const res = await apiFetch('/api/price-rules')
      if (res.success) setPriceRules(res.data || [])
    } catch {
      setError('Failed to load pricing rules.')
    } finally {
      setLoadingRules(false)
    }
  }, [])

  const fetchRideTypes = useCallback(async () => {
    try {
      const res = await apiFetch('/api/ride-types')
      if (res.success) setRideTypes(res.data || [])
    } catch { /* silent */ }
  }, [])

  useEffect(() => {
    if (activeSection === 'pricing') {
      fetchPriceRules()
      fetchRideTypes()
    }
  }, [activeSection, fetchPriceRules, fetchRideTypes])

  async function deleteRule(id: string) {
    if (!confirm('Are you sure you want to delete this pricing rule?')) return
    try {
      await apiFetch(`/api/price-rules/${id}`, { method: 'DELETE' })
      fetchPriceRules()
    } catch {
      setError('Failed to delete rule.')
    }
  }

  async function toggleRule(rule: any) {
    try {
      await apiFetch(`/api/price-rules/${rule._id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...rule, isEnabled: !rule.isEnabled })
      })
      fetchPriceRules()
    } catch {
      setError('Failed to toggle rule.')
    }
  }

  async function saveRule() {
    try {
      const method = editingRule ? 'PUT' : 'POST'
      const url = editingRule ? `/api/price-rules/${editingRule._id}` : '/api/price-rules'
      const res = await apiFetch(url, { method, body: JSON.stringify(ruleForm) })
      if (res.success) {
        setShowRuleModal(false)
        fetchPriceRules()
      }
    } catch { setError('Failed to save rule.') }
  }

  async function save() {
    if (!form) return

    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await apiFetch('/api/site-settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      })
      if (!res.success) {
        throw new Error(res.message ?? 'Failed to save site settings.')
      }

      setForm(res.data as SiteSettingsData)
      setSuccess('Site settings saved successfully.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save site settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-page animate-fadeUp space-y-6">
        <div className="page-header">
          <div>
            <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
              Website Control
            </p>
            <h1 className="font-display text-4xl text-sand leading-none mb-1">Site Settings</h1>
            <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
              Loading website configuration...
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="admin-page animate-fadeUp space-y-6">
        <div className="page-header">
          <div>
            <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
              Website Control
            </p>
            <h1 className="font-display text-4xl text-sand leading-none mb-1">Site Settings</h1>
            <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
              Unable to load the site settings data.
            </p>
          </div>
          <button onClick={load} className="btn-primary py-2 px-5">
            Retry
          </button>
        </div>
        {error ? (
          <div className="glass rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-300/90">
            {error}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="admin-page animate-fadeUp lg:h-[calc(100vh-110px)] lg:overflow-hidden">
      <div className="page-header">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
            Website Control
          </p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Site Settings</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
            Control the global content, navigation, SEO, and booking options used by the website.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={load} className="btn-secondary py-2 px-5" disabled={saving}>
            Refresh
          </button>
          <button onClick={save} className="btn-primary py-2 px-5" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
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

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:h-[calc(100vh-290px)]">
        <div className="hidden lg:block h-full overflow-y-auto pr-2 pb-12 custom-scrollbar">
          <SettingsNav
            sections={NAV_SECTIONS}
            activeId={activeSection}
            onSelect={handleNavSelect}
          />
        </div>
        <div className="h-full overflow-y-auto pr-2 custom-scrollbar space-y-6 pb-32">
          <div className="lg:hidden">
            <SettingsNav
              sections={NAV_SECTIONS}
              activeId={activeSection}
              onSelect={handleNavSelect}
              orientation="horizontal"
            />
          </div>

          {isTabActive('pricing') ? (
            <SettingsCard eyebrow="Engine" title="Dynamic Pricing Settings">
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-gold/5 border border-gold/20">
                  <div>
                    <p className="text-sm font-bold text-sand">Enable Dynamic Pricing Engine</p>
                    <p className="text-xs text-sand/50">Master switch for all pricing rules and surcharges.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={form.featureToggles?.dynamicPricingEnabled ?? false}
                      onChange={e => setForm(prev => prev ? { ...prev, featureToggles: { ...prev.featureToggles, dynamicPricingEnabled: e.target.checked } } : prev)}
                    />
                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
                  </label>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] uppercase tracking-[0.2em] text-gold/60 font-bold">Active Rules</h3>
                    <button 
                      onClick={() => { setEditingRule(null); setRuleForm({ name: '', isEnabled: true, type: 'day_of_week', multiplier: 1, flatFee: 0, priority: 1, days: [], months: [], description: '', rideTypeIds: [] }); setShowRuleModal(true); }}
                      className="btn-primary py-1.5 px-3 text-[10px] uppercase font-black"
                    >
                      + Add Rule
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-sand/40">
                        <tr>
                          <th className="px-4 py-3 font-bold">Rule Name</th>
                          <th className="px-4 py-3 font-bold">Type</th>
                          <th className="px-4 py-3 font-bold">Adjustment</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {priceRules.length === 0 ? (
                          <tr><td colSpan={5} className="px-4 py-8 text-center text-sand/30 italic">No pricing rules defined.</td></tr>
                        ) : priceRules.map(rule => (
                          <tr key={rule._id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-4 py-3">
                              <p className="font-bold text-sand">{rule.name}</p>
                              {rule.description && <p className="text-[10px] text-sand/40">{rule.description}</p>}
                            </td>
                            <td className="px-4 py-3 capitalize opacity-60">{rule.type.replace('_', ' ')}</td>
                            <td className="px-4 py-3">
                              <span className="text-gold font-bold">{rule.multiplier !== 1 ? `${rule.multiplier}x` : ''}</span>
                              {rule.multiplier !== 1 && rule.flatFee !== 0 ? ' + ' : ''}
                              <span className="text-emerald-400 font-bold">{rule.flatFee !== 0 ? `+${rule.flatFee}` : ''}</span>
                            </td>
                            <td className="px-4 py-3">
                              <button onClick={() => toggleRule(rule)} className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${rule.isEnabled ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-sand/30 border border-white/10'}`}>
                                {rule.isEnabled ? 'Active' : 'Paused'}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right space-x-2">
                              <button onClick={() => { setEditingRule(rule); setRuleForm(rule); setShowRuleModal(true); }} className="text-gold hover:underline">Edit</button>
                              <button onClick={() => deleteRule(rule._id)} className="text-rose-400 hover:underline">Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </SettingsCard>
          ) : null}

          {isTabActive('home') ? (
            <SettingsCard eyebrow="Home" title="Homepage Editing">
              <p className="text-sm text-sand/75">
                Use this tab for homepage-level setup, brand presentation, navigation visibility, and defaults.
              </p>
              <p className="text-xs text-sand/55">
                For full homepage section blocks, open the Site Pages editor and edit the `home` page.
              </p>
              <a href="/site-pages" className="btn-secondary inline-flex py-2 px-4">
                Open Site Pages Editor
              </a>
            </SettingsCard>
          ) : null}

          {isTabActive('hotels', 'attractions', 'fleet', 'airports') ? (
            <SettingsCard eyebrow="Tab Guidance" title={`${activeTabLabel} Content Mapping`}>
              <p className="text-sm text-sand/75">
                This tab controls navigation labels and homepage section copy. Item-level records for{' '}
                {activeTabLabel.toLowerCase()} are managed from the dedicated admin module.
              </p>
              <p className="text-xs text-sand/55">
                Use the page content editor below to match the main website layout and messaging.
              </p>
            </SettingsCard>
          ) : null}

          <SettingsCard
            id="about"
            eyebrow="Brand"
            title="Brand and Contact"
            isActive={isTabActive('about', 'home')}
          >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Brand Name">
            <input
              className="input-field"
              value={form.brand.name}
              onChange={e => setForm(prev => prev ? { ...prev, brand: { ...prev.brand, name: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Short Name">
            <input
              className="input-field"
              value={form.brand.shortName ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, brand: { ...prev.brand, shortName: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Tagline">
            <input
              className="input-field"
              value={form.brand.tagline ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, brand: { ...prev.brand, tagline: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Brand Logo URL">
            <input
              className="input-field"
              placeholder="https://..."
              value={form.brand.logoUrl ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, brand: { ...prev.brand, logoUrl: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Site URL">
            <input
              className="input-field"
              value={form.brand.siteUrl ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, brand: { ...prev.brand, siteUrl: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Support Email">
            <input
              className="input-field"
              value={form.contact.supportEmail ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, contact: { ...prev.contact, supportEmail: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Support Phone">
            <input
              className="input-field"
              value={form.contact.supportPhone ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, contact: { ...prev.contact, supportPhone: e.target.value } } : prev)}
            />
          </Field>
          <Field label="WhatsApp">
            <input
              className="input-field"
              value={form.contact.whatsapp ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, contact: { ...prev.contact, whatsapp: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Business Hours">
            <input
              className="input-field"
              value={form.contact.businessHours ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, contact: { ...prev.contact, businessHours: e.target.value } } : prev)}
            />
          </Field>
        </div>
        <Field label="Address">
          <textarea
            className="input-field min-h-[92px]"
            value={form.contact.address ?? ''}
            onChange={e => setForm(prev => prev ? { ...prev, contact: { ...prev.contact, address: e.target.value } } : prev)}
          />
        </Field>
        <Field label="Social Links">
          <div className="space-y-3">
            {(form.contact.socials ?? []).map((social, index) => (
              <div key={`${social.platform}-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 space-y-3">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <input className="input-field" placeholder="Platform (instagram)" value={social.platform ?? ''} onChange={e => updateSocialLink(index, 'platform', e.target.value)} />
                  <input className="input-field" placeholder="Label" value={social.label ?? ''} onChange={e => updateSocialLink(index, 'label', e.target.value)} />
                  <input className="input-field" placeholder="URL" value={social.href ?? ''} onChange={e => updateSocialLink(index, 'href', e.target.value)} />
                  <input className="input-field" type="number" placeholder="Sort Order" value={social.sortOrder ?? 0} onChange={e => updateSocialLink(index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={social.isVisible ?? true} onChange={e => updateSocialLink(index, 'isVisible', e.target.checked)} />
                    <span className="text-sm text-sand/80">Visible</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={social.openInNewTab ?? false} onChange={e => updateSocialLink(index, 'openInNewTab', e.target.checked)} />
                    <span className="text-sm text-sand/80">Open In New Tab</span>
                  </label>
                </div>
                <button type="button" onClick={() => removeSocialLink(index)} className="btn-secondary py-2 px-4">Remove Social Link</button>
              </div>
            ))}
            <button type="button" onClick={addSocialLink} className="btn-secondary py-2 px-4">Add Social Link</button>
          </div>
        </Field>
      </SettingsCard>

      <SettingsCard
        id="airports"
        eyebrow="Branding"
        title="Logos and Media"
        isActive={isTabActive('airports', 'home')}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Logo Light URL">
            <input
              className="input-field"
              value={form.branding?.logoLight ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, branding: { ...prev.branding, logoLight: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Logo Dark URL">
            <input
              className="input-field"
              value={form.branding?.logoDark ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, branding: { ...prev.branding, logoDark: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Favicon URL">
            <input
              className="input-field"
              value={form.branding?.favicon ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, branding: { ...prev.branding, favicon: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Default OG Image URL">
            <input
              className="input-field"
              value={form.branding?.ogImageDefault ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, branding: { ...prev.branding, ogImageDefault: e.target.value } } : prev)}
            />
          </Field>
        </div>
        <Field label="Hero Defaults" hint="Set page key to hero image URL mapping.">
          <div className="space-y-3">
            {Object.entries(form.branding?.heroDefaults ?? {}).map(([key, value]) => (
              <div key={key} className="grid gap-3 md:grid-cols-[200px_minmax(0,1fr)_auto] items-center">
                <input
                  className="input-field"
                  value={key}
                  onBlur={e => renameHeroDefault(key, e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="https://..."
                  value={value}
                  onChange={e => updateHeroDefault(key, e.target.value)}
                />
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeHeroDefault(key)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addHeroDefault} className="btn-secondary py-2 px-4">Add Hero Mapping</button>
          </div>
        </Field>
      </SettingsCard>

      <SettingsCard
        id="help"
        eyebrow="Navigation"
        title="Header and Footer"
        isActive={isTabActive('help', 'home')}
      >
        <Field label="Header Links">
          <div className="space-y-3">
            {(form.navigation.headerLinks ?? []).map((link, index) => (
              <div key={`header-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 space-y-3">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <input className="input-field" placeholder="Label" value={link.label ?? ''} onChange={e => updateLinkArray('headerLinks', index, 'label', e.target.value)} />
                  <input className="input-field" placeholder="Href" value={link.href ?? ''} onChange={e => updateLinkArray('headerLinks', index, 'href', e.target.value)} />
                  <input className="input-field" type="number" placeholder="Sort Order" value={link.sortOrder ?? 0} onChange={e => updateLinkArray('headerLinks', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={link.isVisible ?? true} onChange={e => updateLinkArray('headerLinks', index, 'isVisible', e.target.checked)} />
                    <span className="text-sm text-sand/80">Visible</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={link.openInNewTab ?? false} onChange={e => updateLinkArray('headerLinks', index, 'openInNewTab', e.target.checked)} />
                    <span className="text-sm text-sand/80">Open In New Tab</span>
                  </label>
                </div>
                <button type="button" onClick={() => removeLinkArrayItem('headerLinks', index)} className="btn-secondary py-2 px-4">Remove Header Link</button>
              </div>
            ))}
            <button type="button" onClick={() => addLinkArrayItem('headerLinks')} className="btn-secondary py-2 px-4">Add Header Link</button>
          </div>
        </Field>
        <Field label="Legal Links">
          <div className="space-y-3">
            {(form.navigation.legalLinks ?? []).map((link, index) => (
              <div key={`legal-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 space-y-3">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <input className="input-field" placeholder="Label" value={link.label ?? ''} onChange={e => updateLinkArray('legalLinks', index, 'label', e.target.value)} />
                  <input className="input-field" placeholder="Href" value={link.href ?? ''} onChange={e => updateLinkArray('legalLinks', index, 'href', e.target.value)} />
                  <input className="input-field" type="number" placeholder="Sort Order" value={link.sortOrder ?? 0} onChange={e => updateLinkArray('legalLinks', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={link.isVisible ?? true} onChange={e => updateLinkArray('legalLinks', index, 'isVisible', e.target.checked)} />
                    <span className="text-sm text-sand/80">Visible</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={link.openInNewTab ?? false} onChange={e => updateLinkArray('legalLinks', index, 'openInNewTab', e.target.checked)} />
                    <span className="text-sm text-sand/80">Open In New Tab</span>
                  </label>
                </div>
                <button type="button" onClick={() => removeLinkArrayItem('legalLinks', index)} className="btn-secondary py-2 px-4">Remove Legal Link</button>
              </div>
            ))}
            <button type="button" onClick={() => addLinkArrayItem('legalLinks')} className="btn-secondary py-2 px-4">Add Legal Link</button>
          </div>
        </Field>
        <Field label="Footer Groups">
          <div className="space-y-4">
            {(form.navigation.footerGroups ?? []).map((group, groupIndex) => (
              <div key={`footer-group-${groupIndex}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 space-y-3">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                  <input className="input-field" placeholder="Group Title" value={group.title ?? ''} onChange={e => updateFooterGroup(groupIndex, 'title', e.target.value)} />
                  <input className="input-field" type="number" placeholder="Sort Order" value={group.sortOrder ?? 0} onChange={e => updateFooterGroup(groupIndex, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                  <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                    <input type="checkbox" checked={group.isVisible ?? true} onChange={e => updateFooterGroup(groupIndex, 'isVisible', e.target.checked)} />
                    <span className="text-sm text-sand/80">Visible Group</span>
                  </label>
                  <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeFooterGroup(groupIndex)}>Remove Group</button>
                </div>

                <div className="space-y-3">
                  {(group.links ?? []).map((link, linkIndex) => (
                    <div key={`footer-link-${groupIndex}-${linkIndex}`} className="rounded-xl border border-gold/10 p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      <input className="input-field" placeholder="Label" value={link.label ?? ''} onChange={e => updateFooterGroupLink(groupIndex, linkIndex, 'label', e.target.value)} />
                      <input className="input-field" placeholder="Href" value={link.href ?? ''} onChange={e => updateFooterGroupLink(groupIndex, linkIndex, 'href', e.target.value)} />
                      <input className="input-field" type="number" placeholder="Sort Order" value={link.sortOrder ?? 0} onChange={e => updateFooterGroupLink(groupIndex, linkIndex, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                      <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                        <input type="checkbox" checked={link.isVisible ?? true} onChange={e => updateFooterGroupLink(groupIndex, linkIndex, 'isVisible', e.target.checked)} />
                        <span className="text-sm text-sand/80">Visible</span>
                      </label>
                      <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                        <input type="checkbox" checked={link.openInNewTab ?? false} onChange={e => updateFooterGroupLink(groupIndex, linkIndex, 'openInNewTab', e.target.checked)} />
                        <span className="text-sm text-sand/80">Open In New Tab</span>
                      </label>
                      <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeFooterGroupLink(groupIndex, linkIndex)}>Remove Link</button>
                    </div>
                  ))}
                </div>

                <button type="button" onClick={() => addFooterGroupLink(groupIndex)} className="btn-secondary py-2 px-4">Add Group Link</button>
              </div>
            ))}
            <button type="button" onClick={addFooterGroup} className="btn-secondary py-2 px-4">Add Footer Group</button>
          </div>
        </Field>
      </SettingsCard>

      <SettingsCard
        id="about-pages"
        eyebrow="Content Pages"
        title="Page Visibility and Summaries"
        isActive={isTabActive('about', 'help')}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(['about', 'help', 'legal', 'promotions', 'tripPlanner'] as const).map(key => (
            <label key={key} className="space-y-2 rounded-xl border border-gold/15 p-4 bg-white/[0.02] block">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sand/80 font-semibold capitalize">{key === 'tripPlanner' ? 'Trip Planner' : key}</span>
                <input
                  type="checkbox"
                  checked={form.featureToggles?.[`show${key.charAt(0).toUpperCase()}${key.slice(1)}` as keyof NonNullable<SiteSettingsData['featureToggles']>] ?? true}
                  onChange={e =>
                    setForm(prev =>
                      prev
                        ? {
                            ...prev,
                            featureToggles: {
                              ...prev.featureToggles,
                              [`show${key.charAt(0).toUpperCase()}${key.slice(1)}`]: e.target.checked,
                            },
                          }
                        : prev
                    )
                  }
                />
              </div>
              <input
                className="input-field mt-2"
                placeholder="Title"
                value={form.contentPages?.[key]?.title ?? ''}
                onChange={e =>
                  setForm(prev =>
                    prev
                      ? { ...prev, contentPages: { ...prev.contentPages, [key]: { ...prev.contentPages?.[key], title: e.target.value } } }
                      : prev
                  )
                }
              />
              <textarea
                className="input-field min-h-[72px]"
                placeholder="Summary"
                value={form.contentPages?.[key]?.summary ?? ''}
                onChange={e =>
                  setForm(prev =>
                    prev
                      ? { ...prev, contentPages: { ...prev.contentPages, [key]: { ...prev.contentPages?.[key], summary: e.target.value } } }
                      : prev
                  )
                }
              />
            </label>
          ))}
        </div>
      </SettingsCard>

      <SettingsCard
        id="about-toggles"
        eyebrow="Feature Toggles"
        title="Core Pages Visibility"
        isActive={isTabActive('about', 'help')}
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            { key: 'showAbout', label: 'Show About' },
            { key: 'showHelp', label: 'Show Help' },
            { key: 'showLegal', label: 'Show Legal' },
            { key: 'showPromotions', label: 'Show Promotions' },
            { key: 'showTripPlanner', label: 'Show Trip Planner' },
          ].map(toggle => (
            <label key={toggle.key} className="flex items-center gap-3 rounded-xl border border-gold/15 px-4 py-3 bg-white/[0.02]">
              <input
                type="checkbox"
                checked={!!form.featureToggles?.[toggle.key as keyof NonNullable<SiteSettingsData['featureToggles']>]}
                onChange={e =>
                  setForm(prev =>
                    prev
                      ? { ...prev, featureToggles: { ...prev.featureToggles, [toggle.key]: e.target.checked } }
                      : prev
                  )
                }
              />
              <span className="text-sm text-sand/80">{toggle.label}</span>
            </label>
          ))}
        </div>
      </SettingsCard>

      <SettingsCard
        id="book-transfer-seo"
        eyebrow="SEO"
        title="Default SEO"
        isActive={isTabActive('book-transfer', 'home')}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="SEO Title">
            <input
              className="input-field"
              value={form.seoDefaults.title ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, title: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Twitter Handle">
            <input
              className="input-field"
              value={form.seoDefaults.twitterHandle ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, twitterHandle: e.target.value } } : prev)}
            />
          </Field>
        </div>
        <Field label="SEO Description">
          <textarea
            className="input-field min-h-[92px]"
            value={form.seoDefaults.description ?? ''}
            onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, description: e.target.value } } : prev)}
          />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Open Graph Image URL">
            <input
              className="input-field"
              value={form.seoDefaults.openGraphImage ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, openGraphImage: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Keywords" hint="Comma-separated default keywords.">
            <textarea
              className="input-field min-h-[92px]"
              value={form.seoDefaults.keywords.join(', ')}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        seoDefaults: {
                          ...prev.seoDefaults,
                          keywords: e.target.value.split(',').map(item => item.trim()).filter(Boolean),
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Canonical URL">
            <input
              className="input-field"
              value={form.seoDefaults.canonicalUrl ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, canonicalUrl: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Robots Enabled">
            <label className="flex items-center gap-3 rounded-xl border border-gold/15 px-4 py-3 bg-white/[0.02]">
              <input
                type="checkbox"
                checked={form.seoDefaults.robotsEnabled ?? true}
                onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, robotsEnabled: e.target.checked } } : prev)}
              />
              <span className="text-sm text-sand/80">Allow indexing</span>
            </label>
          </Field>
          <Field label="Sitemap Enabled">
            <label className="flex items-center gap-3 rounded-xl border border-gold/15 px-4 py-3 bg-white/[0.02]">
              <input
                type="checkbox"
                checked={form.seoDefaults.sitemapEnabled ?? true}
                onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, sitemapEnabled: e.target.checked } } : prev)}
              />
              <span className="text-sm text-sand/80">Expose sitemap</span>
            </label>
          </Field>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Google Analytics ID">
            <input
              className="input-field"
              value={form.seoDefaults.analytics?.gaId ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, analytics: { ...prev.seoDefaults.analytics, gaId: e.target.value } } } : prev)}
            />
          </Field>
          <Field label="Meta Pixel ID">
            <input
              className="input-field"
              value={form.seoDefaults.analytics?.metaPixelId ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, analytics: { ...prev.seoDefaults.analytics, metaPixelId: e.target.value } } } : prev)}
            />
          </Field>
          <Field label="TikTok Pixel ID">
            <input
              className="input-field"
              value={form.seoDefaults.analytics?.tiktokId ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, seoDefaults: { ...prev.seoDefaults, analytics: { ...prev.seoDefaults.analytics, tiktokId: e.target.value } } } : prev)}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        id="book-transfer"
        eyebrow="Transfer"
        title="Booking Configuration"
        isActive={isTabActive('book-transfer')}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Field label="Minimum Advance Hours">
            <input
              type="number"
              min={0}
              className="input-field"
              value={form.transferConfig.minimumAdvanceHours}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          minimumAdvanceHours: Number.parseInt(e.target.value || '0', 10),
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Passenger Limit">
            <input
              type="number"
              min={1}
              className="input-field"
              value={form.transferConfig.passengerLimit}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          passengerLimit: Number.parseInt(e.target.value || '1', 10),
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Luggage Limit">
            <input
              type="number"
              min={0}
              className="input-field"
              value={form.transferConfig.luggageLimit}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          luggageLimit: Number.parseInt(e.target.value || '0', 10),
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Return Trip Discount (%)">
            <input
              type="number"
              min={0}
              max={100}
              className="input-field"
              value={form.transferConfig.roundTripDiscountPercent ?? 10}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          roundTripDiscountPercent: Number.parseInt(e.target.value || '0', 10),
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Promo Enabled">
            <label className="flex items-center gap-3 rounded-xl border border-gold/15 px-4 py-3 bg-white/[0.02]">
              <input
                type="checkbox"
                checked={form.transferConfig.promoEnabled}
                onChange={e =>
                  setForm(prev =>
                    prev
                      ? {
                          ...prev,
                          transferConfig: {
                            ...prev.transferConfig,
                            promoEnabled: e.target.checked,
                          },
                        }
                      : prev
                  )
                }
              />
              <span className="text-sm text-sand/80">Allow promo and corporate codes</span>
            </label>
          </Field>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Promo Placeholder">
            <input
              className="input-field"
              value={form.transferConfig.promoPlaceholder ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          promoPlaceholder: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Booking Helper Text">
            <input
              className="input-field"
              value={form.transferConfig.helperText ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          helperText: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="VIP Meet & Greet Card Image URL">
            <input
              className="input-field"
              value={form.transferConfig.meetAndGreetImageUrl ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          meetAndGreetImageUrl: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Extra Luggage Card Image URL">
            <input
              className="input-field"
              value={form.transferConfig.extraLuggageImageUrl ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          extraLuggageImageUrl: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>
        <Field label="Ride Categories">
          <div className="space-y-3">
            {(form.transferConfig.rideCategories ?? []).map((category, index) => (
              <div key={`ride-category-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="ID" value={category.id ?? ''} onChange={e => updateRideCategory(index, 'id', e.target.value)} />
                <input className="input-field" placeholder="Label" value={category.label ?? ''} onChange={e => updateRideCategory(index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={category.description ?? ''} onChange={e => updateRideCategory(index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={category.sortOrder ?? 0} onChange={e => updateRideCategory(index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={category.isEnabled ?? true} onChange={e => updateRideCategory(index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeRideCategory(index)}>Remove Category</button>
              </div>
            ))}
            <button type="button" onClick={addRideCategory} className="btn-secondary py-2 px-4">Add Ride Category</button>
          </div>
        </Field>

        <Field label="Airport Directions">
          <div className="space-y-3">
            {(form.transferConfig.airportDirections ?? []).map((option, index) => (
              <div key={`airport-direction-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('airportDirections', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('airportDirections', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('airportDirections', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('airportDirections', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('airportDirections', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('airportDirections', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" onClick={() => addSelectOptionArrayItem('airportDirections')} className="btn-secondary py-2 px-4">Add Direction Option</button>
          </div>
        </Field>

        <Field label="Child Seat Options">
          <div className="space-y-3">
            {(form.transferConfig.childSeatOptions ?? []).map((option, index) => (
              <div key={`child-seat-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('childSeatOptions', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('childSeatOptions', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('childSeatOptions', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('childSeatOptions', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('childSeatOptions', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('childSeatOptions', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" onClick={() => addSelectOptionArrayItem('childSeatOptions')} className="btn-secondary py-2 px-4">Add Child Seat Option</button>
          </div>
        </Field>

        <Field label="Supported Currencies">
          <div className="space-y-3">
            {(form.transferConfig.supportedCurrencies ?? []).map((option, index) => (
              <div key={`currency-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value (AED)" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('supportedCurrencies', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('supportedCurrencies', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('supportedCurrencies', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('supportedCurrencies', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('supportedCurrencies', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('supportedCurrencies', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" onClick={() => addSelectOptionArrayItem('supportedCurrencies')} className="btn-secondary py-2 px-4">Add Currency Option</button>
          </div>
        </Field>

        <Field label="Passenger Options">
          <div className="space-y-3">
            {(form.transferConfig.passengerOptions ?? []).map((option, index) => (
              <div key={`passenger-option-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('passengerOptions', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('passengerOptions', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('passengerOptions', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('passengerOptions', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('passengerOptions', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('passengerOptions', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" onClick={() => addSelectOptionArrayItem('passengerOptions')} className="btn-secondary py-2 px-4">Add Passenger Option</button>
          </div>
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Pickup Placeholder">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.placeholders?.pickup ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            placeholders: { ...prev.transferConfig.bookingUX?.placeholders, pickup: e.target.value },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Dropoff Placeholder">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.placeholders?.dropoff ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            placeholders: { ...prev.transferConfig.bookingUX?.placeholders, dropoff: e.target.value },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Date Placeholder">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.placeholders?.date ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            placeholders: { ...prev.transferConfig.bookingUX?.placeholders, date: e.target.value },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Passengers Placeholder">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.placeholders?.passengers ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            placeholders: { ...prev.transferConfig.bookingUX?.placeholders, passengers: e.target.value },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Required Pickup Message">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.validationMessages?.requiredPickup ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            validationMessages: {
                              ...prev.transferConfig.bookingUX?.validationMessages,
                              requiredPickup: e.target.value,
                            },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Required Dropoff Message">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.validationMessages?.requiredDropoff ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            validationMessages: {
                              ...prev.transferConfig.bookingUX?.validationMessages,
                              requiredDropoff: e.target.value,
                            },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Required Date Message">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.validationMessages?.requiredDate ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            validationMessages: {
                              ...prev.transferConfig.bookingUX?.validationMessages,
                              requiredDate: e.target.value,
                            },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Passenger Limit Message">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.validationMessages?.passengerLimit ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            validationMessages: {
                              ...prev.transferConfig.bookingUX?.validationMessages,
                              passengerLimit: e.target.value,
                            },
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Promo Helper Text">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.promoHelper ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            promoHelper: e.target.value,
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Child Seat Note">
            <input
              className="input-field"
              value={form.transferConfig.bookingUX?.childSeatNote ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        transferConfig: {
                          ...prev.transferConfig,
                          bookingUX: {
                            ...prev.transferConfig.bookingUX,
                            childSeatNote: e.target.value,
                          },
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        id="help-support"
        eyebrow="Support"
        title="Contacts and WhatsApp"
        isActive={isTabActive('help')}
      >
        <Field label="Support Contacts">
          <div className="space-y-3">
            {(form.support?.contacts ?? []).map((contact, index) => (
              <div key={`support-contact-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Label" value={contact.label ?? ''} onChange={e => updateSupportContact(index, 'label', e.target.value)} />
                <select className="input-field" value={contact.type ?? 'email'} onChange={e => updateSupportContact(index, 'type', e.target.value as SupportContact['type'])}>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="link">Link</option>
                </select>
                <input className="input-field" placeholder="Value" value={contact.value ?? ''} onChange={e => updateSupportContact(index, 'value', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={contact.sortOrder ?? 0} onChange={e => updateSupportContact(index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={contact.isVisible ?? true} onChange={e => updateSupportContact(index, 'isVisible', e.target.checked)} />
                  <span className="text-sm text-sand/80">Visible</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSupportContact(index)}>Remove Contact</button>
              </div>
            ))}
            <button type="button" className="btn-secondary py-2 px-4" onClick={addSupportContact}>Add Support Contact</button>
          </div>
        </Field>
        <Field label="WhatsApp Template">
          <input
            className="input-field"
            value={form.support?.whatsappTemplate ?? ''}
            onChange={e => setForm(prev => prev ? { ...prev, support: { ...prev.support, whatsappTemplate: e.target.value } } : prev)}
          />
        </Field>
      </SettingsCard>

      <SettingsCard
        id="book-transfer-localization"
        eyebrow="Localization"
        title="Locale and Formats"
        isActive={isTabActive('book-transfer')}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Currency Format">
            <input
              className="input-field"
              value={form.localization?.currencyFormat ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, localization: { ...prev.localization, currencyFormat: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Date Format">
            <input
              className="input-field"
              value={form.localization?.dateFormat ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, localization: { ...prev.localization, dateFormat: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Time Format">
            <input
              className="input-field"
              value={form.localization?.timeFormat ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, localization: { ...prev.localization, timeFormat: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Locale">
            <input
              className="input-field"
              value={form.localization?.locale ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, localization: { ...prev.localization, locale: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Timezone">
            <input
              className="input-field"
              value={form.localization?.timezone ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, localization: { ...prev.localization, timezone: e.target.value } } : prev)}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        id="ai-planner"
        eyebrow="Planner"
        title="Trip Planner and Auth Copy"
        isActive={isTabActive('ai-planner')}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Planner Intro Title">
            <input
              className="input-field"
              value={form.tripPlannerConfig.introTitle ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        tripPlannerConfig: {
                          ...prev.tripPlannerConfig,
                          introTitle: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
          <Field label="Planner Intro Subtitle">
            <input
              className="input-field"
              value={form.tripPlannerConfig.introSubtitle ?? ''}
              onChange={e =>
                setForm(prev =>
                  prev
                    ? {
                        ...prev,
                        tripPlannerConfig: {
                          ...prev.tripPlannerConfig,
                          introSubtitle: e.target.value,
                        },
                      }
                    : prev
                )
              }
            />
          </Field>
        </div>
        <Field label="Interests">
          <div className="space-y-3">
            {(form.tripPlannerConfig.interests ?? []).map((option, index) => (
              <div key={`planner-interest-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('interests', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('interests', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('interests', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('interests', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('interests', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('interests', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" className="btn-secondary py-2 px-4" onClick={() => addSelectOptionArrayItem('interests')}>Add Interest</button>
          </div>
        </Field>

        <Field label="Budgets">
          <div className="space-y-3">
            {(form.tripPlannerConfig.budgets ?? []).map((option, index) => (
              <div key={`planner-budget-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('budgets', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('budgets', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('budgets', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('budgets', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('budgets', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('budgets', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" className="btn-secondary py-2 px-4" onClick={() => addSelectOptionArrayItem('budgets')}>Add Budget</button>
          </div>
        </Field>

        <Field label="Durations">
          <div className="space-y-3">
            {(form.tripPlannerConfig.durations ?? []).map((option, index) => (
              <div key={`planner-duration-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('durations', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('durations', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('durations', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('durations', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('durations', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('durations', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" className="btn-secondary py-2 px-4" onClick={() => addSelectOptionArrayItem('durations')}>Add Duration</button>
          </div>
        </Field>

        <Field label="Traveler Options">
          <div className="space-y-3">
            {(form.tripPlannerConfig.travelerOptions ?? []).map((option, index) => (
              <div key={`planner-traveler-${index}`} className="rounded-xl border border-gold/15 bg-white/[0.02] p-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" placeholder="Value" value={String(option.value ?? '')} onChange={e => updateSelectOptionArray('travelerOptions', index, 'value', e.target.value)} />
                <input className="input-field" placeholder="Label" value={option.label ?? ''} onChange={e => updateSelectOptionArray('travelerOptions', index, 'label', e.target.value)} />
                <input className="input-field" placeholder="Description" value={option.description ?? ''} onChange={e => updateSelectOptionArray('travelerOptions', index, 'description', e.target.value)} />
                <input className="input-field" type="number" placeholder="Sort Order" value={option.sortOrder ?? 0} onChange={e => updateSelectOptionArray('travelerOptions', index, 'sortOrder', Number.parseInt(e.target.value || '0', 10))} />
                <label className="flex items-center gap-2 rounded-xl border border-gold/15 px-3 py-2">
                  <input type="checkbox" checked={option.isEnabled ?? true} onChange={e => updateSelectOptionArray('travelerOptions', index, 'isEnabled', e.target.checked)} />
                  <span className="text-sm text-sand/80">Enabled</span>
                </label>
                <button type="button" className="btn-secondary py-2 px-4" onClick={() => removeSelectOptionArrayItem('travelerOptions', index)}>Remove Option</button>
              </div>
            ))}
            <button type="button" className="btn-secondary py-2 px-4" onClick={() => addSelectOptionArrayItem('travelerOptions')}>Add Traveler Option</button>
          </div>
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Login Title">
            <input
              className="input-field"
              value={form.authContent.loginTitle ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, loginTitle: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Login Subtitle">
            <input
              className="input-field"
              value={form.authContent.loginSubtitle ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, loginSubtitle: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Register Title">
            <input
              className="input-field"
              value={form.authContent.registerTitle ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, registerTitle: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Register Subtitle">
            <input
              className="input-field"
              value={form.authContent.registerSubtitle ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, registerSubtitle: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Terms URL">
            <input
              className="input-field"
              value={form.authContent.termsUrl ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, termsUrl: e.target.value } } : prev)}
            />
          </Field>
          <Field label="Privacy URL">
            <input
              className="input-field"
              value={form.authContent.privacyUrl ?? ''}
              onChange={e => setForm(prev => prev ? { ...prev, authContent: { ...prev.authContent, privacyUrl: e.target.value } } : prev)}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        eyebrow="Page Content"
        title="Manage Full Page Sections"
        isActive={isTabActive('home', 'hotels', 'attractions', 'fleet', 'airports', 'about', 'help', 'ai-planner')}
      >
        <p className="text-sm text-sand/75">
          Full page sections are now managed in the dedicated page editor, so Site Settings stays simple and non-technical.
        </p>
        <a href="/site-pages" className="btn-secondary inline-flex py-2 px-4">
          Open Site Pages Editor
        </a>
      </SettingsCard>
        </div>
      </div>

      {showRuleModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy-dark/80 backdrop-blur-md" onClick={() => setShowRuleModal(false)} />
          <div className="relative glass w-full max-w-2xl rounded-3xl p-8 border-white/10 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-xl font-display text-sand mb-6">{editingRule ? 'Edit' : 'New'} Pricing Rule</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Rule Name">
                <input className="input-field" value={ruleForm.name} onChange={e => setRuleForm({ ...ruleForm, name: e.target.value })} placeholder="e.g. Weekend Special" />
              </Field>
              <Field label="Customer Note (Optional)">
                <input className="input-field" value={ruleForm.description} onChange={e => setRuleForm({ ...ruleForm, description: e.target.value })} placeholder="e.g. Weekend Surcharge" />
              </Field>
              
              <Field label="Rule Type">
                <select className="input-field" value={ruleForm.type} onChange={e => setRuleForm({ ...ruleForm, type: e.target.value })}>
                  <option value="day_of_week">Days of Week</option>
                  <option value="date_range">Specific Date Range</option>
                  <option value="month">Specific Months</option>
                </select>
              </Field>

              <Field label="Priority (Higher = Run First)">
                <input type="number" className="input-field" value={ruleForm.priority} onChange={e => setRuleForm({ ...ruleForm, priority: Number(e.target.value) })} />
              </Field>

              <Field label="Multiplier (e.g. 1.2 = +20%)">
                <input type="number" step="0.1" className="input-field" value={ruleForm.multiplier} onChange={e => setRuleForm({ ...ruleForm, multiplier: Number(e.target.value) })} />
              </Field>

              <Field label="Flat Fee (+ AED)">
                <input type="number" className="input-field" value={ruleForm.flatFee} onChange={e => setRuleForm({ ...ruleForm, flatFee: Number(e.target.value) })} />
              </Field>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
              {ruleForm.type === 'day_of_week' && (
                <div className="space-y-3">
                  <p className="text-[10px] uppercase font-bold text-gold/60 tracking-widest">Select Days</p>
                  <div className="flex flex-wrap gap-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
                      <button 
                        key={day}
                        onClick={() => {
                          const days = ruleForm.days || []
                          const next = days.includes(idx) ? days.filter((d: any) => d !== idx) : [...days, idx]
                          setRuleForm({ ...ruleForm, days: next })
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${ruleForm.days?.includes(idx) ? 'bg-gold text-navy-dark' : 'bg-white/5 text-sand/40 border border-white/5'}`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {ruleForm.type === 'date_range' && (
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Start Date">
                    <input type="date" className="input-field" value={ruleForm.startDate ? new Date(ruleForm.startDate).toISOString().split('T')[0] : ''} onChange={e => setRuleForm({ ...ruleForm, startDate: e.target.value })} />
                  </Field>
                  <Field label="End Date">
                    <input type="date" className="input-field" value={ruleForm.endDate ? new Date(ruleForm.endDate).toISOString().split('T')[0] : ''} onChange={e => setRuleForm({ ...ruleForm, endDate: e.target.value })} />
                  </Field>
                </div>
              )}

              {ruleForm.type === 'month' && (
                <div className="space-y-3">
                  <p className="text-[10px] uppercase font-bold text-gold/60 tracking-widest">Select Months</p>
                  <div className="flex flex-wrap gap-2">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((mo, idx) => (
                      <button 
                        key={mo}
                        onClick={() => {
                          const months = ruleForm.months || []
                          const next = months.includes(idx) ? months.filter((m: any) => m !== idx) : [...months, idx]
                          setRuleForm({ ...ruleForm, months: next })
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${ruleForm.months?.includes(idx) ? 'bg-gold text-navy-dark' : 'bg-white/5 text-sand/40 border border-white/5'}`}
                      >
                        {mo}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowRuleModal(false)} className="px-6 py-2 rounded-xl text-sand/40 hover:text-sand/80 font-bold text-xs uppercase tracking-widest">Cancel</button>
              <button onClick={saveRule} className="px-8 py-2 rounded-xl bg-gold text-navy-dark font-black text-xs uppercase tracking-widest shadow-[0_10px_20px_rgba(201,168,76,0.3)]">Save Rule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
