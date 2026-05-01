'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api-client'
import { useToast } from '@/context/ToastContext'

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router  = useRouter()
  const { success: toastSuccess, error: toastError } = useToast()

  const [name,        setName]        = useState('')
  const [phone,       setPhone]       = useState('')
  const [saving,      setSaving]      = useState(false)
  const [oldPass,     setOldPass]     = useState('')
  const [newPass,     setNewPass]     = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [changingPass, setChangingPass] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return }
    if (session?.user) {
      setName(session.user.name ?? '')
      setPhone((session.user as { phone?: string }).phone ?? '')
    }
  }, [session, status, router])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/api/user/profile', { name, phone })
      await update({ name })
      toastSuccess('Profile updated successfully')
    } catch (e) {
      toastError(e instanceof Error ? e.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    if (newPass !== confirmPass) { toastError('Passwords do not match'); return }
    if (newPass.length < 8) { toastError('Password must be at least 8 characters'); return }
    setChangingPass(true)
    try {
      await api.post('/api/user/change-password', { oldPassword: oldPass, newPassword: newPass })
      toastSuccess('Password changed successfully')
      setOldPass(''); setNewPass(''); setConfirmPass('')
    } catch (e) {
      toastError(e instanceof Error ? e.message : 'Password change failed')
    } finally {
      setChangingPass(false)
    }
  }

  if (status === 'loading') return (
    <div className="min-h-screen bg-navy flex items-center justify-center"><div className="text-sand/40">Loading…</div></div>
  )

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8 animate-fadeUp">
          <Link href="/dashboard" className="text-sand/40 hover:text-sand text-sm mb-2 inline-flex items-center gap-1 transition-colors">← Dashboard</Link>
          <h1 className="font-display text-3xl text-sand">My Profile</h1>
        </div>

        {/* Avatar area */}
        <div className="glass rounded-xl2 p-6 mb-6 border border-gold/15 flex items-center gap-5 animate-fadeUp">
          <div className="w-16 h-16 rounded-full bg-gold-gradient flex items-center justify-center text-navy text-2xl font-bold flex-shrink-0">
            {session?.user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div>
            <p className="text-sand font-medium text-lg">{session?.user?.name}</p>
            <p className="text-sand/50 text-sm">{session?.user?.email}</p>
            <p className="text-gold/60 text-xs mt-0.5 uppercase tracking-wider">
              {(session?.user as { role?: string })?.role ?? 'Member'}
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-6 mb-6 animate-fadeUp">
          <h2 className="font-display text-xl text-sand mb-5">Personal Information</h2>
          <form onSubmit={saveProfile} className="space-y-5">
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Email Address</label>
              <input type="email" value={session?.user?.email ?? ''} className="input-field opacity-50 cursor-not-allowed" disabled />
              <p className="text-sand/30 text-xs mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Phone Number</label>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 7069135322" className="input-field" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary py-2.5 px-8 flex items-center gap-2 disabled:opacity-60">
              {saving ? <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Saving…</> : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Form */}
        <div className="glass-dark rounded-xl2 border border-gold/15 p-6 animate-fadeUp">
          <h2 className="font-display text-xl text-sand mb-5">Change Password</h2>
          <form onSubmit={changePassword} className="space-y-5">
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Current Password</label>
              <input type="password" value={oldPass} onChange={e => setOldPass(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">New Password</label>
              <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Min. 8 characters" className="input-field" required />
            </div>
            <div>
              <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Confirm New Password</label>
              <input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className={`input-field ${confirmPass && confirmPass !== newPass ? 'border-red-500/50' : ''}`} required />
            </div>
            <button type="submit" disabled={changingPass} className="btn-secondary py-2.5 px-8 flex items-center gap-2 disabled:opacity-60">
              {changingPass ? 'Changing…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
