import Link from 'next/link'
import React from 'react'
import { ClockIcon, CrownIcon, SparklesIcon, MapIcon, ShieldIcon, MessageSquareIcon } from '@/components/ui/Icons'

interface FeatureItem {
  icon: any
  title: string
  description: string
}

interface CTAAction {
  label: string
  href: string
}

interface WhyDuneTripProps {
  eyebrow?: string
  title?: string
  features?: FeatureItem[]
  ctaTitle?: string
  ctaSubtitle?: string
  primaryAction?: CTAAction
  secondaryAction?: CTAAction
}

const DEFAULT_FEATURES: FeatureItem[] = [
  { icon: ClockIcon, title: 'Pre-Scheduled Transfers', description: 'No last-minute scrambles. Book in advance and arrive on time, every time.' },
  { icon: CrownIcon, title: 'Luxury Fleet', description: 'Economy to Rolls-Royce. Every vehicle is clean, modern, and professionally maintained.' },
  { icon: SparklesIcon, title: 'AI Trip Planner', description: 'Let our AI generate a personalised Dubai itinerary tailored to your preferences.' },
  { icon: MapIcon, title: 'Route Transparency', description: 'See your exact route on Google Maps before you book. No surprises.' },
  { icon: ShieldIcon, title: 'Safe & Verified', description: 'All drivers are background-checked, licensed, and rated by real travellers.' },
  { icon: MessageSquareIcon, title: '24/7 Support', description: 'Our team is available around the clock to assist with any request.' },
]

export default function WhyDuneTrip({
  eyebrow = 'Why Choose Us',
  title = 'The Smarter Way to Travel Dubai',
  features = DEFAULT_FEATURES,
  ctaTitle = 'Ready to Experience Dubai in Style?',
  ctaSubtitle = 'Join thousands of travellers who trust DuneTrip for seamless, luxurious airport transfers across Dubai.',
  primaryAction = { label: 'Book a Transfer Now', href: '/transfers/book' },
  secondaryAction = { label: 'Plan My Trip with AI', href: '/trip-planner' },
}: WhyDuneTripProps) {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">{eyebrow}</p>
          <h2 className="font-display text-display-lg text-sand">{title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(feature => (
            <div key={feature.title} className="glass rounded-xl2 p-7 hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 group text-left">
              <div className="w-14 h-14 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold mb-5 group-hover:scale-110 transition-transform">
                {React.createElement(feature.icon, { size: 28 })}
              </div>
              <h3 className="font-display text-xl text-sand mb-2">{feature.title}</h3>
              <p className="text-sand/50 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 glass-dark rounded-xl3 p-8 lg:p-12 border-gold/20 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-desert-radial opacity-60" />
          <div className="relative z-10">
            <h2 className="font-display text-display-md text-sand mb-4">{ctaTitle}</h2>
            <p className="text-sand/50 mb-8 max-w-lg mx-auto">
              {ctaSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={primaryAction.href} className="btn-primary px-8 py-3.5 text-base">
                {primaryAction.label}
              </Link>
              <Link href={secondaryAction.href} className="btn-secondary px-8 py-3.5 text-base">
                {secondaryAction.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
