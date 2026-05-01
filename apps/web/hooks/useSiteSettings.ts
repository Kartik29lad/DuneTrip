'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api-client'
import type { PublicSiteSettings } from '@/services/siteContentService'

export function useSiteSettings() {
  const [settings, setSettings] = useState<PublicSiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    api.get<{ success: boolean; data: PublicSiteSettings }>('/api/site-settings')
      .then(res => {
        if (cancelled) return
        setSettings(res.data)
      })
      .catch(err => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load site settings')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { settings, loading, error }
}
