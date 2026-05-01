'use client'

import { useState } from 'react'
import { api } from '@/lib/api-client'
import { useToast } from '@/context/ToastContext'

export default function ContactConcierge() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', subject: 'Luxury Concierge Request', message: '' })
  const { success, error: toastError } = useToast()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post<{ success: boolean; error?: string }>('/api/inquiries', { ...form, source: 'concierge' })
      if (res.success) {
        success('Your inquiry has been sent to our concierge team.')
        setForm({ name: '', email: '', subject: 'Luxury Concierge Request', message: '' })
        setOpen(false)
      } else {
        toastError(res.error || 'Failed to send inquiry')
      }
    } catch (err) {
      toastError('Connection error. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 z-50 w-14 h-14 rounded-full bg-gold shadow-gold flex items-center justify-center text-navy transition-transform duration-300 hover:scale-110 active:scale-95 group"
        aria-label="Contact Concierge"
      >
        <span className="text-2xl group-hover:animate-wiggle">✨</span>
        <div className="absolute right-full mr-4 px-3 py-2 bg-navy-dark border border-gold/20 rounded-lg text-[10px] uppercase tracking-widest text-gold font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Contact Concierge
        </div>
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      
      <div className="relative w-full max-w-lg glass-dark rounded-xl3 border border-gold/20 p-8 shadow-gold animate-fadeUp">
        <button 
          onClick={() => setOpen(false)}
          className="absolute top-6 right-6 text-sand/30 hover:text-gold"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-8">
          <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-2">Private Service</p>
          <h2 className="font-display text-3xl text-sand">Luxury Concierge</h2>
          <p className="text-sand/40 text-sm mt-2">Send a message directly to our elite service team at Dunetrip84@gmail.com</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Your Name</label>
              <input 
                required
                type="text" 
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                placeholder="Name" 
                className="input-field" 
              />
            </div>
            <div>
              <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Email Address</label>
              <input 
                required
                type="email" 
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                placeholder="Email" 
                className="input-field" 
              />
            </div>
          </div>
          <div>
            <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Subject</label>
            <input 
              required
              type="text" 
              value={form.subject}
              onChange={e => setForm({...form, subject: e.target.value})}
              placeholder="How can we help?" 
              className="input-field" 
            />
          </div>
          <div>
            <label className="text-sand/50 text-[10px] uppercase tracking-widest mb-1.5 block font-bold">Your Message</label>
            <textarea 
              required
              rows={4} 
              value={form.message}
              onChange={e => setForm({...form, message: e.target.value})}
              placeholder="Describe your request in detail..." 
              className="input-field resize-none" 
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-base font-semibold flex items-center justify-center gap-3"
          >
            {loading ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              'Send Luxury Request'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
