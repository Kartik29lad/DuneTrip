'use client'

import { useMemo, useState } from 'react'
import FAQAccordion from '@/components/site/FAQAccordion'

export type HelpFaqSection = {
  id: string
  title?: string
  faqs: Array<{ question?: string; answer?: string }>
}

const CATEGORIES = [
  { label: 'Booking', keyword: 'booking' },
  { label: 'Child seats', keyword: 'child' },
  { label: 'Payments', keyword: 'payment' },
  { label: 'Cancellations', keyword: 'cancel' },
]

type HelpFAQSearchProps = {
  sections: HelpFaqSection[]
}

export default function HelpFAQSearch({ sections }: HelpFAQSearchProps) {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const faqItems = useMemo(
    () =>
      sections.flatMap(section =>
        section.faqs.map(faq => ({
          ...faq,
          sectionId: section.id,
          sectionTitle: section.title,
        }))
      ),
    [sections]
  )

  const normalizedQuery = query.trim().toLowerCase()
  const filteredFaqs = useMemo(() => {
    return faqItems.filter(faq => {
      const content = `${faq.question ?? ''} ${faq.answer ?? ''} ${faq.sectionTitle ?? ''}`.toLowerCase()
      if (activeCategory && !content.includes(activeCategory)) {
        return false
      }
      if (normalizedQuery && !content.includes(normalizedQuery)) {
        return false
      }
      return true
    })
  }, [faqItems, activeCategory, normalizedQuery])

  const suggestions = filteredFaqs.length === 0 && normalizedQuery ? (
    <p className="text-sand/60 text-sm">
      No matches for &ldquo;{query}&rdquo;. Try another keyword or explore the highlighted topics above.
    </p>
  ) : null

  return (
    <section className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold/70">Need answers fast?</p>
        <h2 className="font-display text-3xl text-sand mt-2">Search the Help Center</h2>
        <p className="text-sand/60 text-sm mt-1">
          Filter FAQs, contact concierge, or see the latest support notices in one place.
        </p>
      </div>
      <div className="flex flex-col gap-3 md:flex-row">
        <label className="flex-1">
          <span className="sr-only">Search help topics</span>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search for booking, child seats, payment scenarios…"
            className="w-full rounded-2xl border border-gold/20 bg-navy/40 px-4 py-3 text-sm text-sand placeholder:text-sand/50 focus:border-gold focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(category => {
            const isActive = activeCategory === category.keyword
            return (
              <button
                type="button"
                key={category.keyword}
                onClick={() =>
                  setActiveCategory(prev =>
                    prev === category.keyword ? null : category.keyword
                  )
                }
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] transition ${
                  isActive
                    ? 'bg-gold text-navy'
                    : 'border border-gold/30 text-sand hover:border-gold/60'
                }`}
              >
                {category.label}
              </button>
            )
          })}
        </div>
      </div>
      <p className="text-sand/60 text-xs uppercase tracking-[0.4em]">
        Showing {filteredFaqs.length} answer{filteredFaqs.length === 1 ? '' : 's'}
      </p>
      {suggestions}
      <FAQAccordion items={filteredFaqs} />
    </section>
  )
}
