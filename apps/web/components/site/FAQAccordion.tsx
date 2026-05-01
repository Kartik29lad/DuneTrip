'use client'

import { useState } from 'react'

type FaqItem = {
  question?: string
  answer?: string
}

export default function FAQAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  if (!items.length) return null

  return (
    <div className="space-y-3">
      {items.map((faq, index) => {
        const isOpen = openIndex === index
        return (
          <div key={faq.question ?? index} className="rounded-2xl border border-gold/10 bg-navy/30">
            <button
              type="button"
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sand transition-colors hover:text-sand"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span className="font-semibold">{faq.question ?? 'Question'}</span>
              <span className="text-2xl font-light">{isOpen ? '-' : '+'}</span>
            </button>
            <div className={`px-5 pb-4 text-sand/70 text-sm ${isOpen ? 'block' : 'hidden'}`}>
              <p>{faq.answer ?? 'Answer coming soon.'}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
