'use client'

import { useState } from 'react'

interface FAQItem {
  question: string
  answer: string
  isVisible?: boolean
  sortOrder?: number
}

interface Props {
  faq: FAQItem[]
}

export default function HotelFAQ({ faq }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const visibleFaq = (faq || [])
    .filter(item => item.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

  if (visibleFaq.length === 0) return null

  return (
    <div id="faq" className="space-y-8">
      <div className="flex items-center gap-6">
        <h2 className="font-display text-4xl text-sand-light tracking-wide whitespace-nowrap">Frequently Asked Questions</h2>
        <div className="w-full h-px bg-gold/10" />
      </div>

      <div className="space-y-4">
        {visibleFaq.map((item, index) => (
          <div key={index} className={`rounded-2xl border transition-all duration-500 overflow-hidden ${
            openIndex === index ? 'bg-gold/5 border-gold/20' : 'bg-white/[0.02] border-white/5 hover:border-gold/10'
          }`}>
            <button 
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between text-left p-6 group focus:outline-none"
            >
              <span className={`text-lg font-medium transition-colors ${
                openIndex === index ? 'text-gold' : 'text-sand/80 group-hover:text-sand'
              }`}>
                {item.question}
              </span>
              <span className={`text-gold transition-all duration-500 p-2 rounded-full ${
                openIndex === index ? 'rotate-180 bg-gold/10 scale-110' : 'bg-white/5'
              }`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </span>
            </button>
            <div className={`overflow-hidden transition-all duration-700 ease-in-out ${
              openIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="px-6 pb-6 pt-2">
                <p className="text-prose border-t border-gold/10 pt-4">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
