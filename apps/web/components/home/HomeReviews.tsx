'use client'

import { useState, useEffect, useCallback } from 'react'
import ReviewForm from '../reviews/ReviewForm'
import ReviewList from '../reviews/ReviewList'
import ScrollReveal from '../ui/ScrollReveal'

export default function HomeReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?targetModel=Site`)
      if (res.ok) {
        const data = await res.json()
        setReviews(data)
      }
    } catch (error) {
      console.error('Failed to fetch site reviews:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  return (
    <section id="testimonials" className="py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-24 scroll-mt-32">
      <div className="flex flex-col lg:flex-row justify-between items-end gap-12">
        <ScrollReveal className="space-y-6 lg:max-w-2xl text-center lg:text-left">
          <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Testimonials</p>
          <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">
            Our Guests' <span className="text-gold-gradient">Stories</span>
          </h2>
          <p className="text-sand/50 text-base lg:text-lg max-w-xl">
            Discover why global travelers trust DuneTrip for their luxury journeys across the Emirates.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn-primary px-10 py-5 text-xs font-black tracking-widest uppercase relative group overflow-hidden"
          >
            <span className="relative z-10">{showForm ? 'CLOSE FORM' : 'SHARE YOUR STORY'}</span>
            <div className="absolute inset-0 bg-gold translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
          </button>
        </ScrollReveal>
      </div>

      {showForm && (
        <div className="max-w-3xl mx-auto animate-fadeUp">
          <ReviewForm 
            targetModel="Site" 
            onSuccess={() => {
              setShowForm(false)
              fetchReviews()
            }} 
          />
        </div>
      )}

      <ScrollReveal className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {loading ? (
          <div className="col-span-full space-y-8 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-64 bg-gold/5 rounded-xl2 border border-gold/10" />
            ))}
          </div>
        ) : (
          <div className="col-span-full">
            <ReviewList reviews={reviews} />
          </div>
        )}
      </ScrollReveal>

      {!loading && reviews.length > 0 && (
         <div className="text-center pt-12">
            <p className="text-sand/20 text-[10px] uppercase tracking-[0.3em] font-black">
              Verified by Real Travelers • Security by DuneTrip
            </p>
         </div>
      )}
    </section>
  )
}
