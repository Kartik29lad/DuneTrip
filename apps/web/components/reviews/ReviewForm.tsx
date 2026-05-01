'use client'

import { useState } from 'react'

interface ReviewFormProps {
  targetId?: string
  targetModel: 'Hotel' | 'Attraction' | 'Driver' | 'Site'
  onSuccess?: () => void
}

export default function ReviewForm({ targetId, targetModel, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [aspects, setAspects] = useState({
    cleanliness: 5,
    punctuality: 5,
    professionalism: 5,
    value: 5,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) return setMessage({ type: 'error', text: 'Please select a rating' })

    setIsSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          targetModel,
          rating,
          comment,
          aspects,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review')
      }

      setMessage({ type: 'success', text: data.message })
      setRating(0)
      setComment('')
      if (onSuccess) onSuccess()
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="glass-dark rounded-xl2 border border-gold/10 p-8 lg:p-12 space-y-10 animate-fadeUp">
      <div className="space-y-2">
        <h3 className="font-display text-3xl text-sand-light capitalize">Leave a Review</h3>
        <p className="text-sand/40 text-xs tracking-widest uppercase font-bold">Your feedback matters to our community</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Star Rating */}
        <div className="space-y-4">
          <p className="text-sand/60 text-sm font-medium">Overall Experience</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`text-3xl transition-all duration-300 transform hover:scale-110 ${
                  (hover || rating) >= star ? 'text-gold fill-gold' : 'text-gold/20'
                }`}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
              >
                <svg className="w-8 h-8" fill={ (hover || rating) >= star ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l2.07 6.36h6.704c.969 0 1.371 1.24.588 1.81l-5.423 3.93 2.07 6.36c.3.921-.755 1.688-1.54 1.118l-5.423-3.93-5.423 3.93c-.785.57-1.838-.197-1.539-1.118l2.07-6.36-5.423-3.93c-.783-.57-.38-1.81.588-1.81h6.704l2.07-6.36z" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Aspects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-y border-gold/5">
          {Object.entries(aspects).map(([key, val]) => (
            <div key={key} className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sand/50 text-xs uppercase tracking-widest font-bold">{key}</span>
                <span className="text-gold text-xs font-black">{val}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={val}
                onChange={(e) => setAspects({ ...aspects, [key]: parseInt(e.target.value) })}
                className="w-full accent-gold bg-gold/10 h-1 rounded-full cursor-pointer appearance-none"
              />
            </div>
          ))}
        </div>

        {/* Comment Area */}
        <div className="space-y-4">
          <label className="text-sand/60 text-sm font-medium">Your Thoughts</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your experience..."
            className="w-full bg-navy/50 border border-gold/10 rounded-xl p-6 text-sand placeholder:text-sand/20 focus:border-gold/30 focus:outline-none transition-all duration-300 min-h-[150px] text-sm leading-relaxed"
          />
        </div>

        {message && (
          <div className={`p-4 rounded-lg text-sm font-medium flex items-center gap-3 animate-fadeIn ${
            message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            <span>{message.type === 'success' ? '✓' : '⚠'}</span>
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-5 text-sm font-bold tracking-[0.3em] font-display disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
        >
          <span className="relative z-10">{isSubmitting ? 'SUBMITTING...' : 'SUBMIT VERIFIED REVIEW'}</span>
          <div className="absolute inset-0 bg-gold translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
        </button>

        <p className="text-center text-[10px] text-sand/20 uppercase tracking-widest font-black">
          🛡️ ANTI-FRAUD VALIDATION ACTIVE
        </p>
      </form>
    </div>
  )
}
