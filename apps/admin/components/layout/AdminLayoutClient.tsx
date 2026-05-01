'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { SessionProvider, useSession, signOut } from 'next-auth/react'
import { Logo } from '@dunetrip/ui'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      {
        href: '/dashboard', label: 'Dashboard',
        badge: 'Live', badgeColor: 'emerald',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        ),
      },
      {
        href: '/database', label: 'Database',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v5c0 1.7 4 3 9 3s9-1.3 9-3V5" />
            <path d="M3 10v5c0 1.7 4 3 9 3s9-1.3 9-3v-5" />
          </svg>
        ),
      },
    ],
  },
  {
    label: 'Bookings',
    items: [
      {
        href: '/transfers', label: 'Transfers',
        badge: '8',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
            <rect x="9" y="11" width="14" height="10" rx="1" /><circle cx="12" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
          </svg>
        ),
      },
      {
        href: '/users', label: 'Users',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
        ),
      },
      {
        href: '/inquiries', label: 'Inquiries',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
          </svg>
        ),
      },
    ],
  },
  {
    label: 'Fleet',
    items: [
      {
        href: '/drivers', label: 'Drivers',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        ),
      },
      {
        href: '/vehicles', label: 'Vehicles',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 17H3a2 2 0 01-2-2V9a2 2 0 012-2h14l4 4v4a2 2 0 01-2 2h-2" />
            <circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" />
          </svg>
        ),
      },
      {
        href: '/ride-types', label: 'Fleet Categories',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17H5a2 2 0 01-2-2V9a2 2 0 012-2h14l4 4v4a2 2 0 01-2 2h-2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /><path d="M9 17h6" />
          </svg>
        ),
      },
    ],
  },
  {
    label: 'Content',
    items: [
      {
        href: '/hotels', label: 'Hotels',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        ),
      },
      {
        href: '/attractions', label: 'Attractions',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ),
      },
      {
        href: '/reviews', label: 'Reviews',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        ),
      },
      {
        href: '/airports', label: 'Airports',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.7 5.2c.3.4.8.5 1.3.3l.5-.3c.4-.2.6-.6.5-1.1z" />
          </svg>
        ),
      },
      {
        href: '/media', label: 'Media',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        ),
      },
      {
        href: '/coupons', label: 'Promo Coupons',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-1.761 1.761a2 2 0 000 2.828L14.414 11l-1.414 1.414a2 2 0 01-2.828 0l-1.172-1.172a2 2 0 00-2.828 0L2 14.414V21h6.586l3.172-3.172a2 2 0 012.828 0l1.172 1.172a2 2 0 002.828 0l1.414-1.414a2 2 0 012.828 0l1.172 1.172L22 15.586V9h-6.586l-1.414-1.414a2 2 0 010-2.828L15 4V2h-2v3z" />
          </svg>
        ),
      },
    ],
  },
  {
    label: 'Settings',
    items: [
      {
        href: '/site-settings', label: 'Site Settings',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" /><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M20 12h2M2 12h2M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41" />
          </svg>
        ),
      },
      {
        href: '/site-pages', label: 'Site Pages',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
          </svg>
        ),
      },
    ],
  },
]

const SIDEBAR_WIDE = 248
const SIDEBAR_NARROW = 72

function Sidebar({
  collapsed,
  mobileOpen,
  setMobileOpen,
  logoUrl,
}: {
  collapsed: boolean
  mobileOpen: boolean
  setMobileOpen: (v: boolean) => void
  logoUrl?: string
}) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const sidebarWidth = collapsed ? SIDEBAR_NARROW : SIDEBAR_WIDE

  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
    return NAV_GROUPS.filter(group => 
      group.items.some(item => pathname.startsWith(item.href))
    ).map(g => g.label)
  })

  const toggleGroup = (label: string) => {
    if (collapsed && !mobileOpen) return
    setExpandedGroups(prev => 
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    )
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar overflow-hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}
        style={{ width: mobileOpen ? SIDEBAR_WIDE : sidebarWidth, zIndex: 100 }}
      >
        <div className="admin-sidebar-header">
          <div className={`flex ${collapsed && !mobileOpen ? 'items-center' : 'flex-col'} leading-none`}>
            <Logo
              customUrl={logoUrl}
              iconOnly={collapsed && !mobileOpen}
              className={collapsed && !mobileOpen ? 'h-8' : 'h-9'}
            />
            {(!collapsed || mobileOpen) && (
              <span className="text-sand/40 text-[10px] uppercase tracking-[0.2em] mt-1">Admin</span>
            )}
          </div>
          {mobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="nav-toggle md:hidden"
              aria-label="Close sidebar"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <nav className="admin-nav custom-scrollbar overflow-y-auto overflow-x-hidden">
          {NAV_GROUPS.map((group, gi) => {
            const isExpanded = expandedGroups.includes(group.label)
            const showLabel = !collapsed || mobileOpen
            
            return (
              <div key={group.label} className={gi > 0 ? 'mt-4' : ''}>
                {showLabel && (
                  <button 
                    onClick={() => toggleGroup(group.label)}
                    className="w-full flex items-center justify-between px-3 mb-1.5 group/header"
                  >
                    <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-left transition-colors group-hover/header:text-gold/80"
                      style={{ color: isExpanded ? 'rgba(201,168,76,0.8)' : 'rgba(201,168,76,0.5)' }}>
                      {group.label}
                    </p>
                    <svg 
                      className={`w-3 h-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
                      style={{ color: 'rgba(201,168,76,0.4)' }}
                      viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}

                <div 
                  className={`space-y-0.5 overflow-hidden transition-all duration-300 ease-in-out ${
                    isExpanded || !showLabel ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                  }`}
                >
                  {group.items.map(item => {
                    const active = pathname.startsWith(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        title={collapsed ? item.label : undefined}
                        className={`admin-nav-item ${active ? 'is-active' : ''} ${!showLabel ? 'is-collapsed-item' : 'mx-1'}`}
                      >
                        <span
                          aria-hidden
                          className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg transition-all"
                          style={{
                            color: active ? '#c9a84c' : 'rgba(240,230,208,0.45)',
                            background: active ? 'rgba(201,168,76,0.16)' : 'transparent',
                          }}
                        >
                          <span className="w-5 h-5 block">{item.icon}</span>
                        </span>
                        {showLabel && (
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="font-medium truncate text-[13.5px]" style={{ color: active ? '#f0e6d0' : 'rgba(240,230,208,0.55)' }}>
                              {item.label}
                            </span>
                          </div>
                        )}
                        {!showLabel && (
                          <div className="admin-nav-tooltip flex items-center gap-2">
                            {item.label}
                          </div>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="admin-sidebar-footer">
          {(!collapsed || mobileOpen) ? (
            <div className="admin-profile-card">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gold/20 flex items-center justify-center text-gold text-xs font-bold flex-shrink-0 border border-gold/20 shadow-inner">
                  {session?.user?.name?.[0] ?? 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sand text-[13px] font-bold truncate leading-tight">{session?.user?.name}</p>
                  <p className="text-sand/40 text-[10px] truncate font-medium uppercase tracking-wider">Admin</p>
                </div>
                <button onClick={() => signOut({ callbackUrl: '/login' })} className="text-sand/30 hover:text-red-400 transition-colors p-1" title="Sign out">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold text-xs font-bold border border-gold/20">
                {session?.user?.name?.[0] ?? 'A'}
              </div>
              <button onClick={() => signOut({ callbackUrl: '/login' })} className="text-sand/30 hover:text-red-400 transition-colors p-1" title="Sign out">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}

function AdminContent({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined)
  const pathname = usePathname()

  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    // Strict client-side guard: Sign out if authenticated but not an admin
    if (status === 'authenticated' && (session?.user as any)?.role !== 'admin') {
      signOut({ callbackUrl: '/login?error=AccessDenied' })
    }
  }, [session, status])

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    let active = true
    fetch('/api/site-settings')
      .then(res => res.json())
      .then(json => {
        const nextLogo = json?.data?.brand?.logoUrl
        if (active) setLogoUrl(nextLogo || undefined)
      })
      .catch(() => {
        if (active) setLogoUrl(undefined)
      })
    return () => { active = false }
  }, [])

  if (pathname === '/login') return <>{children}</>

  return (
    <div className="admin-shell">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        logoUrl={logoUrl}
      />

      <main className={`admin-main flex flex-col min-h-screen transition-all duration-300 w-full ${collapsed ? 'is-collapsed' : ''}`}>
        <header className="admin-topbar h-16 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 bg-navy/80 backdrop-blur-xl border-b border-gold/10">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 -ml-2 text-sand/60 hover:text-gold transition-colors" aria-label="Open menu">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden md:flex p-1.5 rounded-lg border border-gold/10 hover:border-gold/30 text-sand/40 hover:text-gold transition-all" aria-label="Toggle sidebar">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? 'M4 6h16M4 12h10M4 18h16' : 'M6 6h12M6 12h12M6 18h12'} /></svg>
            </button>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wide truncate">
              <span className="text-sand/40">Admin</span>
              <span className="text-gold/30">/</span>
              <span className="text-sand capitalize truncate">{pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Dashboard'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group hidden sm:block">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand/30 group-focus-within:text-gold transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input type="text" placeholder="Search anything..." className="bg-white/5 border border-gold/10 rounded-xl py-2 pl-9 pr-4 text-sm text-sand placeholder:text-sand/20 focus:outline-none focus:border-gold/30 focus:ring-1 focus:ring-gold/30 w-48 lg:w-64 transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-500">Live</span>
            </div>
            {session?.user?.name ? (
              <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/[0.04] border border-gold/15 hover:shadow-[0_0_20px_rgba(201,168,76,0.18)] transition-shadow">
                <div className="w-7 h-7 rounded-full bg-gold/15 text-gold text-[11px] font-semibold flex items-center justify-center border border-gold/25">
                  {session.user.name[0]?.toUpperCase()}
                </div>
                <span className="text-xs font-medium text-sand truncate max-w-[120px]">
                  {session.user.name}
                </span>
                <span className="w-1 h-1 rounded-full bg-gold/40" aria-hidden />
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="w-7 h-7 rounded-full border border-gold/20 text-gold/80 hover:text-gold hover:border-gold/50 transition-colors flex items-center justify-center"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v9" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7.5 5.5a7 7 0 109 0" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="hidden md:inline-flex w-7 h-7 rounded-full border border-gold/20 text-gold/80 hover:text-gold hover:border-gold/50 transition-colors items-center justify-center"
                aria-label="Sign out"
                title="Sign out"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v9" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7.5 5.5a7 7 0 109 0" />
                </svg>
              </button>
            )}
          </div>
        </header>
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminContent>{children}</AdminContent>
    </SessionProvider>
  )
}
