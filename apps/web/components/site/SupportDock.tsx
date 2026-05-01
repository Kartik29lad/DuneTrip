'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

export type SupportContact = {
  label: string
  type?: 'link' | 'email' | 'phone' | 'whatsapp'
  value: string
  isVisible?: boolean
  sortOrder?: number
}

const DEFAULT_SUPPORT = {
  email: 'Dunetrip84@gmail.com',
  phone: '+91 7069135322',
  whatsapp: '+917069135322',
  chat: '/support/chat',
}

const sanitizePhone = (value?: string) => value?.replace(/[^\d+]/g, '') ?? ''
const formatPhoneForLink = (value?: string) => {
  const digits = sanitizePhone(value)
  if (!digits) return ''
  return digits.startsWith('+') ? digits : `+${digits}`
}

const formatWhatsAppLink = (value?: string) => {
  const digits = sanitizePhone(value).replace('+', '')
  if (!digits) return ''
  return `https://wa.me/${digits}`
}

const SupportBadge = ({ label, detail }: { label: string; detail?: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-sand/70">
    {label}
    {detail ? <span className="text-[10px] font-normal text-sand/50">{detail}</span> : null}
  </span>
)

type SupportDockProps = {
  contacts?: SupportContact[]
}

export default function SupportDock({ contacts }: SupportDockProps) {
  const STORAGE_KEY = 'dt_support_dock_open'
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null
      if (raw === '1') setIsOpen(true)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return
      window.localStorage.setItem(STORAGE_KEY, isOpen ? '1' : '0')
    } catch {
      // ignore
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const visibleContacts = useMemo(() => (
    (contacts ?? [])
      .filter(contact => !!contact?.value && contact?.isVisible !== false)
      .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
  ), [contacts])

  const findValue = (type: 'email' | 'phone' | 'whatsapp' | 'link') =>
    visibleContacts.find(contact => contact?.type === type)?.value?.trim()

  const email = findValue('email') ?? DEFAULT_SUPPORT.email
  const phone = findValue('phone') ?? DEFAULT_SUPPORT.phone
  const chat = findValue('link') ?? DEFAULT_SUPPORT.chat
  const whatsapp = findValue('whatsapp') ?? DEFAULT_SUPPORT.whatsapp

  const emailHref = `mailto:${email}`
  const phoneHref = `tel:${formatPhoneForLink(phone)}`
  const whatsappHref = formatWhatsAppLink(whatsapp)

  if (!email && !phone && !whatsapp && !chat) {
    return null
  }

  return (
    <>
      {/* Minimized bubble (default) */}
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto fixed bottom-6 right-6 hidden h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-navy/80 text-sand shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur transition-all hover:border-gold/50 hover:bg-navy/70 lg:flex"
          aria-label="Open support"
        >
          <span className="text-xl leading-none">💬</span>
        </button>
      ) : null}

      {/* Expanded dock */}
      {isOpen ? (
        <aside className="pointer-events-auto fixed bottom-6 right-6 hidden w-[320px] max-w-sm rounded-[32px] border border-gold/30 bg-navy/80 p-5 text-sand shadow-[0_20px_80px_rgba(0,0,0,0.6)] backdrop-blur lg:block">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-gold/70">Concierge line</p>
              <h3 className="font-display text-2xl text-sand mt-2">Need help right now?</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-9 w-9 rounded-full border border-gold/20 bg-white/5 text-sand/70 transition-colors hover:border-gold/40 hover:text-sand"
              aria-label="Minimize support"
            >
              ✕
            </button>
          </div>
          <p className="text-sand/70 text-sm leading-relaxed mt-2">
            Agents monitor transfers, flights, and child seat requests so you can arrive calm.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <SupportBadge label="Live concierge" detail="Agents online now" />
            <SupportBadge label="24/7" detail="Dubai time" />
          </div>
          <div className="mt-4 grid gap-2">
            {emailHref ? (
              <a
                href={emailHref}
                className="btn-primary text-center text-sm"
                aria-label="Email concierge team"
              >
                Email concierge
              </a>
            ) : null}
            {phoneHref ? (
              <a
                href={phoneHref}
                className="btn-secondary text-center text-sm"
                aria-label="Call concierge line"
              >
                Call concierge
              </a>
            ) : null}
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-center text-sm"
                aria-label="Message concierge on WhatsApp"
              >
                WhatsApp support
              </a>
            ) : null}
            {chat ? (
              <Link
                href={chat}
                className="btn-secondary text-center text-sm"
                aria-label="Open concierge chat"
              >
                Open live chat
              </Link>
            ) : null}
          </div>
        </aside>
      ) : null}
    </>
  )
}
