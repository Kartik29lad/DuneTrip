'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import Logo from '../ui/Logo'

interface NavLink {
  href: string
  label: string
  openInNewTab?: boolean
}

interface NavbarClientProps {
  brandName: string
  shortName: string
  tagline: string
  logoUrl?: string
  headerLinks: NavLink[]
}

function renderBrandName(name: string) {
  const tripIndex = name.toLowerCase().lastIndexOf('trip')
  if (tripIndex <= 0) {
    return name
  }

  const prefix = name.slice(0, tripIndex)
  const suffix = name.slice(tripIndex)

  return (
    <>
      {prefix}
      <span className="text-gold">{suffix}</span>
    </>
  )
}

export default function NavbarClient({
  brandName,
  shortName,
  tagline,
  logoUrl,
  headerLinks,
}: NavbarClientProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const pathname = usePathname()
  const { data: session } = useSession()
  const userMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!userMenu) return
      const target = event.target as Node | null
      if (userMenuRef.current && target && !userMenuRef.current.contains(target)) {
        setUserMenu(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [userMenu])

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-navy/95 backdrop-blur-xl border-b border-gold/10 shadow-deep'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <Link href="/" className="flex items-center gap-2.5 group">
              <Logo 
                customUrl={logoUrl} 
                className="h-9 lg:h-11"
              />
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              {headerLinks.map(link => {
                const hrefPath = link.href.split('?')[0]
                const active = pathname === hrefPath

                return (
                  <Link
                    key={`${link.label}-${link.href}`}
                    href={link.href}
                    target={link.openInNewTab ? '_blank' : undefined}
                    rel={link.openInNewTab ? 'noreferrer' : undefined}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'text-gold bg-gold/10'
                        : 'text-sand/70 hover:text-sand hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            <div className="hidden lg:flex items-center gap-3">
              {session ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setUserMenu(value => !value)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl glass hover:border-gold/40 transition-all"
                    aria-expanded={userMenu}
                    aria-haspopup="menu"
                  >
                    <div className="w-7 h-7 rounded-full bg-gold-gradient flex items-center justify-center text-navy text-xs font-bold">
                      {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <span className="text-sand text-sm font-medium">{session.user?.name?.split(' ')[0]}</span>
                    <svg className={`w-3.5 h-3.5 text-sand/60 transition-transform ${userMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>

                  {userMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 glass-dark border border-gold/20 rounded-xl overflow-hidden shadow-deep">
                      <Link href="/dashboard" onClick={() => setUserMenu(false)} className="flex items-center gap-2.5 px-4 py-3 text-sand/80 hover:text-sand hover:bg-white/5 text-sm transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z" /></svg>
                        Dashboard
                      </Link>
                      <Link href="/dashboard/bookings" onClick={() => setUserMenu(false)} className="flex items-center gap-2.5 px-4 py-3 text-sand/80 hover:text-sand hover:bg-white/5 text-sm transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        My Bookings
                      </Link>
                      <div className="divider-gold mx-4" />
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-red-400/80 hover:text-red-400 hover:bg-red-400/5 text-sm transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a2 2 0 013 3v1" /></svg>
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login" className="btn-secondary text-sm py-2 px-5">Sign In</Link>
                  <Link href="/register" className="btn-primary text-sm py-2 px-5">Get Started</Link>
                </>
              )}
            </div>

            <button
              onClick={() => setMenuOpen(value => !value)}
              className="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-lg glass"
              aria-label="Toggle menu"
            >
              <span className={`w-5 h-0.5 bg-sand transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`w-5 h-0.5 bg-sand transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`w-5 h-0.5 bg-sand transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </button>
          </div>
        </div>
      </nav>

      <div className={`fixed inset-0 z-40 transition-all duration-300 lg:hidden ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-navy/95 backdrop-blur-xl" onClick={() => setMenuOpen(false)} />
        <div className={`absolute top-16 left-0 right-0 p-6 transition-all duration-300 ${menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
          <div className="flex flex-col gap-1 mb-6">
            {headerLinks.map(link => (
              <Link
                key={`${link.label}-${link.href}-mobile`}
                href={link.href}
                target={link.openInNewTab ? '_blank' : undefined}
                rel={link.openInNewTab ? 'noreferrer' : undefined}
                className="px-4 py-3.5 rounded-xl text-sand/80 hover:text-sand hover:bg-white/5 font-medium transition-all"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="divider-gold mb-6" />
          {session ? (
            <div className="flex flex-col gap-2">
              <Link href="/dashboard" className="btn-secondary text-center py-3">Dashboard</Link>
              <button onClick={() => signOut({ callbackUrl: '/' })} className="text-red-400/70 text-sm py-2">Sign Out</button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link href="/login" className="btn-secondary text-center py-3">Sign In</Link>
              <Link href="/register" className="btn-primary text-center py-3">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
