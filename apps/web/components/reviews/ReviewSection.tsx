'use client'

import { useState, useEffect, useCallback } from 'react'
import ReviewForm from './ReviewForm'
import ReviewList from './ReviewList'
import ScrollReveal from '../ui/ScrollReveal'

interface ReviewSectionProps {
  targetId: string
  targetModel: 'Hotel' | 'Attraction' | 'Driver'
}

export default function ReviewSection({ targetId, targetModel }: ReviewSectionProps) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?targetId=${targetId}`)
      if (res.ok) {
        const data = await res.json()
        setReviews(data)
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error)
    } finally {
      setLoading(false)
    }
  }, [targetId])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  return (
    <section id="reviews" className="scroll-mt-32 space-y-24">
      {/* Section Header */}
      <ScrollReveal>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px w-12 bg-gold/30" />
            <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Guest Experiences</p>
          </div>
          <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">
            Authentic <span className="text-gold-gradient">Perspectives</span>
          </h2>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 lg:gap-24">
        {/* Review List - Occupies 3 columns */}
        <div className="lg:col-span-3">
          <ScrollReveal>
            {loading ? (
              <div className="space-y-8 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-48 bg-gold/5 rounded-xl2 border border-gold/10" />
                ))}
              </div>
            ) : (
              <ReviewList reviews={reviews} />
            )}
          </ScrollReveal>
        </div>

        {/* Review Form - Occupies 2 columns, sticky on desktop */}
        <div className="lg:col-span-2">
          <div className="sticky top-32">
            <ScrollReveal delay={200}>
              <ReviewForm 
                targetId={targetId} 
                targetModel={targetModel} 
                onSuccess={fetchReviews} 
              />
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
