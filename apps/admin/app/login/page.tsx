'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Logo } from '@dunetrip/ui'

export default function AdminLoginPage() {
  const searchParams       = useSearchParams()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPass, setShowPass] = useState(false)
  const [logoUrl,  setLogoUrl]  = useState<string | undefined>(undefined)

  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam === 'AccessDenied') {
      setError('Access denied. Your account does not have administrator privileges.')
    }
  }, [searchParams])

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', {
      email,
      password,
      callbackUrl: '/dashboard',
      redirect: false,
    })
    setLoading(false)
    if (res?.error) { setError('Invalid credentials. Admin access only.'); return }
    window.location.assign('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: '#060e1a' }}>

      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gold radial glow top */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(201,168,76,0.12) 0%, transparent 65%)'
        }} />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c9a84c' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
        {/* Animated orbs */}
        <div className="absolute top-1/4 right-1/3 w-80 h-80 rounded-full blur-3xl"
          style={{ background: 'rgba(201,168,76,0.05)', animation: 'float 6s ease-in-out infinite' }} />
        <div className="absolute bottom-1/4 left-1/3 w-56 h-56 rounded-full blur-2xl"
          style={{ background: 'rgba(201,168,76,0.07)', animation: 'float 8s ease-in-out infinite reverse' }} />
      </div>

      {/* ── Card ── */}
      <div className="relative w-full max-w-sm animate-fadeUp">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="relative inline-block mb-5">
            <div
              className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(201,168,76,0.2) 0%, rgba(201,168,76,0.08) 100%)',
                border: '1px solid rgba(201,168,76,0.35)',
                boxShadow: '0 0 32px rgba(201,168,76,0.15)',
              }}
            >
              <Logo customUrl={logoUrl} iconOnly className="h-10" />
            </div>
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-2xl animate-ping opacity-20"
              style={{ border: '1px solid #c9a84c', animationDuration: '3s' }} />
          </div>
          <h1 className="font-display text-4xl text-sand mb-1">
            Dune<span style={{ color: '#c9a84c' }}>Trip</span>
          </h1>
          <p className="text-xs uppercase tracking-widest font-semibold"
            style={{ color: 'rgba(201,168,76,0.6)' }}>
            Admin Console
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: 'rgba(10,22,40,0.7)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(201,168,76,0.15)',
          borderRadius: '20px',
          padding: '2rem',
          boxShadow: '0 32px 80px rgba(6,14,26,0.7), inset 0 1px 0 rgba(255,255,255,0.04)',
        }}>

          {/* Header */}
          <div className="mb-6">
            <h2 className="font-display text-xl text-sand mb-1">Welcome back</h2>
            <p className="text-xs" style={{ color: 'rgba(240,230,208,0.35)' }}>
              Sign in to manage your platform
            </p>
            {process.env.NODE_ENV === 'development' && (
              <div
                className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg text-[11px]"
                style={{ background: 'rgba(201,168,76,0.08)', border: '1px dashed rgba(201,168,76,0.35)', color: '#c9a84c' }}
              >
                <span>i</span>
                <span>Dev server restarts clear sessions - please log in again when you re-run dev.</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs uppercase tracking-widest font-semibold mb-1.5"
                style={{ color: 'rgba(240,230,208,0.4)' }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Dunetrip84@gmail.com"
                className="input-field"
                required
                autoFocus
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs uppercase tracking-widest font-semibold mb-1.5"
                style={{ color: 'rgba(240,230,208,0.4)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'rgba(240,230,208,0.3)' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#c9a84c')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'rgba(240,230,208,0.3)')}
                >
                  {showPass ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl text-sm"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 justify-center mt-2"
              style={{ fontSize: '0.9rem' }}
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing In…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In to Admin
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <div className="h-px flex-1" style={{ background: 'rgba(201,168,76,0.1)' }} />
          <p className="text-xs" style={{ color: 'rgba(240,230,208,0.2)' }}>
            Admin access only · DuneTrip © {new Date().getFullYear()}
          </p>
          <div className="h-px flex-1" style={{ background: 'rgba(201,168,76,0.1)' }} />
        </div>
      </div>
    </div>
  )
}
