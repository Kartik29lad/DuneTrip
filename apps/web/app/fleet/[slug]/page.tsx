'use client'

import React, { useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useVehicle } from '@/hooks/useData'
import { SkeletonCard } from '@/components/ui/SkeletonLoader'
import KenBurnsHero from '@/components/ui/KenBurnsHero'
import EditorialTabNav from '@/components/ui/EditorialTabNav'
import EditorialSections from '@/components/ui/EditorialSections'
import { User, Briefcase, Info, BadgeCheck, ShieldCheck, Star } from 'lucide-react'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'features', label: 'Features' },
  { id: 'experience', label: 'The Experience' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'gallery', label: 'Gallery' },
]

export default function FleetDetailPage() {
  const { slug: id }           = useParams() as { slug: string }
  const { vehicle, loading, error } = useVehicle(id)

  const rideType = vehicle?.rideTypeId

  const memoizedTabs = useMemo(() => {
    const list = [...TABS]
    if (!rideType?.sections?.length) {
      return list.filter(t => t.id !== 'experience')
    }
    return list
  }, [rideType?.sections])

  if (loading) return (
    <div className="min-h-screen bg-navy pt-24 px-4 max-w-7xl mx-auto flex flex-col gap-12">
      <div className="h-[60vh] bg-navy-mid animate-pulse rounded-[2.5rem]" />
      <SkeletonCard />
    </div>
  )

  if (error || !rideType) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <p className="text-sand/50 mb-8 font-display text-2xl">{error ?? 'Vehicle category not found'}</p>
        <Link href="/fleet" className="btn-secondary px-8 py-3 translate-y-0 hover:-translate-y-1 transition-all">
          ← Back to Fleet
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy selection:bg-gold/30 selection:text-white">
      {/* 1. Cinematic Hero */}
      <KenBurnsHero 
        image={vehicle.images?.[0] || rideType?.coverImage || ''} 
        title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        subtitle={rideType?.name || 'Luxury Transfer'}
        category="Professional Fleet"
        backLink={{ href: 'back', label: 'Back to Fleet' }}
        isFeatured={vehicle.isActive}
      />

      {/* 2. Smart Navigation */}
      <EditorialTabNav tabs={memoizedTabs} />

      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-24 lg:py-32 space-y-48 lg:space-y-64">
        
        {/* 3. Overview Section */}
        <section id="overview" className="scroll-mt-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-6">
                <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em] animate-fadeIn">The Standard</p>
                <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight animate-fadeIn" style={{ animationDelay: '100ms' }}>
                  {vehicle.make} {vehicle.model}
                </h2>
                <div className="w-20 h-px bg-gold/30" />
              </div>
              <p className="text-prose drop-cap text-sand/80 animate-fadeIn" style={{ animationDelay: '200ms' }}>
                {rideType?.description || 'The absolute benchmark in private travel, delivering uncompromising comfort and reliability for every journey.'}
              </p>
              
              {/* Capacity Metrics */}
              <div className="flex gap-12 pt-8 border-t border-white/5 animate-fadeIn" style={{ animationDelay: '300ms' }}>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 text-gold">
                    <User className="w-6 h-6" />
                    <span className="font-display text-3xl">{rideType.passengerCapacity}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-sand/40">Passengers</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 text-gold">
                    <Briefcase className="w-6 h-6" />
                    <span className="font-display text-3xl">{rideType.luggageCapacity}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-sand/40">Large Bags</span>
                </div>
              </div>
            </div>

            <div className="relative group rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl breakout-image lg:translate-x-12">
               <img 
                 src={vehicle.images?.[0] || rideType?.images?.[0] || rideType?.coverImage} 
                 alt={`${vehicle.make} ${vehicle.model}`} 
                 className="w-full h-auto object-cover transition-transform duration-[2s] group-hover:scale-105"
               />
               <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-navy to-transparent">
                  <p className="text-sand-light font-display text-2xl italic">"The definitive standard for professional transit."</p>
               </div>
            </div>
          </div>

          {/* Technical Specifications Grid */}
          {vehicle.specifications && Object.keys(vehicle.specifications).length > 0 && (
            <div className="mt-32 pt-24 border-t border-white/5">
              <div className="mb-16">
                <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Engineering</p>
                <h3 className="font-display text-4xl text-sand-light">Technical Specifications</h3>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {Object.entries(vehicle.specifications).map(([key, value], i) => (
                  <div key={i} className="p-8 glass-dark rounded-2xl border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-sand/30 mb-2">{key}</p>
                    <p className="text-sand-light font-display text-xl">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 4. Features & Amenities Section */}
        <section id="features" className="scroll-mt-32">
           <div className="space-y-16 mb-24">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Fleet Standard</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">Amenities & Interior</h2>
              <div className="w-24 h-px bg-gold/50" />
            </div>
            
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[...(vehicle.amenities || []), ...(vehicle.interiorFeatures || [])].map((feature, i) => (
              <div key={i} className="flex items-start gap-5 p-8 glass-dark rounded-[2rem] border border-white/5 transition-all duration-500 hover:border-gold/20 hover:bg-gold/10">
                <BadgeCheck className="w-6 h-6 text-gold mt-1 flex-shrink-0" />
                <span className="text-sand-light font-medium tracking-tight whitespace-pre-wrap">{feature}</span>
              </div>
            ))}
            <div className="flex items-start gap-5 p-8 glass-gold rounded-[2rem] border border-gold/20 flex-col justify-between">
              <Star className="w-8 h-8 text-gold fill-current" />
              <div className="space-y-2">
                <p className="text-sand text-xs font-black uppercase tracking-widest">Selected</p>
                <p className="text-sand-light font-display text-xl leading-tight">Professional DuneTrip Chauffeur</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Experience Section (Editorial Storytelling) */}
        {rideType.sections && rideType.sections.length > 0 && (
          <section id="experience" className="scroll-mt-32">
            <div className="space-y-16 mb-24 max-w-2xl">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Atmosphere</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">The Cabin Experience</h2>
              <div className="w-24 h-px bg-gold/50" />
            </div>
            <EditorialSections sections={rideType.sections} />
          </section>
        )}

        {/* 6. Pricing Section */}
        <section id="pricing" className="scroll-mt-32">
          <div className="glass-gold p-12 lg:p-20 rounded-[3rem] border border-gold/20 relative overflow-hidden group">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Transparency</p>
                  <h2 className="font-display text-4xl lg:text-6xl text-sand leading-tight">Premium Pricing</h2>
                </div>
                <p className="text-sand/60 font-light leading-relaxed">
                  Our rates are all-inclusive, covering fuel, insurance, and professional chauffeur fees. No hidden surcharges, only absolute excellence.
                </p>
                <div className="flex items-center gap-4 text-gold">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Full Insurance Coverage</span>
                </div>
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { label: 'Base Rate', value: rideType?.pricingRule?.basePrice, unit: '/ journey' },
                  { label: 'Hourly Rate', value: rideType?.pricingRule?.minimumPrice, unit: '/ 4 hours' },
                  { label: 'Per KM', value: rideType?.pricingRule?.pricePerKm, unit: '/ km' },
                  { label: 'Airport Surcharge', value: rideType?.pricingRule?.airportSurcharge || 0, unit: 'incl.' },
                ].map((item, i) => (
                  <div key={i} className="p-10 border border-white/5 rounded-2xl bg-navy/40 group-hover:bg-navy/60 transition-all duration-700">
                    <p className="text-[9px] font-black uppercase tracking-widest text-sand/40 mb-4">{item.label}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sand text-3xl font-display font-bold">AED {item.value || '—'}</span>
                      <span className="text-sand/30 text-[10px] font-bold uppercase">{item.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Background Texture */}
            <div className="absolute top-0 right-0 p-20 opacity-5 -scale-x-100">
               <Info className="w-64 h-64 text-gold" />
            </div>
          </div>
          
          <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-12 p-12 bg-white/5 rounded-[2.5rem] border border-white/5">
            <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center text-2xl">✨</div>
              <p className="text-sand/60 text-lg max-w-md font-light">Ready to experience the world’s most refined private transportation?</p>
            </div>
            <Link
              href="/transfers/book"
              className="btn-primary px-16 py-6 group flex items-center gap-4"
            >
              <span className="font-black text-[10px] tracking-widest uppercase">Request Booking</span>
              <div className="w-1.5 h-1.5 rounded-full bg-navy group-hover:scale-150 transition-all duration-500" />
            </Link>
          </div>
        </section>

        {/* 7. Gallery Section */}
        {vehicle.images?.length > 1 && (
          <section id="gallery" className="scroll-mt-32">
             <div className="space-y-16 mb-24">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Visual Showcase</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light capitalize max-w-3xl">Exterior & Interior</h2>
            </div>
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
              {vehicle.images.slice(1).map((img, i) => (
                <div 
                  key={i} 
                  className="relative group overflow-hidden rounded-[2rem] border border-white/5 shadow-2xl transition-all duration-700 hover:shadow-gold/10 breakout-image"
                >
                  <img 
                    src={img} 
                    alt={`${vehicle.make} ${vehicle.model} Detail ${i + 1}`} 
                    className="w-full h-auto object-cover transition-transform duration-[2s] group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-navy/20 group-hover:opacity-0 transition-opacity duration-1000" />
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  )
}
