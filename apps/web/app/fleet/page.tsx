'use client'

import React from 'react'
import Link from 'next/link'
import { useVehicles, Vehicle } from '@/hooks/useData'
import { SkeletonCard } from '@/components/ui/SkeletonLoader'
import { User, Briefcase, ChevronRight, Star } from 'lucide-react'

export default function FleetPage() {
  const { data: vehicles, loading, error } = useVehicles()

  if (loading) return (
    <div className="min-h-screen bg-navy pt-32 px-6 max-w-7xl mx-auto">
      <div className="space-y-4 mb-16">
        <div className="h-4 w-32 bg-navy-mid animate-pulse rounded" />
        <div className="h-12 w-64 bg-navy-mid animate-pulse rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <p className="text-sand/50 font-display text-xl">{error}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy selection:bg-gold/30 selection:text-white pb-32">
      {/* Cinematic Header */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2000&auto=format&fit=crop" 
            alt="Luxury Fleet" 
            className="w-full h-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/20 to-navy" />
        </div>
        
        <div className="relative z-10 text-center space-y-8 px-6 max-w-4xl">
          <div className="space-y-4">
            <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em] animate-fadeIn">The Masterpiece Collection</p>
            <h1 className="font-display text-6xl lg:text-8xl text-sand-light leading-tight animate-fadeIn" style={{ animationDelay: '100ms' }}>
              The Fleet
            </h1>
          </div>
          <p className="text-sand/60 text-lg lg:text-xl font-light tracking-wide max-w-2xl mx-auto animate-fadeIn" style={{ animationDelay: '200ms' }}>
            Experience the pinnacle of Arabian hospitality with our curated selection of world-class vehicles. From discrete sedans to panoramic SUVs.
          </p>
        </div>
      </section>

      {/* Fleet Grid */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 -mt-20 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
          {vehicles.map((vehicle, index) => (
            <Link 
              href={`/fleet/${vehicle._id}`} 
              key={vehicle._id}
              className="group relative flex flex-col bg-navy-mid/30 backdrop-blur-md rounded-[2.5rem] border border-white/5 overflow-hidden transition-all duration-700 hover:shadow-gold/10 hover:-translate-y-2"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Image Layer */}
              <div className="relative h-72 lg:h-80 overflow-hidden">
                <img 
                  src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800&auto=format&fit=crop'} 
                  alt={`${vehicle.make} ${vehicle.model}`}
                  className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-transparent" />
                
                {/* Popular Badge */}
                {vehicle.isActive && (
                  <div className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-gold/90 backdrop-blur-md text-navy text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                    <Star className="w-3 h-3 fill-current" />
                    <span>{vehicle.rideTypeId?.name || 'Luxury Category'}</span>
                  </div>
                )}
              </div>

              {/* Content Layer */}
              <div className="p-10 flex-1 flex flex-col justify-between space-y-8">
                <div className="space-y-4">
                  <h3 className="font-display text-2xl lg:text-3xl text-sand-light capitalize">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <p className="text-sand/40 text-sm line-clamp-2 leading-relaxed font-light">
                    {vehicle.rideTypeId?.description || 'Professional chauffeur service with absolute excellence.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gold/60" />
                      <span className="text-sand text-xs font-bold">{vehicle.passengerCapacity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-gold/60" />
                      <span className="text-sand text-xs font-bold">{vehicle.luggageCapacity}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gold group-hover:gap-4 transition-all duration-500">
                    <span className="text-[10px] font-black uppercase tracking-widest">Detail</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Brand Promise Section */}
        <section className="mt-48 py-24 border-t border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 text-center lg:text-left">
            {[
              { 
                title: 'Professional Chauffeurs', 
                desc: 'Highly trained professionals with deep knowledge of Dubai’s landscape.',
                icon: '🎩'
              },
              { 
                title: 'Wait & Meet Support', 
                desc: 'Complimentary meet and greet service at all major airports and hotels.',
                icon: '🕰️'
              },
              { 
                title: 'Unified Excellence', 
                desc: 'Real-time tracking and 24/7 support for every journey.',
                icon: '✨'
              }
            ].map((item, i) => (
              <div key={i} className="space-y-6 group">
                <div className="w-16 h-16 bg-gold/5 border border-gold/20 rounded-2xl flex items-center justify-center text-3xl mx-auto lg:mx-0 transition-all duration-500 group-hover:bg-gold/10">
                  {item.icon}
                </div>
                <div className="space-y-3">
                  <h4 className="font-display text-2xl text-sand-light">{item.title}</h4>
                  <p className="text-sand/50 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
