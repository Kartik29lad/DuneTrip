'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { api } from '@/lib/api-client'
import { useToast } from '@/context/ToastContext'

export default function RegisterPage() {
  const router = useRouter()
  const { error: toastError, success: toastSuccess } = useToast()

  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [phone,    setPhone]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !email || !password) { toastError('Please fill in all required fields'); return }
    if (password.length < 8) { toastError('Password must be at least 8 characters'); return }
    if (password !== confirm) { toastError('Passwords do not match'); return }

    setLoading(true)
    try {
      await api.post('/api/auth/register', { name, email, phone, password })
      toastSuccess('Account created! Signing you in…')
      await signIn('credentials', { email, password, redirect: false })
      router.push('/dashboard')
    } catch (e) {
      toastError(e instanceof Error ? e.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const strengthScore = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const strengthColors = ['', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500']

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 bg-desert-radial pointer-events-none" />

      <div className="relative w-full max-w-md animate-fadeUp">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
              <span className="text-navy font-bold">DT</span>
            </div>
            <span className="font-display text-2xl text-sand">Dune<span className="text-gold">Trip</span></span>
          </Link>
          <h1 className="font-display text-3xl text-sand mt-6 mb-2">Create Account</h1>
          <p className="text-sand/50 text-sm">Join DuneTrip for seamless Dubai transfers</p>
        </div>

        <div className="glass-dark rounded-xl3 border border-gold/15 p-7 shadow-deep">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your full name"
                className="input-field"
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Phone Number (optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 7069135322"
                className="input-field"
                autoComplete="tel"
              />
            </div>

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Password *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="input-field pr-11"
                  autoComplete="new-password"
                  required
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/30 hover:text-sand/60 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                </button>
              </div>
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strengthScore ? strengthColors[strengthScore] : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-sand/40">{strengthLabels[strengthScore] ?? ''}</p>
                </div>
              )}
            </div>

            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Confirm Password *</label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat your password"
                className={`input-field ${confirm && confirm !== password ? 'border-red-500/50 focus:border-red-500' : ''}`}
                autoComplete="new-password"
                required
              />
              {confirm && confirm !== password && (
                <p className="text-red-400/70 text-xs mt-1">Passwords do not match</p>
              )}
            </div>

            <p className="text-sand/30 text-xs leading-relaxed">
              By creating an account you agree to our{' '}
              <a href="#" className="text-gold/60 hover:text-gold">Terms of Service</a> and{' '}
              <a href="#" className="text-gold/60 hover:text-gold">Privacy Policy</a>.
            </p>

            <button
              type="submit"
              disabled={loading || (confirm.length > 0 && confirm !== password)}
              className="btn-primary w-full py-3.5 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Creating Account…</>
              ) : 'Create My Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sand/40 text-sm">
              Already have an account?{' '}
              <Link href="/login" className="text-gold hover:underline underline-offset-2">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
