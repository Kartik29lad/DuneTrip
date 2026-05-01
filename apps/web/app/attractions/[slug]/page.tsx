'use client'

import React, { useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useAttraction } from '@/hooks/useData'
import { SkeletonCard } from '@/components/ui/SkeletonLoader'
import KenBurnsHero from '@/components/ui/KenBurnsHero'
import EditorialTabNav from '@/components/ui/EditorialTabNav'
import EditorialSections from '@/components/ui/EditorialSections'
import AttractionInfo from '@/components/attractions/AttractionInfo'
import HotelMap from '@/components/hotels/HotelMap'
import ReviewSection from '@/components/reviews/ReviewSection'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'experience', label: 'Experience' },
  { id: 'practical', label: 'Practical Info' },
  { id: 'location', label: 'Location' },
  { id: 'reviews', label: 'Reviews' },
]

export default function AttractionDetailPage() {
  const { slug }                       = useParams() as { slug: string }
  const { attraction, loading, error } = useAttraction(slug)

  const memoizedTabs = useMemo(() => {
    const list = [...TABS]
    if (!attraction?.sections?.length) {
      return list.filter(t => t.id !== 'experience')
    }
    return list
  }, [attraction?.sections])

  if (loading) return (
    <div className="min-h-screen bg-navy pt-24 px-4 max-w-7xl mx-auto flex flex-col gap-12">
      <div className="h-[60vh] bg-navy-mid animate-pulse rounded-3xl" />
      <SkeletonCard />
    </div>
  )

  if (error || !attraction) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <p className="text-sand/50 mb-8 font-display text-2xl">{error ?? 'Attraction not found'}</p>
        <Link href="/attractions" className="btn-secondary px-8 py-3 translate-y-0 hover:-translate-y-1 transition-all">
          ← Back to Attractions
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy selection:bg-gold/30 selection:text-white">
      {/* 1. Cinematic Hero */}
      <KenBurnsHero 
        image={attraction.coverImage || ''} 
        title={attraction.name}
        subtitle={attraction.location.area}
        category={attraction.category}
        backLink={{ href: '/attractions', label: 'Back to Attractions' }}
        isFeatured={attraction.isFeatured}
      />

      {/* 2. Smart Navigation */}
      <EditorialTabNav tabs={memoizedTabs} />

      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-24 lg:py-32 space-y-48 lg:space-y-64">
        
        {/* 3. Overview Section */}
        <section id="overview" className="max-w-4xl scroll-mt-32">
          <div className="space-y-12">
            <div className="space-y-6">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em] animate-fadeIn">The Masterpiece</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight animate-fadeIn" style={{ animationDelay: '100ms' }}>
                {attraction.name}
              </h2>
            </div>
            <p className="text-prose drop-cap text-sand/80 animate-fadeIn" style={{ animationDelay: '200ms' }}>
              {attraction.description}
            </p>
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-12 border-t border-white/5 animate-fadeIn" style={{ animationDelay: '300ms' }}>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Category</p>
                <p className="text-gold text-lg font-display mt-1 capitalize">{attraction.category}</p>
              </div>
              {attraction.duration && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Duration</p>
                  <p className="text-sand text-lg tracking-luxury mt-1">{attraction.duration}</p>
                </div>
              )}
              {attraction.rating > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Guest Rating</p>
                  <p className="text-sand text-lg mt-1 tracking-luxury">{attraction.rating.toFixed(1)} / 5.0</p>
                </div>
              )}
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Pricing</p>
                <div className="flex flex-col">
                  {attraction.transferPrice && <span className="text-gold text-sm font-bold">Transfer: AED {attraction.transferPrice}</span>}
                  {attraction.admissionFee && <span className="text-sand/50 text-[10px] mt-0.5">Plus entry fees</span>}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Gallery Section */}
        {attraction.images.length > 0 && (
          <section id="gallery" className="scroll-mt-32">
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
              {attraction.images.map((img, i) => (
                <div 
                  key={i} 
                  className="relative group overflow-hidden rounded-[2rem] border border-white/5 shadow-2xl transition-all duration-700 hover:shadow-gold/10 breakout-image"
                >
                  <img 
                    src={img} 
                    alt={`${attraction.name} View ${i + 1}`} 
                    className="w-full h-auto object-cover transition-transform duration-[2s] group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-navy/20 group-hover:opacity-0 transition-opacity duration-1000" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Experience Section (Editorial Storytelling) */}
        {attraction.sections && attraction.sections.length > 0 && (
          <section id="experience" className="scroll-mt-32">
            <div className="space-y-24 mb-32 text-center lg:text-left">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Experience</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light capitalize max-w-3xl">What Makes it Remarkable</h2>
            </div>
            <EditorialSections sections={attraction.sections} />
          </section>
        )}

        {/* 6. Practical Info Section */}
        <section id="practical" className="scroll-mt-32">
          <AttractionInfo 
            admissionFee={attraction.admissionFee} 
            openingHours={attraction.openingHours} 
            tips={attraction.tips} 
            duration={attraction.duration}
          />
        </section>

        {/* 7. Location & Transfers */}
        <section id="location" className="scroll-mt-32 space-y-24 pb-24">
          <div className="flex flex-col lg:flex-row justify-between items-end gap-12">
            <div className="space-y-6 lg:w-1/2">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Journey</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">Location</h2>
              <p className="text-prose text-sand/60">
                Situated in the heart of {attraction.location.area}, {attraction.name} is a premier destination accessible via luxury transfer, private vehicle, or the Dubai Metro network.
              </p>
              <div className="pt-8 flex flex-col sm:flex-row gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Address</p>
                  <p className="text-sand text-sm lg:text-base leading-relaxed tracking-luxury">{attraction.location.address}</p>
                </div>
                 <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-sand/40">Distance from DXB</p>
                  <p className="text-sand text-sm lg:text-base leading-relaxed tracking-luxury">{attraction.distanceFromAirport} km</p>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-1/3">
              <div className="glass-gold p-10 rounded-[2.5rem] border border-gold/20 relative overflow-hidden group">
                <div className="relative z-10 space-y-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold text-center">Seamless Arrival</p>
                  <p className="font-display text-3xl lg:text-4xl text-sand text-center">Luxury Transfer</p>
                  <Link
                    href={`/transfers/book?type=airport_to_attraction&dest=${attraction._id}&destName=${encodeURIComponent(attraction.name)}&destAddress=${encodeURIComponent(attraction.location.address)}`}
                    className="btn-primary w-full text-center py-5 flex items-center justify-center gap-3 group"
                  >
                    <span>Request Transfer</span>
                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                  <p className="text-center text-[10px] text-sand/40 uppercase tracking-widest">Pricing from AED {attraction.transferPrice}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="h-[600px] w-full rounded-[2.5rem] overflow-hidden border border-white/5 relative shadow-inner-2xl">
            <HotelMap 
              hotelName={attraction.name}
              address={attraction.location.address}
              coordinates={attraction.location.coordinates}
              distanceFromAirport={attraction.distanceFromAirport}
            />
          </div>

          <ReviewSection targetId={attraction._id} targetModel="Attraction" />
        </section>

      </main>
    </div>
  )
}
