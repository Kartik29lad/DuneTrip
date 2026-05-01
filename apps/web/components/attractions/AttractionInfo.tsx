'use client'

import React from 'react'

interface Props {
  admissionFee?: { adult?: number; child?: number; currency: string }
  openingHours?: Record<string, string>
  tips?: string
  duration?: string
}

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']

export default function AttractionInfo({ admissionFee, openingHours, tips, duration }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
      {/* Left: Opening Hours & Fees */}
      <div className="space-y-12">
        {openingHours && (
          <div className="space-y-8 animate-fadeIn" style={{ animationDelay: '200ms' }}>
            <div>
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em] mb-4">Planning Your Visit</p>
              <h3 className="font-display text-4xl text-sand-light">Opening Hours</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
              {DAYS.map(day => {
                const hours = openingHours[day]
                return (
                  <div key={day} className="flex items-center justify-between py-3 border-b border-white/5">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-sand/40">{day}</span>
                    <span className={`text-sm tracking-luxury ${hours === 'Closed' ? 'text-red-400/60' : 'text-sand/80'}`}>
                      {hours ?? '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {admissionFee && (
          <div className="space-y-8 animate-fadeIn" style={{ animationDelay: '400ms' }}>
            <h3 className="font-display text-4xl text-sand-light">Admission</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="glass-dark p-6 rounded-2xl border border-gold/10 hover:border-gold/30 transition-colors duration-500">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold mb-2">Adult Admission</p>
                <p className="font-display text-3xl text-sand">
                  {admissionFee.adult === 0 ? 'Free' : `${admissionFee.currency} ${admissionFee.adult}`}
                </p>
              </div>
              {admissionFee.child !== undefined && (
                <div className="glass-dark p-6 rounded-2xl border border-gold/10 hover:border-gold/30 transition-colors duration-500">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold mb-2">Child Admission</p>
                  <p className="font-display text-3xl text-sand">
                    {admissionFee.child === 0 ? 'Free' : `${admissionFee.currency} ${admissionFee.child}`}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right: Tips & Duration */}
      <div className="space-y-12">
        {tips && (
          <div className="glass-gold p-10 rounded-[2.5rem] border border-gold/20 space-y-6 relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-gold/5 rounded-full blur-3xl group-hover:bg-gold/10 transition-all duration-1000" />
            <div className="relative z-10 space-y-6">
              <div>
                <span className="inline-block p-3 rounded-xl bg-gold/10 text-gold mb-6">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <h3 className="font-display text-4xl text-sand-light">Insider Tips</h3>
              </div>
              <div 
                className="text-prose text-sand/70 leading-relaxed text-sm lg:text-base selection:bg-gold/30"
                dangerouslySetInnerHTML={{ __html: tips.replace(/\n/g, '<br />') }}
              />
            </div>
          </div>
        )}

        {duration && (
          <div className="flex items-center gap-6 p-8 rounded-3xl bg-white/[0.02] border border-white/5">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-navy-mid text-gold">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Suggested Duration</p>
              <p className="text-sand text-lg tracking-luxury">{duration}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
