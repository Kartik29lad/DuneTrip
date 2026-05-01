'use client'

import { useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { SelectField } from '@dunetrip/ui'

interface TripDay {
  day: number
  title: string
  activities: {
    time: string
    activity: string
    location: string
    tip?: string
    transferNeeded?: boolean
  }[]
}

interface TripPlan {
  title: string
  overview: string
  days: TripDay[]
  travelTips: string[]
  bestTimeToVisit: string
}

const FALLBACK_INTERESTS = ['Luxury', 'Adventure', 'Culture', 'Shopping', 'Beach', 'Food & Dining', 'Family', 'Nightlife', 'Architecture', 'Desert']
const FALLBACK_BUDGETS = ['Budget', 'Mid-range', 'Luxury', 'Ultra-Luxury']
const FALLBACK_DURATIONS = ['2 days', '3 days', '4 days', '5 days', '7 days', '10 days']

export default function TripPlannerForm({
  plannerConfig,
}: {
  plannerConfig?: {
    interests?: string[]
    budgets?: string[]
    durations?: string[]
    travelerOptions?: string[]
  }
}) {
  const [interests, setInterests] = useState<string[]>([])
  const [budget, setBudget] = useState('Luxury')
  const [duration, setDuration] = useState('5 days')
  const [travelers, setTravelers] = useState('2 adults')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<TripPlan | null>(null)
  const [error, setError] = useState('')
  const [config] = useState({
    interests: plannerConfig?.interests?.length ? plannerConfig.interests : FALLBACK_INTERESTS,
    budgets: plannerConfig?.budgets?.length ? plannerConfig.budgets : FALLBACK_BUDGETS,
    durations: plannerConfig?.durations?.length ? plannerConfig.durations : FALLBACK_DURATIONS,
    travelerOptions: plannerConfig?.travelerOptions?.length
      ? plannerConfig.travelerOptions
      : ['Solo', '2 adults', 'Family', 'Group of friends', 'Business'],
  })

  function toggleInterest(interest: string) {
    setInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    )
  }

  async function generate() {
    if (interests.length === 0) {
      setError('Please select at least one interest')
      return
    }

    setLoading(true)
    setError('')
    setPlan(null)

    try {
      const res = await api.post<{ success: boolean; data: TripPlan }>(
        '/api/trip-planner/generate',
        { interests, budget, duration, travelers, notes }
      )
      setPlan(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 py-12">
      <div className="text-center space-y-2">
        <div className="glass inline-flex items-center gap-2.5 px-5 py-2 rounded-full border-gold/30 mb-5">
          <span className="text-gold text-lg">✨</span>
          <span className="text-gold/90 text-sm font-medium">Powered by OpenAI</span>
        </div>
        <h1 className="font-display text-display-lg text-sand">
          AI <span className="text-gold-gradient">Trip Planner</span>
        </h1>
        <p className="text-sand/50 mt-3 max-w-xl mx-auto">
          Tell us your preferences and our AI will craft a personalised Dubai itinerary — complete with transfers, hotels, and must-see attractions.
        </p>
      </div>

      {!plan && (
        <div className="glass-dark rounded-xl3 border border-gold/15 p-6 lg:p-8 shadow-deep animate-fadeUp">
          <div className="mb-7">
            <label className="text-sand/50 text-xs uppercase tracking-wider mb-3 block">
              What interests you? <span className="text-gold">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {config.interests.map(item => (
                <button
                  key={item}
                  onClick={() => toggleInterest(item)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    interests.includes(item)
                      ? 'bg-gold text-navy font-semibold shadow-gold'
                      : 'glass text-sand/60 hover:text-sand hover:border-gold/30'
                  }`}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
            <SelectField
              label="Duration"
              value={duration}
              onChange={e => setDuration(e.target.value)}
              options={config.durations.map(option => ({ value: option, label: option }))}
            />
            <SelectField
              label="Budget Level"
              value={budget}
              onChange={e => setBudget(e.target.value)}
              options={config.budgets.map(option => ({ value: option, label: option }))}
            />
            <SelectField
              label="Travelers"
              value={travelers}
              onChange={e => setTravelers(e.target.value)}
              options={config.travelerOptions.map(option => ({ value: option, label: option }))}
            />
          </div>

          <div className="mb-6">
            <label className="text-sand/50 text-xs uppercase tracking-wider mb-2 block">Special Requests (optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Celebrating honeymoon, travelling with elderly parents, interested in halal dining…"
              className="input-field resize-none"
            />
          </div>

          {error && (
            <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={generate}
            disabled={loading}
            className="btn-primary w-full py-4 text-base font-semibold flex items-center justify-center gap-3 disabled:opacity-60"
          >
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Crafting your Dubai itinerary…
              </>
            ) : (
              <>
                <span>✨</span>
                Generate My Dubai Itinerary
              </>
            )}
          </button>
        </div>
      )}

      {loading && (
        <div className="mt-8 glass rounded-xl2 p-10 text-center border border-gold/15">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gold/10 flex items-center justify-center text-3xl animate-float">✨</div>
          <p className="font-display text-2xl text-sand mb-2">Crafting Your Perfect Itinerary</p>
          <p className="text-sand/50 text-sm">Our AI is researching Dubai's best experiences for you…</p>
          <div className="flex justify-center gap-1.5 mt-6">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-gold/50 animate-pulse" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
          </div>
        </div>
      )}

      {plan && !loading && (
        <div className="space-y-6 animate-fadeUp">
          <div className="glass-dark rounded-xl3 border border-gold/25 p-7 shadow-gold">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-1">Your AI-Generated Itinerary</p>
                <h2 className="font-display text-3xl text-sand">{plan.title}</h2>
              </div>
              <button
                onClick={() => setPlan(null)}
                className="btn-secondary text-sm py-2 px-4 flex-shrink-0"
              >
                Regenerate
              </button>
            </div>
            <p className="text-sand/70 leading-relaxed">{plan.overview}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-sand/50">
              <span>🗓 {duration}</span>
              <span>🧑‍🤝‍🧑 {travelers}</span>
              <span>💰 {budget}</span>
              {plan.bestTimeToVisit && <span>🌤 Best time: {plan.bestTimeToVisit}</span>}
            </div>
          </div>

          {plan.days?.map(day => (
            <div key={day.day} className="glass rounded-xl2 border border-gold/15 overflow-hidden">
              <div className="bg-gold/8 border-b border-gold/15 px-6 py-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
                  <span className="text-gold font-bold text-sm">{day.day}</span>
                </div>
                <h3 className="font-display text-xl text-sand">{day.title}</h3>
              </div>
              <div className="p-6 space-y-4">
                {day.activities?.map((activity, index) => (
                  <div key={`${day.day}-${index}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-gold mt-1.5 flex-shrink-0" />
                      {index < day.activities.length - 1 && <div className="w-px h-full bg-gold/15 mt-1" />}
                    </div>
                    <div className="pb-4 flex-1">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <span className="text-gold/70 text-xs font-semibold">{activity.time}</span>
                          <p className="text-sand font-medium mt-0.5">{activity.activity}</p>
                        </div>
                        {activity.transferNeeded && (
                          <Link
                            href="/transfers/book"
                            className="flex-shrink-0 bg-gold/10 border border-gold/30 text-gold text-xs px-3 py-1 rounded-full hover:bg-gold/20 transition"
                          >
                            Book Transfer
                          </Link>
                        )}
                      </div>
                      <p className="text-sand/50 text-sm">📍 {activity.location}</p>
                      {activity.tip ? (
                        <p className="text-sand/40 text-xs mt-1.5 italic">💡 {activity.tip}</p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {plan.travelTips?.length ? (
            <div className="glass rounded-xl2 border border-gold/20 bg-gold/5 p-7">
              <h3 className="font-display text-xl text-gold mb-4">✨ Travel Tips</h3>
              <ul className="space-y-2">
                {plan.travelTips.map((tip, index) => (
                  <li key={`${tip}-${index}`} className="flex items-start gap-2.5 text-sand/70 text-sm">
                    <span className="text-gold/60 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/transfers/book" className="btn-primary flex-1 text-center py-3.5">
              Book Airport Transfer
            </Link>
            <Link href="/hotels" className="btn-secondary flex-1 text-center py-3.5">
              Browse Hotels
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
