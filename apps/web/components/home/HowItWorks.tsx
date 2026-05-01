import React from 'react'
import { CalendarIcon, ClockIcon, ShieldIcon, SparklesIcon, PlaneIcon } from '@/components/ui/Icons'

interface StepItem {
  step: string
  icon: any
  title: string
  description: string
}

interface HowItWorksProps {
  eyebrow?: string
  title?: string
  steps?: StepItem[]
}

const DEFAULT_STEPS: StepItem[] = [
  {
    step: '01',
    icon: CalendarIcon,
    title: 'Choose Your Transfer',
    description: 'Select airport pickup, drop-off, or attraction transfer. Pick your vehicle class and date.',
  },
  {
    step: '02',
    icon: SparklesIcon,
    title: 'Get Instant Price',
    description: 'Transparent pricing with no hidden fees. See the full breakdown before you confirm.',
  },
  {
    step: '03',
    icon: ShieldIcon,
    title: 'Confirm & Relax',
    description: 'Receive your booking reference instantly. Your driver will be assigned and confirmed.',
  },
  {
    step: '04',
    icon: PlaneIcon,
    title: 'Enjoy the Ride',
    description: 'Your professional driver meets you at the exact time and location. Arrive in style.',
  },
]

export default function HowItWorks({
  eyebrow = 'Simple Process',
  title = 'How DuneTrip Works',
  steps = DEFAULT_STEPS,
}: HowItWorksProps) {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-navy-light/40" />
      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">{eyebrow}</p>
          <h2 className="font-display text-display-lg text-sand">{title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((stepItem, index) => (
            <div key={stepItem.step} className="relative group">
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] right-0 h-px bg-gradient-to-r from-gold/30 to-transparent z-0" />
              )}

              <div className="glass rounded-xl2 p-6 hover:border-gold/40 transition-all duration-300 hover:-translate-y-1 relative z-10">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold flex-shrink-0">
                    {React.createElement(stepItem.icon, { size: 24 })}
                  </div>
                  <span className="font-display text-3xl text-gold/20 font-bold mt-1">{stepItem.step}</span>
                </div>
                <h3 className="font-display text-lg text-sand mb-2">{stepItem.title}</h3>
                <p className="text-sand/50 text-sm leading-relaxed">{stepItem.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
