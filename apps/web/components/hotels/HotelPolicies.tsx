'use client'

import React, { useState } from 'react'

interface PolicyItem {
  title: string
  content: string
  isVisible?: boolean
  sortOrder?: number
}

interface Props {
  policies: PolicyItem[]
}

const POLICY_ICONS: Record<string, React.ReactNode> = {
  'Check-in': <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>,
  'Check-out': <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  'Children': <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  'Pets': <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
  'Cancellation': <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
}

export default function HotelPolicies({ policies }: Props) {
  const [openPolicy, setOpenPolicy] = useState<number | null>(null)

  const visiblePolicies = (policies || [])
    .filter(p => p.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

  if (visiblePolicies.length === 0) return null

  const getPolicyIcon = (title: string) => {
    const key = Object.keys(POLICY_ICONS).find(k => title.toLowerCase().includes(k.toLowerCase()))
    return key ? POLICY_ICONS[key] : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  }

  return (
    <div id="policies" className="space-y-8">
      <div className="flex items-center gap-6">
        <h2 className="font-display text-4xl text-sand-light tracking-wide whitespace-nowrap">Hotel Policies</h2>
        <div className="w-full h-px bg-gold/10" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visiblePolicies.map((policy, index) => (
          <div 
            key={index} 
            className="group relative cursor-pointer"
            onClick={() => setOpenPolicy(openPolicy === index ? null : index)}
          >
            <div className={`p-6 rounded-2xl border transition-all duration-500 overflow-hidden ${
              openPolicy === index 
                ? 'bg-gold/5 border-gold/30 shadow-gold-sm' 
                : 'bg-white/[0.02] border-white/5 hover:border-gold/20'
            }`}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`transition-colors duration-500 ${openPolicy === index ? 'text-gold' : 'text-sand/30'}`}>
                    {getPolicyIcon(policy.title)}
                  </div>
                  <h3 className={`text-[10px] font-black tracking-[0.25em] uppercase whitespace-nowrap ${
                    openPolicy === index ? 'text-gold' : 'text-sand/50'
                  }`}>
                    {policy.title}
                  </h3>
                </div>
                <span className={`text-gold transition-all duration-500 p-2 rounded-full ${
                  openPolicy === index ? 'rotate-180 bg-gold/10' : 'bg-white/5 opacity-0 group-hover:opacity-100'
                }`}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </span>
              </div>
              <div className={`overflow-hidden transition-all duration-700 ease-in-out ${
                openPolicy === index ? 'max-h-[500px] opacity-100 mt-6' : 'max-h-0 opacity-0'
              }`}>
                <p className="text-prose text-sm border-t border-white/5 pt-4">
                  {policy.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
