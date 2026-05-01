'use client'

import { useEffect, useRef } from 'react'

export type AdminRefreshScope = 'all' | 'fleet' | 'drivers' | 'vehicles' | 'transfers'

type RefreshPayload = {
  scope: AdminRefreshScope
  source?: string
  ts: number
  nonce: string
}

const EVENT_NAME = 'dunetrip-admin-refresh'
const STORAGE_KEY = 'dunetrip-admin-refresh-event'
const CHANNEL_NAME = 'dunetrip-admin-refresh'

function createPayload(scope: AdminRefreshScope, source?: string): RefreshPayload {
  return {
    scope,
    source,
    ts: Date.now(),
    nonce: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  }
}

function scopeMatches(listenerScopes: AdminRefreshScope[], eventScope: AdminRefreshScope) {
  if (eventScope === 'all' || eventScope === 'fleet') return true
  return listenerScopes.includes(eventScope)
}

export function triggerAdminRefresh(scope: AdminRefreshScope = 'fleet', source?: string) {
  if (typeof window === 'undefined') return

  const payload = createPayload(scope, source)

  window.dispatchEvent(new CustomEvent<RefreshPayload>(EVENT_NAME, { detail: payload }))

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures in private modes or restricted environments.
  }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const channel = new BroadcastChannel(CHANNEL_NAME)
      channel.postMessage(payload)
      channel.close()
    } catch {
      // BroadcastChannel is best-effort only.
    }
  }
}

export function useAdminRefreshListener(
  scopes: AdminRefreshScope | AdminRefreshScope[],
  onRefresh: () => void,
  enabled = true,
) {
  const scopesRef = useRef(Array.isArray(scopes) ? scopes : [scopes])
  const onRefreshRef = useRef(onRefresh)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    scopesRef.current = Array.isArray(scopes) ? scopes : [scopes]
  }, [scopes])

  useEffect(() => {
    onRefreshRef.current = onRefresh
  }, [onRefresh])

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return

    const runRefresh = () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        onRefreshRef.current()
      }, 80)
    }

    const handlePayload = (payload: RefreshPayload | null | undefined) => {
      if (!payload) return
      if (!scopeMatches(scopesRef.current, payload.scope)) return
      runRefresh()
    }

    const handleCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent<RefreshPayload>).detail
      handlePayload(detail)
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      try {
        handlePayload(JSON.parse(event.newValue) as RefreshPayload)
      } catch {
        // Ignore malformed payloads.
      }
    }

    const handleChannel = (event: MessageEvent<RefreshPayload>) => {
      handlePayload(event.data)
    }

    window.addEventListener(EVENT_NAME, handleCustomEvent as EventListener)
    window.addEventListener('storage', handleStorage)

    let channel: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(CHANNEL_NAME)
        channel.onmessage = handleChannel
      } catch {
        channel = null
      }
    }

    return () => {
      window.removeEventListener(EVENT_NAME, handleCustomEvent as EventListener)
      window.removeEventListener('storage', handleStorage)
      if (timerRef.current) clearTimeout(timerRef.current)
      if (channel) channel.close()
    }
  }, [enabled])
}
